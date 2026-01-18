"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Github, Loader2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const AddRepo = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [repoUrl, setRepoUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleImport = async () => {
    if (!repoUrl) {
      toast.error("Please enter a repository URL");
      return;
    }

    // Extract owner and repo from URL
    const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    if (!match) {
      toast.error("Invalid GitHub repository URL");
      return;
    }

    const [, owner, repo] = match;
    const cleanRepo = repo.replace(/\.git$/, "");

    setIsLoading(true);
    try {
      // Create a new playground and trigger GitHub sync
      const response = await fetch("/api/github/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          owner,
          repo: cleanRepo,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to import repository");
      }

      const data = await response.json();
      toast.success("Repository imported successfully");
      setIsOpen(false);
      setRepoUrl("");

      if (data.playgroundId) {
        router.push(`/playground/${data.playgroundId}`);
      } else {
        router.refresh();
      }
    } catch (error) {
      toast.error("Failed to import repository");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="h-auto px-4 py-3 justify-start gap-3 hover:bg-muted/50"
        >
          <Github className="size-4" />
          <span className="text-sm">Import from GitHub</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold flex items-center gap-2">
            <Github className="size-4" />
            Import from GitHub
          </DialogTitle>
          <DialogDescription className="text-sm">
            Enter the URL of a public GitHub repository
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="repo-url" className="text-sm">Repository URL</Label>
            <Input
              id="repo-url"
              placeholder="https://github.com/owner/repo"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              className="h-9"
              disabled={isLoading}
            />
            <p className="text-xs text-muted-foreground">
              Example: https://github.com/facebook/react
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="outline" size="sm" onClick={() => setIsOpen(false)} disabled={isLoading}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleImport} disabled={isLoading || !repoUrl}>
            {isLoading ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" />
                Importing...
              </>
            ) : (
              "Import"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddRepo;
