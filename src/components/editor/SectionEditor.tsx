"use client";

import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface SectionEditorProps {
  id: string;
  title: string;
  content: string;
  onChange: (value: string) => void;
  className?: string;
}

export function SectionEditor({ id, title, content, onChange, className }: SectionEditorProps) {
  return (
    <div id={id} className={cn("space-y-4 py-8 border-b last:border-0", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-headline font-bold text-foreground/90 uppercase tracking-wide">
          {title}
        </h2>
      </div>
      <Textarea
        value={content}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[200px] text-lg leading-relaxed font-body border-none focus-visible:ring-0 bg-transparent resize-none p-0 shadow-none"
        placeholder={`Write your ${title.toLowerCase()} here...`}
      />
    </div>
  );
}
