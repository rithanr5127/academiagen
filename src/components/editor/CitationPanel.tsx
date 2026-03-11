"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { BookMarked, Search, Loader2, Plus, ExternalLink } from "lucide-react";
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
      const keywordArray = keywords.split(',').map(k => k.trim()).filter(Boolean);
      const result = await suggestScholarlyCitations({
        paperContent: paperContent.slice(0, 1000), // Limit input
        keywords: keywordArray,
      });
      setSuggestions(result.citations);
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
      <div className="p-4 border-b bg-muted/30 flex items-center gap-2">
        <BookMarked className="w-4 h-4 text-primary" />
        <span className="font-headline font-semibold text-sm">Citation Intelligence</span>
      </div>
      <div className="p-4 space-y-4 border-b">
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase">Keywords (comma separated)</label>
          <div className="flex gap-2">
            <Input
              placeholder="e.g. machine learning, ethics"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="h-9 text-sm"
            />
            <Button size="icon" className="shrink-0 h-9 w-9" onClick={handleGetSuggestions} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {suggestions.length === 0 && !loading && (
            <div className="text-center py-8 opacity-50 space-y-2">
              <BookMarked className="w-12 h-12 mx-auto mb-2 opacity-20" />
              <p className="text-sm">No citations found yet.</p>
              <p className="text-xs">Search using keywords or analyze your paper content.</p>
            </div>
          )}

          {suggestions.map((citation, idx) => (
            <div key={idx} className="p-3 rounded-lg border bg-background group hover:border-primary transition-colors">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h4 className="text-sm font-semibold leading-tight line-clamp-2">{citation.title}</h4>
                <Badge variant="secondary" className="text-[10px] uppercase shrink-0">
                  {Math.round((citation.relevanceScore || 0.8) * 100)}% Match
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mb-3">{citation.authors.join(', ')} ({citation.year})</p>
              <div className="flex items-center gap-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="h-8 text-[11px] font-medium grow"
                  onClick={() => onAddCitation(formatCitation(citation, citationStyle))}
                >
                  <Plus className="w-3 h-3 mr-1" /> Add Reference
                </Button>
                {citation.doi && (
                  <Button size="icon" variant="ghost" className="h-8 w-8" asChild title="View Source">
                    <a href={`https://doi.org/${citation.doi}`} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3 h-3" />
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
