import { Button } from "@/components/ui/button";
import { MacbookAnimation } from "@/components/macbook-animation";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="z-20 w-full max-w-7xl mx-auto px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center min-h-[70vh]">
        {/* Left: Macbook Animation */}
        <div className="order-2 lg:order-1">
          <MacbookAnimation />
        </div>

        {/* Right: Hero Content */}
        <div className="order-1 lg:order-2 flex flex-col items-center lg:items-start text-center lg:text-left">
          <div className="flex flex-col gap-6">
            <div className="size-16 rounded-full bg-foreground flex items-center justify-center">
              <div className="size-5 rounded-full bg-background" />
            </div>

            <h1 className="text-4xl lg:text-5xl font-semibold text-foreground leading-tight tracking-tight">
              Onyx
              <br />
              <span className="text-xl lg:text-2xl font-normal opacity-60">
                Minimalist. Intelligent. Pure.
              </span>
            </h1>

            <p className="text-sm text-muted-foreground max-w-md font-light">
              An editor designed for focus and clarity.
              Enhance your workflow with zero distractions.
            </p>

            <div className="mt-4">
              <Link href={"/dashboard"}>
                <Button
                  variant={"default"}
                  size={"lg"}
                  className="text-sm px-8 py-6 uppercase tracking-widest border border-foreground/10 hover:scale-105 transition-transform duration-500"
                >
                  Enter Workspace
                  <ArrowUpRight className="ml-2 w-3 h-3" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
