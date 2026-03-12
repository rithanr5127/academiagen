"use client";

import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface SectionEditorProps {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  onChange: (value: string) => void;
  onFocus?: () => void;
  className?: string;
}

export function SectionEditor({ id, title, content, wordCount, onChange, onFocus, className }: SectionEditorProps) {
  return (
    <div 
      id={id} 
      className={cn(
        "space-y-4 py-10 border-b last:border-0 transition-colors duration-300", 
        className
      )}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-headline font-bold text-primary/80 uppercase tracking-widest">
          {title}
        </h2>
        <Badge variant="ghost" className="text-[10px] font-mono opacity-40">
           {wordCount} WORDS
        </Badge>
      </div>
      <Textarea
        value={content}
        onFocus={onFocus}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[150px] text-lg leading-relaxed font-body border-none focus-visible:ring-0 bg-transparent resize-none p-0 shadow-none placeholder:italic placeholder:opacity-30"
        placeholder={`Start drafting your ${title.toLowerCase()}... Use the AI Writing Suite to expand your research or search for live scholarly findings.`}
      />
    </div>
  );
}
