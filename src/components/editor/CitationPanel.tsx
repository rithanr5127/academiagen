"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { BookMarked, Search, Loader2, Plus, ExternalLink, Sparkles } from "lucide-react";
import { suggestScholarlyCitations, type SuggestScholarlyCitationsOutput } from "@/ai/flows/suggest-scholarly-citations";
import { formatCitation, type CitationStyle } from "@/lib/citation-formatter";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

interface CitationPanelProps {
  paperContent: string;
  onAddCitation: (citation: string) => void;
  citationStyle: CitationStyle;
}

export function CitationPanel({ paperContent, onAddCitation, citationStyle }: CitationPanelProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [keywords, setKeywords] = useState("");
  const [suggestions, setSuggestions] = useState<SuggestScholarlyCitationsOutput['citations']>([]);

  const handleGetSuggestions = async () => {
    // If keywords are empty, we try to extract them or search based on content
    const searchKeywords = keywords || (paperContent ? "academic research" : "");

    if (!paperContent && !keywords) {
      toast({
        title: "Input required",
        description: "Please provide paper content or keywords to find citations.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const keywordArray = searchKeywords.split(',').map(k => k.trim()).filter(Boolean);
      const result = await suggestScholarlyCitations({
        paperContent: paperContent.slice(0, 1500), // Increased context limit
        keywords: keywordArray,
      });
      setSuggestions(result.citations);
      if (result.citations.length > 0) {
        toast({ title: "Citations Found", description: `Discovered ${result.citations.length} relevant scholarly works.` });
      }
    } catch (error) {
      toast({
        title: "Search failed",
        description: "Could not retrieve citation suggestions.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-card border-l">
      <div className="p-4 border-b bg-muted/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookMarked className="w-4 h-4 text-primary" />
          <span className="font-headline font-semibold text-sm">Citations</span>
        </div>
        <Badge variant="secondary" className="text-[9px] font-bold">{citationStyle}</Badge>
      </div>
      <div className="p-4 space-y-4 border-b">
        <div className="space-y-2">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Research Focus</label>
          <div className="flex gap-2">
            <Input
              placeholder="e.g. quantum computing, bioethics"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="h-9 text-sm border-primary/20"
            />
            <Button size="icon" className="shrink-0 h-9 w-9 shadow-sm" onClick={handleGetSuggestions} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </Button>
          </div>
          {!keywords && paperContent && (
            <p className="text-[10px] text-primary/60 italic flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Auto-detecting keywords from your text...
            </p>
          )}
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {suggestions.length === 0 && !loading && (
            <div className="text-center py-12 opacity-50 space-y-4">
              <div className="bg-muted/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                <Search className="w-8 h-8 opacity-20" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold">Discover Sources</p>
                <p className="text-xs max-w-[180px] mx-auto">Search using keywords or let the AI analyze your active section for relevant papers.</p>
              </div>
            </div>
          )}

          {suggestions.map((citation, idx) => (
            <div key={idx} className="p-4 rounded-xl border bg-background group hover:border-primary/40 hover:shadow-md transition-all duration-300">
              <div className="flex items-start justify-between gap-3 mb-2">
                <h4 className="text-sm font-bold leading-tight group-hover:text-primary transition-colors">{citation.title}</h4>
                <Badge variant="outline" className="text-[10px] bg-primary/5 shrink-0 border-primary/10">
                  {Math.round((citation.relevanceScore || 0.8) * 100)}%
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground mb-4 line-clamp-1">{citation.authors.join(', ')} • {citation.year}</p>
              <div className="flex items-center gap-2">
                <Button 
                  size="sm" 
                  variant="secondary" 
                  className="h-8 text-[11px] font-bold grow rounded-lg"
                  onClick={() => onAddCitation(formatCitation(citation, citationStyle))}
                >
                  <Plus className="w-3 h-3 mr-1" /> Add Reference
                </Button>
                {citation.doi && (
                  <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-primary/5 hover:text-primary" asChild title="View Source">
                    <a href={`https://doi.org/${citation.doi}`} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}