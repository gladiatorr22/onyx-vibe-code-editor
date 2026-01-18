import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Octokit } from "@octokit/rest";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const session = await auth();
        if (!session || !session.user || !session.user.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { repoName, files } = await req.json();

        if (!repoName || !files || !Array.isArray(files)) {
            return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
        }

        // Get the user's GitHub access token from the database
        const account = await db.account.findFirst({
            where: {
                userId: session.user.id,
                provider: "github",
            },
        });

        if (!account || !account.accessToken) {
            return NextResponse.json(
                { error: "GitHub account not linked or access token missing" },
                { status: 400 }
            );
        }

        const octokit = new Octokit({
            auth: account.accessToken,
        });

        // 1. Get current user info to find username
        const { data: user } = await octokit.users.getAuthenticated();
        const owner = user.login;

        // 2. Check if repo exists, if not create it
        let repo;
        try {
            const { data } = await octokit.repos.get({ owner, repo: repoName });
            repo = data;
        } catch (error: any) {
            if (error.status === 404) {
                // Create repo
                const { data } = await octokit.repos.createForAuthenticatedUser({
                    name: repoName,
                    private: false, // Default to public
                    auto_init: true, // Initialize with README to have a main branch
                });
                repo = data;
            } else {
                throw error;
            }
        }

        // 3. Get the latest commit SHA of the default branch (usually main or master)
        const branch = repo.default_branch;
        let baseTreeSha;
        let parentSha;

        try {
            const { data: refData } = await octokit.git.getRef({
                owner,
                repo: repoName,
                ref: `heads/${branch}`,
            });
            parentSha = refData.object.sha;

            const { data: commitData } = await octokit.git.getCommit({
                owner,
                repo: repoName,
                commit_sha: parentSha,
            });
            baseTreeSha = commitData.tree.sha;
        } catch (e) {
            // If empty repo (no branches yet), we might be starting from scratch
            // But auto_init=true should avoid this. 
            // specific handling for empty repos without auto_init is surprisingly complex
            console.error("Error getting ref:", e);
            return NextResponse.json({ error: "Repository is empty or inaccessible" }, { status: 400 });
        }

        // 4. Create blobs and build tree
        // Note: providing 'content' directly in createTree works for text files
        // But for robustness let's format the tree array
        const tree = files.map((file: { path: string; content: string }) => ({
            path: file.path,
            mode: "100644" as const, // standard file
            type: "blob" as const,
            content: file.content,
        }));

        // 5. Create a new Tree
        const { data: newTree } = await octokit.git.createTree({
            owner,
            repo: repoName,
            base_tree: baseTreeSha,
            tree,
        });

        // 6. Create a Commit
        const { data: newCommit } = await octokit.git.createCommit({
            owner,
            repo: repoName,
            message: "Sync from Vibecode Editor",
            tree: newTree.sha,
            parents: [parentSha],
        });

        // 7. Update Ref (push)
        await octokit.git.updateRef({
            owner,
            repo: repoName,
            ref: `heads/${branch}`,
            sha: newCommit.sha,
        });

        return NextResponse.json({
            success: true,
            repoUrl: repo.html_url
        });

    } catch (error: any) {
        console.error("GitHub Sync Error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to sync to GitHub" },
            { status: 500 }
        );
    }
}
