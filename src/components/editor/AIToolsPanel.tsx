"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, Wand2, Type, Eraser, AlignLeft, FileText, Loader2, Globe } from "lucide-react";
import { enhancePaperContentWithAI, type EnhancePaperContentWithAIInput } from "@/ai/flows/enhance-paper-content-with-ai";
import { useToast } from "@/hooks/use-toast";

interface AIToolsPanelProps {
  selectedText: string;
  onEnhanced: (text: string) => void;
}

export function AIToolsPanel({ selectedText, onEnhanced }: AIToolsPanelProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState<string | null>(null);

  const tools = [
    { id: 'realTimeResearch', label: 'Real-time Research', icon: Globe, operation: 'realTimeResearch' as const, highlight: true },
    { id: 'expand', label: 'Expand Paragraph', icon: AlignLeft, operation: 'expand' as const },
    { id: 'rewriteAcademic', label: 'Rewrite Academically', icon: Sparkles, operation: 'rewriteAcademic' as const },
    { id: 'improveClarity', label: 'Improve Clarity', icon: Wand2, operation: 'improveClarity' as const },
    { id: 'correctGrammar', label: 'Correct Grammar', icon: Type, operation: 'correctGrammar' as const },
    { id: 'summarize', label: 'Summarize Section', icon: FileText, operation: 'summarize' as const },
    { id: 'notesToParagraph', label: 'Notes → Paragraph', icon: Eraser, operation: 'notesToParagraph' as const },
  ];

  const handleEnhancement = async (operation: EnhancePaperContentWithAIInput['operation']) => {
    if (!selectedText) {
      toast({
        title: "No text selected",
        description: "Please select text in the editor or ensure the section has content to enhance.",
        variant: "destructive",
      });
      return;
    }

    setLoading(operation);
    try {
      const result = await enhancePaperContentWithAI({ text: selectedText, operation });
      onEnhanced(result.enhancedText);
      toast({
        title: operation === 'realTimeResearch' ? "Research Integrated" : "Content Enhanced",
        description: "Your text has been updated with AI insights.",
      });
    } catch (error) {
      toast({
        title: "Enhancement failed",
        description: "Something went wrong while communicating with the AI.",
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-card border-l">
      <div className="p-4 border-b bg-muted/30 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-primary" />
        <span className="font-headline font-semibold text-sm">AI Writing Assistant</span>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          <p className="text-xs text-muted-foreground mb-4">
            Select content to enhance or use tools to refine your writing with real-time access.
          </p>
          {tools.map((tool) => (
            <Button
              key={tool.id}
              variant={tool.highlight ? "default" : "outline"}
              className={`w-full justify-start gap-3 h-auto py-3 px-4 font-normal ${tool.highlight ? 'bg-primary/10 border-primary/20 hover:bg-primary/20 text-primary shadow-none' : ''}`}
              disabled={!!loading}
              onClick={() => handleEnhancement(tool.operation)}
            >
              {loading === tool.id ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <tool.icon className={`w-4 h-4 ${tool.highlight ? 'text-primary' : 'text-primary'}`} />
              )}
              <div className="flex flex-col items-start">
                <span className="font-medium text-sm">{tool.label}</span>
                {tool.highlight && <span className="text-[10px] opacity-70">Real-time web access enabled</span>}
              </div>
            </Button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
