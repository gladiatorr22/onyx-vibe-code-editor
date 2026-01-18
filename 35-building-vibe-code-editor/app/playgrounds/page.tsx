import { getAllPlaygroundForUser } from "@/modules/dashboard/actions";
import { formatDistanceToNow } from "date-fns";
import { Code2, ExternalLink, MoreHorizontal, Search, Star } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default async function PlaygroundsPage() {
    const playgrounds = await getAllPlaygroundForUser();

    return (
        <div className="flex flex-col min-h-screen mx-auto max-w-6xl px-6 py-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-xl font-semibold text-foreground">All Playgrounds</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        {playgrounds?.length || 0} playgrounds
                    </p>
                </div>

                {/* Search */}
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                        placeholder="Search playgrounds..."
                        className="pl-9 h-9 text-sm"
                    />
                </div>
            </div>

            {/* Grid */}
            {playgrounds && playgrounds.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {playgrounds.map((playground) => (
                        <Link
                            key={playground.id}
                            href={`/playground/${playground.id}`}
                            className="group relative flex flex-col p-4 border rounded-xl bg-card hover:bg-muted/30 transition-all duration-200 hover:border-foreground/20"
                        >
                            {/* Header Row */}
                            <div className="flex items-start justify-between gap-2 mb-3">
                                <div className="flex items-center gap-2">
                                    <div className="size-8 rounded-lg bg-muted flex items-center justify-center">
                                        <Code2 className="size-4 text-muted-foreground" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium text-foreground line-clamp-1">
                                            {playground.title}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {playground.template}
                                        </span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-7 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <MoreHorizontal className="size-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem>
                                            <ExternalLink className="size-4 mr-2" />
                                            Open in new tab
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                            <Star className="size-4 mr-2" />
                                            Star
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>

                            {/* Description */}
                            {playground.description && (
                                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                                    {playground.description}
                                </p>
                            )}

                            {/* Footer */}
                            <div className="mt-auto pt-3 border-t border-border/50">
                                <div className="flex items-center justify-between text-xs text-muted-foreground">
                                    <span>
                                        {formatDistanceToNow(new Date(playground.createdAt), { addSuffix: true })}
                                    </span>
                                    {playground.Starmark?.[0]?.isMarked && (
                                        <Star className="size-3 fill-current text-foreground" />
                                    )}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <Code2 className="size-10 text-muted-foreground/50 mb-4" />
                    <p className="text-sm text-muted-foreground">No playgrounds yet</p>
                    <Link href="/dashboard" className="mt-4">
                        <Button variant="outline" size="sm">
                            Create your first playground
                        </Button>
                    </Link>
                </div>
            )}
        </div>
    );
}
