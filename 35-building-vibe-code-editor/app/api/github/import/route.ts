import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Octokit } from "@octokit/rest";
import { NextRequest, NextResponse } from "next/server";

interface GitHubFile {
    path: string;
    content: string;
}

async function getRepoContents(
    octokit: Octokit,
    owner: string,
    repo: string,
    path: string = ""
): Promise<GitHubFile[]> {
    const files: GitHubFile[] = [];

    try {
        const { data } = await octokit.repos.getContent({
            owner,
            repo,
            path,
        });

        if (Array.isArray(data)) {
            for (const item of data) {
                if (item.type === "file" && item.size < 100000) {
                    // Skip files larger than 100KB
                    try {
                        const { data: fileData } = await octokit.repos.getContent({
                            owner,
                            repo,
                            path: item.path,
                        });

                        if (!Array.isArray(fileData) && fileData.type === "file" && fileData.content) {
                            const content = Buffer.from(fileData.content, "base64").toString("utf-8");
                            files.push({
                                path: item.path,
                                content,
                            });
                        }
                    } catch (e) {
                        console.log(`Skipping file ${item.path}:`, e);
                    }
                } else if (item.type === "dir" && !item.name.startsWith(".") && item.name !== "node_modules") {
                    const subFiles = await getRepoContents(octokit, owner, repo, item.path);
                    files.push(...subFiles);
                }
            }
        }
    } catch (error) {
        console.error("Error fetching repo contents:", error);
    }

    return files;
}

export async function POST(req: NextRequest) {
    try {
        const session = await auth();
        if (!session || !session.user || !session.user.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { owner, repo } = await req.json();

        if (!owner || !repo) {
            return NextResponse.json(
                { error: "Owner and repo are required" },
                { status: 400 }
            );
        }

        // Get the user's GitHub access token
        const account = await db.account.findFirst({
            where: {
                userId: session.user.id,
                provider: "github",
            },
        });

        // Create Octokit instance (with or without auth for public repos)
        const octokit = new Octokit({
            auth: account?.accessToken || undefined,
        });

        // Verify repo exists and get info
        let repoInfo;
        try {
            const { data } = await octokit.repos.get({ owner, repo });
            repoInfo = data;
        } catch (error: any) {
            if (error.status === 404) {
                return NextResponse.json(
                    { error: "Repository not found. Make sure it's public or you're authenticated." },
                    { status: 404 }
                );
            }
            throw error;
        }

        // Fetch repo contents (limited to avoid timeout)
        const files = await getRepoContents(octokit, owner, repo);

        if (files.length === 0) {
            return NextResponse.json(
                { error: "Repository is empty or has no readable files" },
                { status: 400 }
            );
        }

        // Detect template type based on files
        let template: "REACT" | "NEXTJS" | "EXPRESS" | "VUE" | "HONO" | "ANGULAR" = "REACT";

        const hasPackageJson = files.find(f => f.path === "package.json");
        if (hasPackageJson) {
            const pkg = JSON.parse(hasPackageJson.content);
            const deps = { ...pkg.dependencies, ...pkg.devDependencies };

            if (deps["next"]) template = "NEXTJS";
            else if (deps["vue"]) template = "VUE";
            else if (deps["@angular/core"]) template = "ANGULAR";
            else if (deps["hono"]) template = "HONO";
            else if (deps["express"]) template = "EXPRESS";
        }

        // Create playground in database
        const playground = await db.playground.create({
            data: {
                title: repoInfo.name,
                description: repoInfo.description || `Imported from ${owner}/${repo}`,
                template,
                userId: session.user.id,
            },
        });

        // Store files in the playground (you may need to adjust this based on your file storage)
        // For now, we return the playground ID and files can be loaded on demand

        return NextResponse.json({
            success: true,
            playgroundId: playground.id,
            filesCount: files.length,
            template,
        });
    } catch (error: any) {
        console.error("GitHub Import Error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to import from GitHub" },
            { status: 500 }
        );
    }
}
