"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Share2, 
  Play, 
  Loader2,
  FileDown,
  Globe,
  Zap,
  History,
  Settings2
} from "lucide-react";
import { OutlinePanel } from "@/components/editor/OutlinePanel";
import { SectionEditor } from "@/components/editor/SectionEditor";
import { AIToolsPanel } from "@/components/editor/AIToolsPanel";
import { CitationPanel } from "@/components/editor/CitationPanel";
import { generateResearchPaper } from "@/ai/flows/generate-research-paper";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import type { CitationStyle } from "@/lib/citation-formatter";

const DEFAULT_SECTIONS = [
  { id: 'abstract', title: 'Abstract' },
  { id: 'introduction', title: 'Introduction' },
  { id: 'literatureReview', title: 'Literature Review' },
  { id: 'methodology', title: 'Methodology' },
  { id: 'results', title: 'Results' },
  { id: 'discussion', title: 'Discussion' },
  { id: 'conclusion', title: 'Conclusion' },
  { id: 'references', title: 'References' },
];

export default function EditorPage() {
  const { toast } = useToast();
  const [leftPanelVisible, setLeftPanelVisible] = useState(true);
  const [rightPanel, setRightPanel] = useState<'ai' | 'citations'>('ai');
  const [activeSection, setActiveSection] = useState('abstract');
  const [title, setTitle] = useState("Untitled Research Paper");
  const [citationStyle, setCitationStyle] = useState<CitationStyle>('APA');
  const [isGenerating, setIsGenerating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  
  const [paperContent, setPaperContent] = useState<Record<string, string>>({
    abstract: "",
    introduction: "",
    literatureReview: "",
    methodology: "",
    results: "",
    discussion: "",
    conclusion: "",
    references: "",
  });

  const [genParams, setGenParams] = useState({
    topic: "",
    field: "Computer Science",
    level: "Masters",
    length: "medium" as const,
    useRealTime: true,
  });

  const handleGenerate = async () => {
    if (!genParams.topic) {
      toast({ title: "Topic missing", description: "Please enter a research topic.", variant: "destructive" });
      return;
    }
    setIsGenerating(true);
    try {
      const result = await generateResearchPaper({
        topic: genParams.topic,
        researchField: genParams.field,
        academicLevel: genParams.level as any,
        length: genParams.length,
        useRealTimeResearch: genParams.useRealTime,
      });
      setPaperContent(result as any);
      setTitle(genParams.topic);
      setDialogOpen(false);
      toast({ title: "Draft Generated", description: "Your scholarly paper draft is ready for review." });
    } catch (error) {
      toast({ title: "Generation failed", description: "The AI encountered an error. Try adjusting your topic or toggling web research.", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSectionChange = (id: string, value: string) => {
    setPaperContent(prev => ({ ...prev, [id]: value }));
  };

  const addReference = (citationString: string) => {
    setPaperContent(prev => ({
      ...prev,
      references: prev.references ? prev.references + "\n\n" + citationString : citationString
    }));
    toast({ title: "Reference Added", description: "The citation has been appended to your bibliography." });
  };

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleExport = () => {
    const fullText = `# ${title}\n\n` + 
      DEFAULT_SECTIONS.map(s => `## ${s.title}\n\n${paperContent[s.id]}`).join('\n\n');
    
    const blob = new Blob([fullText], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/\s+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({ title: "Export Successful", description: "Your research has been saved as a Markdown file." });
  };

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* App Toolbar */}
      <header className="h-16 border-b bg-card flex items-center justify-between px-6 shrink-0 z-20 shadow-sm">
        <div className="flex items-center gap-6">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-9 w-9"
            onClick={() => setLeftPanelVisible(!leftPanelVisible)}
          >
            {leftPanelVisible ? <ChevronLeft /> : <ChevronRight />}
          </Button>
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div className="flex flex-col">
              <Input 
                value={title} 
                onChange={(e) => setTitle(e.target.value)}
                className="h-7 font-headline font-bold text-base bg-transparent border-none focus-visible:ring-0 p-0 w-[400px]"
              />
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <History className="w-3 h-3" /> Last edited 2 minutes ago
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="default" className="gap-2 font-bold bg-primary px-4 shadow-lg hover:shadow-primary/20">
                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                Full Paper Gen
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden rounded-2xl">
              <div className="bg-primary p-8 text-white">
                <DialogHeader>
                  <DialogTitle className="font-headline text-3xl flex items-center gap-3 text-white">
                    <Sparkles className="w-8 h-8" />
                    Smart Research
                  </DialogTitle>
                  <p className="text-primary-foreground/80 text-sm mt-2">
                    Our AI will draft a complete, structured research paper with real-time citations and academic depth.
                  </p>
                </DialogHeader>
              </div>
              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Research Topic or Thesis</label>
                  <Input 
                    placeholder="e.g. Socio-economic impacts of 5G in rural communities" 
                    value={genParams.topic}
                    onChange={(e) => setGenParams(prev => ({ ...prev, topic: e.target.value }))}
                    className="h-12 text-base border-primary/20 focus:border-primary"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Academic Level</label>
                    <Select value={genParams.level} onValueChange={(v) => setGenParams(prev => ({ ...prev, level: v }))}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Undergraduate">Undergraduate</SelectItem>
                        <SelectItem value="Masters">Masters</SelectItem>
                        <SelectItem value="PhD">PhD (Advanced)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Target Length</label>
                    <Select value={genParams.length} onValueChange={(v: any) => setGenParams(prev => ({ ...prev, length: v }))}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="short">Short (Briefing)</SelectItem>
                        <SelectItem value="medium">Medium (Standard)</SelectItem>
                        <SelectItem value="long">Long (Comprehensive)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center justify-between p-5 bg-primary/5 rounded-2xl border border-primary/20 ring-1 ring-primary/10">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm">
                      <Globe className="w-4 h-4" />
                      <span>Scholarly Web Search</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-snug pr-4">
                      AI will search CrossRef, arXiv, and 2025 news for the most current data.
                    </p>
                  </div>
                  <Switch 
                    checked={genParams.useRealTime} 
                    onCheckedChange={(v) => setGenParams(prev => ({ ...prev, useRealTime: v }))} 
                  />
                </div>
              </div>
              <div className="p-8 pt-0">
                <Button onClick={handleGenerate} disabled={isGenerating} className="w-full h-14 text-lg font-bold gap-3 rounded-xl shadow-xl hover:shadow-primary/30 transition-all">
                  {isGenerating ? <Loader2 className="w-6 h-6 animate-spin" /> : <Play className="w-6 h-6 fill-current" />}
                  Generate My Paper
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <div className="h-8 w-px bg-border mx-2" />
          
          <Button size="sm" variant="ghost" className="gap-2">
            <Settings2 className="w-4 h-4" /> Config
          </Button>
          <Button size="sm" onClick={handleExport} className="gap-2 bg-secondary text-secondary-foreground hover:bg-secondary/80">
            <Download className="w-4 h-4" /> Export
          </Button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Outline */}
        <aside className={`${leftPanelVisible ? 'w-64' : 'w-0'} transition-all duration-300 overflow-hidden shrink-0`}>
          <OutlinePanel 
            sections={DEFAULT_SECTIONS} 
            activeSection={activeSection} 
            onNavigate={scrollToSection} 
          />
        </aside>

        {/* Center: Main Editor Area */}
        <main className="flex-1 overflow-y-auto bg-muted/30 scroll-smooth">
          <div className="max-w-4xl mx-auto py-16 px-12 min-h-full">
            <div className="bg-white document-shadow rounded-lg min-h-[1100px] p-20 space-y-4">
              <div className="mb-16 text-center">
                <Badge variant="outline" className="mb-6 px-4 py-1 text-primary/60 font-medium tracking-widest uppercase">Research Draft</Badge>
                <h1 className="text-5xl font-headline font-bold mb-10 text-foreground tracking-tight leading-tight">{title}</h1>
                <div className="h-1 w-20 bg-primary/30 mx-auto rounded-full" />
              </div>

              {DEFAULT_SECTIONS.map((section) => (
                <SectionEditor
                  key={section.id}
                  id={section.id}
                  title={section.title}
                  content={paperContent[section.id]}
                  onFocus={() => setActiveSection(section.id)}
                  onChange={(val) => handleSectionChange(section.id, val)}
                />
              ))}
            </div>
          </div>
        </main>

        {/* Right Sidebar: Tools */}
        <aside className="w-80 shrink-0 border-l bg-card flex flex-col shadow-2xl z-10">
          <div className="flex border-b p-1 bg-muted/20">
            <Button 
              variant="ghost" 
              className={`flex-1 h-11 rounded-md transition-all gap-2 text-xs font-bold uppercase tracking-wider ${rightPanel === 'ai' ? 'bg-background shadow-sm text-primary' : 'opacity-40 hover:opacity-100'}`}
              onClick={() => setRightPanel('ai')}
            >
              <Sparkles className="w-3.5 h-3.5" /> AI Tools
            </Button>
            <Button 
              variant="ghost" 
              className={`flex-1 h-11 rounded-md transition-all gap-2 text-xs font-bold uppercase tracking-wider ${rightPanel === 'citations' ? 'bg-background shadow-sm text-primary' : 'opacity-40 hover:opacity-100'}`}
              onClick={() => setRightPanel('citations')}
            >
              <FileDown className="w-3.5 h-3.5" /> Sources
            </Button>
          </div>
          
          <div className="flex-1 overflow-hidden">
            {rightPanel === 'ai' ? (
              <AIToolsPanel 
                selectedText={paperContent[activeSection] || paperContent['introduction']} 
                onEnhanced={(txt) => handleSectionChange(activeSection, txt)}
              />
            ) : (
              <CitationPanel 
                paperContent={paperContent[activeSection] || paperContent['abstract'] || paperContent['introduction']} 
                onAddCitation={addReference}
                citationStyle={citationStyle}
              />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
