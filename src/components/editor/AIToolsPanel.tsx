"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, Wand2, Type, Eraser, AlignLeft, FileText, Loader2, Globe, ArrowRight } from "lucide-react";
import { enhancePaperContentWithAI, type EnhancePaperContentWithAIInput } from "@/ai/flows/enhance-paper-content-with-ai";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

interface AIToolsPanelProps {
  selectedText: string;
  activeSectionId?: string;
  onEnhanced: (text: string) => void;
}

export function AIToolsPanel({ selectedText, activeSectionId, onEnhanced }: AIToolsPanelProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState<string | null>(null);

  const tools = [
    { 
      id: 'realTimeResearch', 
      label: 'Update with Live Data', 
      icon: Globe, 
      operation: 'realTimeResearch' as const, 
      highlight: true,
      description: 'Search 2024-2025 databases'
    },
    { 
      id: 'expand', 
      label: 'Expand Section', 
      icon: AlignLeft, 
      operation: 'expand' as const,
      description: 'Add depth and complexity'
    },
    { 
      id: 'rewriteAcademic', 
      label: 'Formalize Tone', 
      icon: Sparkles, 
      operation: 'rewriteAcademic' as const,
      description: 'Make it sound PhD-level'
    },
    { 
      id: 'improveClarity', 
      label: 'Simplify Clarity', 
      icon: Wand2, 
      operation: 'improveClarity' as const,
      description: 'Better flow and logic'
    },
    { 
      id: 'correctGrammar', 
      label: 'Proofread', 
      icon: Type, 
      operation: 'correctGrammar' as const,
      description: 'Grammar and style fix'
    },
    { 
      id: 'summarize', 
      label: 'Summarize', 
      icon: FileText, 
      operation: 'summarize' as const,
      description: 'Condense into core points'
    },
    { 
      id: 'notesToParagraph', 
      label: 'Notes to Prose', 
      icon: Eraser, 
      operation: 'notesToParagraph' as const,
      description: 'Convert bullets to flow'
    },
  ];

  const handleEnhancement = async (operation: EnhancePaperContentWithAIInput['operation']) => {
    if (!selectedText) {
      toast({
        title: "Selection Required",
        description: "Click into an editor section or highlight text to enhance it.",
        variant: "destructive",
      });
      return;
    }

    setLoading(operation);
    try {
      const result = await enhancePaperContentWithAI({ 
        text: selectedText, 
        operation,
        sectionName: activeSectionId?.charAt(0).toUpperCase() + (activeSectionId?.slice(1) || "")
      });
      onEnhanced(result.enhancedText);
      toast({
        title: "Section Enhanced",
        description: `Successfully applied ${operation} logic.`,
      });
    } catch (error) {
      toast({
        title: "AI Processing Error",
        description: "The AI was unable to complete the request. Please try a different section.",
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-card">
      <div className="p-5 border-b bg-muted/10">
        <div className="flex items-center justify-between mb-2">
          <span className="font-headline font-bold text-xs uppercase tracking-widest text-muted-foreground">Contextual Tools</span>
          <Badge variant="outline" className="text-[9px] bg-primary/5 text-primary border-primary/20">
            {activeSectionId ? `Target: ${activeSectionId}` : 'Active Focus'}
          </Badge>
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          These tools target the {activeSectionId || 'section'} you are currently editing.
        </p>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {tools.map((tool) => (
            <button
              key={tool.id}
              disabled={!!loading}
              onClick={() => handleEnhancement(tool.operation)}
              className={`w-full group text-left p-3 rounded-xl border transition-all duration-200 flex items-center gap-4 ${
                tool.highlight 
                ? 'bg-primary/5 border-primary/20 hover:bg-primary/10 hover:border-primary/40' 
                : 'bg-background border-border hover:border-primary/30 hover:shadow-sm'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                tool.highlight ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-muted/50 text-primary group-hover:bg-primary/10'
              }`}>
                {loading === tool.id ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <tool.icon className="w-5 h-5" />
                )}
              </div>
              <div className="flex-1 overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-foreground group-hover:text-primary transition-colors">{tool.label}</span>
                  <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-30 group-hover:translate-x-0 transition-all" />
                </div>
                <p className="text-[10px] text-muted-foreground truncate">{tool.description}</p>
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>
      
      <div className="p-5 border-t bg-muted/5">
        <div className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase tracking-tighter">
          <Globe className="w-3 h-3" />
          <span>Real-time Insight Engine v2.1</span>
        </div>
      </div>
    </div>
  );
}