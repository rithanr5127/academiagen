"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { ListTree, FileText, CheckCircle2, Scale } from "lucide-react";
import { cn } from "@/lib/utils";

interface OutlinePanelProps {
  sections: { id: string; title: string; targetWords?: number }[];
  activeSection: string;
  wordCounts: Record<string, number>;
  onNavigate: (id: string) => void;
}

export function OutlinePanel({ sections, activeSection, wordCounts, onNavigate }: OutlinePanelProps) {
  const totalWords = Object.values(wordCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="flex flex-col h-full bg-card border-r">
      <div className="p-4 border-b bg-muted/30 flex items-center gap-2">
        <ListTree className="w-4 h-4 text-primary" />
        <span className="font-headline font-semibold text-sm">Draft Outline</span>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {sections.map((section) => {
            const count = wordCounts[section.id] || 0;
            const isComplete = count > 20;
            const isActive = activeSection === section.id;

            return (
              <Button
                key={section.id}
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-between text-left font-normal h-11 px-3 group",
                  isActive && "bg-primary/5 text-primary border-r-2 border-primary rounded-none"
                )}
                onClick={() => onNavigate(section.id)}
              >
                <div className="flex items-center truncate gap-2">
                  {isComplete ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 opacity-30 shrink-0" />
                  )}
                  <span className={cn("truncate text-xs", isActive && "font-bold")}>{section.title}</span>
                </div>
                <span className="text-[9px] opacity-40 font-mono">{count}w</span>
              </Button>
            );
          })}
        </div>
      </ScrollArea>
      <div className="p-4 border-t bg-muted/20">
        <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">
          <div className="flex items-center gap-2">
            <Scale className="w-3 h-3" />
            <span>Draft Total</span>
          </div>
          <span className="font-mono text-primary">{totalWords} words</span>
        </div>
      </div>
    </div>
  );
}
