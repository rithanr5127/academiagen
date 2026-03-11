"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { ListTree, FileText } from "lucide-react";

interface OutlinePanelProps {
  sections: { id: string; title: string }[];
  activeSection: string;
  onNavigate: (id: string) => void;
}

export function OutlinePanel({ sections, activeSection, onNavigate }: OutlinePanelProps) {
  return (
    <div className="flex flex-col h-full bg-card border-r">
      <div className="p-4 border-b bg-muted/30 flex items-center gap-2">
        <ListTree className="w-4 h-4 text-primary" />
        <span className="font-headline font-semibold text-sm">Document Outline</span>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {sections.map((section) => (
            <Button
              key={section.id}
              variant={activeSection === section.id ? "secondary" : "ghost"}
              className="w-full justify-start text-left font-normal h-9 px-3 truncate"
              onClick={() => onNavigate(section.id)}
            >
              <FileText className="w-4 h-4 mr-2 opacity-50 shrink-0" />
              <span className="truncate">{section.title}</span>
            </Button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
