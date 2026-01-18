import { FolderOpen } from "lucide-react";

const EmptyState = () => {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <FolderOpen className="size-10 text-muted-foreground/50 mb-4" />
      <p className="text-sm text-muted-foreground">No projects yet</p>
      <p className="text-xs text-muted-foreground/60 mt-1">Create one to get started</p>
    </div>
  );
};

export default EmptyState;