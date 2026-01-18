/**
 * Represents a file in the template structure
 */
export interface TemplateFile {
    filename: string;
    fileExtension: string;
    content: string;
}

/**
 * Represents a folder in the template structure which can contain files and other folders
 */
export interface TemplateFolder {
    folderName: string;
    items: (TemplateFile | TemplateFolder)[];
}

/**
 * Type representing either a file or folder in the template structure
 */
export type TemplateItem = TemplateFile | TemplateFolder;

// Simple path joiner that works in browser without Node 'path' module
function joinPath(part1: string, part2: string): string {
    const p1 = part1.endsWith('/') ? part1.slice(0, -1) : part1;
    const p2 = part2.startsWith('/') ? part2.slice(1) : part2;
    if (!p1) return p2;
    if (!p2) return p1;
    return `${p1}/${p2}`;
}

/**
 * Flattens the template structure into a list of files with their relative paths
 */
export function flattenTemplateToFiles(
    item: TemplateItem,
    currentPath: string = ""
): { path: string; content: string }[] {
    const files: { path: string; content: string }[] = [];

    if ("content" in item) {
        // It's a file
        return [
            {
                path: joinPath(currentPath, `${item.filename}.${item.fileExtension}`),
                content: item.content,
            },
        ];
    } else {
        // It's a folder
        for (const subItem of item.items) {
            const subFiles = flattenTemplateToFiles(
                subItem,
                "folderName" in item ? currentPath : currentPath // Recursion logic fix
                // Actually, if we are inside a folder, we typically want to append the folder name?
                // But the recursive structure puts "folderName" on the container.

                // If I passed the ROOT folder (folderName="react-ts"), I usually want:
                // react-ts/src/main.ts ??
                // OR just src/main.ts?

                // GitHub API usually expects repo root. 
                // If 'templateData' is the root folder, we probably don't want its name in the path.

                // The logic in previous generic recurse needs to be adapted.
                // Let's rely on the fact that for the root call, we pass currentPath=""
                // If the item is a folder, we check if we should add its name.
            );

            // Let's fix the logic to be robust:
            // If we process a folder, we iterate its items.
            // The path for items inside this folder should include THIS folder's name, unless it's the root?

            // Let's assume standard behavior:
            // helper(item, parentPath)

            // If item is File: return parentPath/filename
            // If item is Folder: 
            //    newPath = parentPath/folderName
            //    recurse children with newPath
        }
    }

    // Let's rewrite with a clearer recursive inner function to match existing behavior cleanly

    // We want to export a clean function.
    return traverse(item, currentPath);
}

function traverse(item: TemplateItem, currentPath: string): { path: string; content: string }[] {
    if ("content" in item) {
        return [{
            path: joinPath(currentPath, `${item.filename}.${item.fileExtension}`),
            content: item.content
        }];
    }

    // It's a folder
    let folderFiles: { path: string; content: string }[] = [];

    // For the folder itself, does it contribute to path?
    // If it's the top-level object passed in, usually we ignore its folderName if we want contents at root.
    // But if it's a subfolder, we want structure.

    // BUT, the existing structure is: User passes `templateData` (Root Folder).
    // We typically want the contents of that root folder to be at the repo root.
    // So for the root call, we DON'T append folderName.

    // Because this function is recursive, distinguishing root is hard unless we split logic.
    // However, the previous implementation in path-to-json was doing generic recursion.

    // Let's stick to: "If I am processing a folder, should I append my name?"
    // If I am called with currentPath="", and I am a folder, I am likely the root.

    // To match what users expect (contents at root):
    // We should iterate children and NOT append THIS folder name if it's the entry point?
    // No, that's messy. 

    // Let's look at `modules/playground/lib/path-to-json.ts` usage.
    // It seems `TemplateFolder` is the root container.

    for (const subItem of item.items) {
        // We construct the path for the child.
        // If we are merely flattening, we assume 'currentPath' is the path to the current container.
        // So for children, if they are files, they use currentPath.
        // If they are folders, they APPEND their name to currentPath.

        if ("folderName" in subItem) {
            // Child is folder
            folderFiles = folderFiles.concat(traverse(subItem, joinPath(currentPath, subItem.folderName)));
        } else {
            // Child is file
            folderFiles = folderFiles.concat(traverse(subItem, currentPath));
        }
    }
    return folderFiles;
}

// Special export for root level flattening that ignores the root folder name
export function flattenTemplateToFilesIgnoringRoot(
    root: TemplateFolder
): { path: string; content: string }[] {
    let files: { path: string; content: string }[] = [];
    for (const item of root.items) {
        if ("folderName" in item) {
            files = files.concat(traverse(item, item.folderName));
        } else {
            files = files.concat(traverse(item, ""));
        }
    }
    return files;
}

// We will stick to the name 'flattenTemplateToFiles' but use the ignoring-root logic 
// because that's what 'sync to github' typically wants (contents of project -> root of repo)
export function flattenTemplateForGitHub(root: TemplateFolder): { path: string; content: string }[] {
    return flattenTemplateToFilesIgnoringRoot(root);
}
