import { cn } from "@/lib/utils";
import Link from "next/link";

interface LogoProps {
    className?: string;
    size?: "sm" | "md" | "lg" | "xl";
    showText?: boolean;
}

export function Logo({ className, size = "md", showText = true }: LogoProps) {
    const sizeClasses = {
        sm: "size-6",
        md: "size-8",
        lg: "size-12",
        xl: "size-24",
    };

    const innerSizeClasses = {
        sm: "size-2",
        md: "size-2.5",
        lg: "size-4",
        xl: "size-8",
    };

    const textClasses = {
        sm: "text-xs",
        md: "text-sm",
        lg: "text-lg",
        xl: "text-2xl",
    };

    return (
        <Link href="/" className={cn("flex items-center gap-3 justify-center group", className)}>
            <div
                className={cn(
                    "rounded-full bg-foreground flex items-center justify-center transition-transform group-hover:scale-110",
                    sizeClasses[size]
                )}
            >
                <div className={cn("rounded-full bg-background", innerSizeClasses[size])} />
            </div>

            {showText && (
                <span className={cn("font-semibold tracking-tight", textClasses[size])}>
                    Onyx
                </span>
            )}
        </Link>
    );
}
