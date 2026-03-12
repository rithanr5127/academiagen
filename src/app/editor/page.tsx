"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Play, 
  Loader2,
  FileDown,
  Globe,
  Zap,
  History,
  Settings2,
  Scale,
  FileText as FileTextIcon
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
import { Progress } from "@/components/ui/progress";
import type { CitationStyle } from "@/lib/citation-formatter";

const DEFAULT_SECTIONS = [
  { id: 'abstract', title: 'Abstract', targetWords: 250 },
  { id: 'introduction', title: 'Introduction', targetWords: 1000 },
  { id: 'literatureReview', title: 'Literature Review', targetWords: 1500 },
  { id: 'methodology', title: 'Methodology', targetWords: 800 },
  { id: 'results', title: 'Results', targetWords: 1000 },
  { id: 'discussion', title: 'Discussion', targetWords: 1200 },
  { id: 'conclusion', title: 'Conclusion', targetWords: 500 },
  { id: 'references', title: 'References', targetWords: 0 },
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

  // Calculate statistics
  const stats = useMemo(() => {
    const wordCounts = Object.entries(paperContent).reduce((acc, [id, text]) => {
      acc[id] = text.split(/\s+/).filter(Boolean).length;
      return acc;
    }, {} as Record<string, number>);

    const totalWords = Object.values(wordCounts).reduce((a, b) => a + b, 0);
    const completedSections = DEFAULT_SECTIONS.filter(s => (wordCounts[s.id] || 0) > 20).length;
    const progress = (completedSections / (DEFAULT_SECTIONS.length - 1)) * 100;

    return { wordCounts, totalWords, progress };
  }, [paperContent]);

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
      toast({ title: "Generation failed", description: "The AI encountered an error. Try adjusting your topic.", variant: "destructive" });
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
      references: prev.references ? prev.references + "\n" + citationString : citationString
    }));
    toast({ title: "Reference Added", description: "Appended to bibliography." });
  };

  const insertInText = (inTextString: string) => {
    setPaperContent(prev => ({
      ...prev,
      [activeSection]: prev[activeSection] ? prev[activeSection] + " " + inTextString : inTextString
    }));
    toast({ title: "Citation Inserted", description: `Added ${inTextString} to active section.` });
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
    
    toast({ title: "Export Successful", description: "Paper saved as Markdown." });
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
              <div className="flex items-center gap-3 mt-0.5">
                <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <FileTextIcon className="w-3 h-3" /> {stats.totalWords} words
                </span>
                <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <History className="w-3 h-3" /> Auto-saved
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-4 mr-4 px-4 py-2 bg-muted/30 rounded-full border border-border/50">
             <div className="flex flex-col gap-1 w-24">
                <div className="flex justify-between text-[8px] font-bold uppercase tracking-tighter opacity-60">
                   <span>Research Health</span>
                   <span>{Math.round(stats.progress)}%</span>
                </div>
                <Progress value={stats.progress} className="h-1" />
             </div>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="default" className="gap-2 font-bold bg-primary px-4 shadow-lg hover:shadow-primary/20">
                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                Generate Draft
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden rounded-2xl">
              <div className="bg-primary p-8 text-white">
                <DialogHeader>
                  <DialogTitle className="font-headline text-3xl flex items-center gap-3 text-white">
                    <Sparkles className="w-8 h-8" />
                    AI Paper Architect
                  </DialogTitle>
                  <p className="text-primary-foreground/80 text-sm mt-2">
                    Generate a high-quality academic draft with real-time web research and citations.
                  </p>
                </DialogHeader>
              </div>
              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Thesis or Topic</label>
                  <Input 
                    placeholder="e.g. Socio-economic impacts of AI in healthcare" 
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
                        <SelectItem value="PhD">PhD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Citation Style</label>
                    <Select value={citationStyle} onValueChange={(v: any) => setCitationStyle(v)}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="APA">APA 7th</SelectItem>
                        <SelectItem value="MLA">MLA 9th</SelectItem>
                        <SelectItem value="IEEE">IEEE</SelectItem>
                        <SelectItem value="Chicago">Chicago</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center justify-between p-5 bg-primary/5 rounded-2xl border border-primary/20 ring-1 ring-primary/10">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm">
                      <Globe className="w-4 h-4" />
                      <span>Live Scholarly Search</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-snug pr-4">
                      Integrates the latest 2024-2025 research data directly into your text.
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
                  Architect My Paper
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <div className="h-8 w-px bg-border mx-2" />
          
          <Button size="sm" variant="ghost" className="gap-2">
            <Settings2 className="w-4 h-4" /> Style: {citationStyle}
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
            wordCounts={stats.wordCounts}
            onNavigate={scrollToSection} 
          />
        </aside>

        {/* Center: Main Editor Area */}
        <main className="flex-1 overflow-y-auto bg-muted/30 scroll-smooth">
          <div className="max-w-4xl mx-auto py-16 px-12 min-h-full">
            <div className="bg-white document-shadow rounded-lg min-h-[1100px] p-20 space-y-4">
              <div className="mb-16 text-center">
                <Badge variant="outline" className="mb-6 px-4 py-1 text-primary/60 font-medium tracking-widest uppercase">Scholarly Working Paper</Badge>
                <h1 className="text-5xl font-headline font-bold mb-10 text-foreground tracking-tight leading-tight">{title}</h1>
                <div className="h-1 w-20 bg-primary/30 mx-auto rounded-full" />
              </div>

              {DEFAULT_SECTIONS.map((section) => (
                <SectionEditor
                  key={section.id}
                  id={section.id}
                  title={section.title}
                  content={paperContent[section.id]}
                  wordCount={stats.wordCounts[section.id] || 0}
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
              <Sparkles className="w-3.5 h-3.5" /> AI Suite
            </Button>
            <Button 
              variant="ghost" 
              className={`flex-1 h-11 rounded-md transition-all gap-2 text-xs font-bold uppercase tracking-wider ${rightPanel === 'citations' ? 'bg-background shadow-sm text-primary' : 'opacity-40 hover:opacity-100'}`}
              onClick={() => setRightPanel('citations')}
            >
              <FileDown className="w-3.5 h-3.5" /> Research
            </Button>
          </div>
          
          <div className="flex-1 overflow-hidden">
            {rightPanel === 'ai' ? (
              <AIToolsPanel 
                selectedText={paperContent[activeSection] || ""} 
                activeSectionId={activeSection}
                onEnhanced={(txt) => handleSectionChange(activeSection, txt)}
              />
            ) : (
              <CitationPanel 
                paperContent={paperContent[activeSection] || ""} 
                onAddCitation={addReference}
                onInsertInText={insertInText}
                citationStyle={citationStyle}
              />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
