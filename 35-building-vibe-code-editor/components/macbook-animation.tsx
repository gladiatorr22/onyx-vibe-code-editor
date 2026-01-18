"use client";

import { useEffect, useState } from "react";

const codeSnippet = `import { Onyx } from '@/theme';

export default function Zen() {
  return (
    <OnyxMode>
      <Focus>100%</Focus>
      <Distractions>0%</Distractions>
    </OnyxMode>
  );
}`;

export function MacbookAnimation() {
    const [displayedCode, setDisplayedCode] = useState("");
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        if (currentIndex < codeSnippet.length) {
            const timeout = setTimeout(() => {
                setDisplayedCode((prev) => prev + codeSnippet[currentIndex]);
                setCurrentIndex((prev) => prev + 1);
            }, 50);
            return () => clearTimeout(timeout);
        } else {
            // Reset after a pause
            const resetTimeout = setTimeout(() => {
                setDisplayedCode("");
                setCurrentIndex(0);
            }, 3000);
            return () => clearTimeout(resetTimeout);
        }
    }, [currentIndex]);

    return (
        <div className="relative w-full max-w-lg mx-auto">
            {/* Macbook Pro Frame */}
            <div className="relative">
                {/* Screen */}
                <div className="bg-[#1a1a1a] rounded-t-xl border border-[#333] overflow-hidden shadow-2xl">
                    {/* Top Bar (Camera Notch) */}
                    <div className="h-6 bg-[#0d0d0d] flex items-center justify-center relative">
                        <div className="absolute left-3 flex gap-1.5">
                            <div className="size-2.5 rounded-full bg-[#333]" />
                            <div className="size-2.5 rounded-full bg-[#333]" />
                            <div className="size-2.5 rounded-full bg-[#333]" />
                        </div>
                        <div className="size-2 rounded-full bg-[#222]" />
                    </div>

                    {/* Editor Content */}
                    <div className="p-4 min-h-[280px] font-mono text-xs leading-relaxed">
                        {/* File Tab */}
                        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#333]">
                            <div className="px-3 py-1 bg-[#252525] rounded text-[#888] text-[10px]">
                                zen.tsx
                            </div>
                        </div>

                        {/* Code with syntax highlighting */}
                        <pre className="text-[#e0e0e0] whitespace-pre-wrap">
                            <code>
                                {displayedCode.split('\n').map((line, i) => (
                                    <div key={i} className="flex">
                                        <span className="w-6 text-[#555] select-none text-right mr-4">
                                            {i + 1}
                                        </span>
                                        <span>
                                            {highlightSyntax(line)}
                                        </span>
                                    </div>
                                ))}
                                <span className="animate-pulse">▌</span>
                            </code>
                        </pre>
                    </div>
                </div>

                {/* Keyboard Base */}
                <div className="h-3 bg-gradient-to-b from-[#2a2a2a] to-[#1a1a1a] rounded-b-lg" />

                {/* Bottom Lip */}
                <div className="h-1 bg-[#1a1a1a] rounded-b-xl mx-auto w-[95%]" />
            </div>

            {/* Reflection/Shadow */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-4/5 h-4 bg-gradient-to-b from-black/20 to-transparent blur-sm rounded-full" />
        </div>
    );
}

function highlightSyntax(line: string): React.ReactNode {
    // Simple syntax highlighting
    const keywords = ['import', 'from', 'export', 'default', 'function', 'return'];
    const components = ['OnyxMode', 'Focus', 'Distractions', 'Onyx'];

    let result = line;

    // Highlight keywords (purple-ish gray)
    keywords.forEach(kw => {
        result = result.replace(
            new RegExp(`\\b${kw}\\b`, 'g'),
            `<span class="text-[#a0a0a0]">${kw}</span>`
        );
    });

    // Highlight components (white)
    components.forEach(comp => {
        result = result.replace(
            new RegExp(`\\b${comp}\\b`, 'g'),
            `<span class="text-white font-medium">${comp}</span>`
        );
    });

    // Highlight strings (gray)
    result = result.replace(
        /'([^']*)'/g,
        `<span class="text-[#888]">'$1'</span>`
    );

    // Highlight JSX tags
    result = result.replace(
        /(<\/?)/g,
        `<span class="text-[#666]">$1</span>`
    );
    result = result.replace(
        /(>)/g,
        `<span class="text-[#666]">$1</span>`
    );

    return <span dangerouslySetInnerHTML={{ __html: result }} />;
}
