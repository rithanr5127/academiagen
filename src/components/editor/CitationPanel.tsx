"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { BookMarked, Search, Loader2, Plus, ExternalLink, Sparkles, Quote } from "lucide-react";
import { suggestScholarlyCitations, type SuggestScholarlyCitationsOutput } from "@/ai/flows/suggest-scholarly-citations";
import { formatCitation, formatInText, type CitationStyle } from "@/lib/citation-formatter";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

interface CitationPanelProps {
  paperContent: string;
  onAddCitation: (citation: string) => void;
  onInsertInText: (inText: string) => void;
  citationStyle: CitationStyle;
}

export function CitationPanel({ paperContent, onAddCitation, onInsertInText, citationStyle }: CitationPanelProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [keywords, setKeywords] = useState("");
  const [suggestions, setSuggestions] = useState<SuggestScholarlyCitationsOutput['citations']>([]);

  const handleGetSuggestions = async () => {
    const searchKeywords = keywords || (paperContent ? "academic research" : "");

    if (!paperContent && !keywords) {
      toast({
        title: "Input required",
        description: "Please provide content or keywords to find sources.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const keywordArray = searchKeywords.split(',').map(k => k.trim()).filter(Boolean);
      const result = await suggestScholarlyCitations({
        paperContent: paperContent.slice(0, 2000),
        keywords: keywordArray,
      });
      setSuggestions(result.citations);
      if (result.citations.length > 0) {
        toast({ title: "Sources Discovered", description: `Found ${result.citations.length} scholarly works.` });
      }
    } catch (error) {
      toast({
        title: "Search failed",
        description: "Could not retrieve citations.",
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
          <span className="font-headline font-semibold text-sm">Research Library</span>
        </div>
        <Badge variant="secondary" className="text-[9px] font-bold">{citationStyle}</Badge>
      </div>
      <div className="p-4 space-y-4 border-b">
        <div className="space-y-2">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Search Parameters</label>
          <div className="flex gap-2">
            <Input
              placeholder="e.g. climate policy, neural nets"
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
              <Sparkles className="w-3 h-3" /> Auto-contextualizing from text...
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
                <p className="text-xs max-w-[180px] mx-auto">Click search to find relevant papers from CrossRef and arXiv.</p>
              </div>
            </div>
          )}

          {suggestions.map((citation, idx) => (
            <div key={idx} className="p-4 rounded-xl border bg-background group hover:border-primary/40 hover:shadow-md transition-all duration-300">
              <div className="flex items-start justify-between gap-3 mb-1">
                <h4 className="text-sm font-bold leading-tight group-hover:text-primary transition-colors line-clamp-2">{citation.title}</h4>
                <Badge variant="outline" className="text-[10px] bg-primary/5 shrink-0 border-primary/10">
                  {Math.round((citation.relevanceScore || 0.8) * 100)}%
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground mb-4 line-clamp-1 italic">{citation.authors.join(', ')} • {citation.year}</p>
              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                   <Button 
                    size="sm" 
                    variant="outline" 
                    className="h-8 text-[10px] font-bold grow rounded-lg"
                    onClick={() => onInsertInText(formatInText(citation, citationStyle))}
                  >
                    <Quote className="w-3 h-3 mr-1" /> Insert In-Text
                  </Button>
                  <Button 
                    size="sm" 
                    variant="secondary" 
                    className="h-8 text-[10px] font-bold grow rounded-lg"
                    onClick={() => onAddCitation(formatCitation(citation, citationStyle))}
                  >
                    <Plus className="w-3 h-3 mr-1" /> Bibliography
                  </Button>
                </div>
                {citation.doi && (
                  <Button variant="ghost" className="h-7 text-[9px] w-full justify-start text-primary/60 hover:text-primary" asChild>
                    <a href={`https://doi.org/${citation.doi}`} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3 h-3 mr-2" /> View DOI Record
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
