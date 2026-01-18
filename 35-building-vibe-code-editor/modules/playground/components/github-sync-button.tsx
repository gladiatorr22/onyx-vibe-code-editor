"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Loader2, Github } from "lucide-react";
import { TemplateFolder, flattenTemplateForGitHub } from "../lib/template-types";
import { toast } from "sonner";

interface GitHubSyncButtonProps {
    templateData: TemplateFolder;
    defaultRepoName: string;
}

export function GitHubSyncButton({
    templateData,
    defaultRepoName,
}: GitHubSyncButtonProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [repoName, setRepoName] = useState(defaultRepoName);
    const [isLoading, setIsLoading] = useState(false);

    const handleSync = async () => {
        try {
            setIsLoading(true);
            const files = flattenTemplateForGitHub(templateData);

            const response = await fetch("/api/github/sync", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    repoName,
                    files,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to sync");
            }

            toast.success("Successfully synced to GitHub!");
            setIsOpen(false);
            window.open(data.repoUrl, "_blank");
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                    <Github className="w-4 h-4" />
                    Sync to GitHub
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Sync to GitHub</DialogTitle>
                    <DialogDescription>
                        This will create a new repository or push to an existing one with the
                        name below.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <Input
                        value={repoName}
                        onChange={(e) => setRepoName(e.target.value)}
                        placeholder="Repository Name"
                    />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleSync} disabled={isLoading}>
                        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Sync
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
