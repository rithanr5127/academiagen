"use client";

import { useState } from "react";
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
  Zap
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
import { Label } from "@/components/ui/label";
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
      toast({ title: "Success!", description: "Your research paper draft has been generated." });
    } catch (error) {
      toast({ title: "Generation failed", description: "Something went wrong during paper generation.", variant: "destructive" });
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
    toast({ title: "Citation Added", description: "The formatted reference was added to your list." });
  };

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleExport = () => {
    const fullText = `TITLE: ${title}\n\n` + 
      DEFAULT_SECTIONS.map(s => `${s.title.toUpperCase()}\n\n${paperContent[s.id]}`).join('\n\n---\n\n');
    
    const blob = new Blob([fullText], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/\s+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({ title: "Document Exported", description: "Your paper has been downloaded as Markdown." });
  };

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* App Toolbar */}
      <header className="h-14 border-b bg-card flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8"
            onClick={() => setLeftPanelVisible(!leftPanelVisible)}
          >
            {leftPanelVisible ? <ChevronLeft /> : <ChevronRight />}
          </Button>
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-1 rounded">
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <Input 
              value={title} 
              onChange={(e) => setTitle(e.target.value)}
              className="h-8 font-headline font-bold text-sm bg-transparent border-transparent hover:border-input focus:border-input px-2 w-[300px]"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm" variant="default" className="gap-2 font-medium bg-primary hover:bg-primary/90">
                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                Generate Research Paper
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="font-headline text-2xl flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Smart Generation
                </DialogTitle>
              </DialogHeader>
              <div className="grid gap-6 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Research Topic</label>
                  <Input 
                    placeholder="e.g. Impacts of Quantum Computing on Cryptography" 
                    value={genParams.topic}
                    onChange={(e) => setGenParams(prev => ({ ...prev, topic: e.target.value }))}
                    className="h-11"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Academic Level</label>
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
                    <label className="text-sm font-semibold">Length</label>
                    <Select value={genParams.length} onValueChange={(v: any) => setGenParams(prev => ({ ...prev, length: v }))}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="short">Short (3-5 pages)</SelectItem>
                        <SelectItem value="medium">Medium (8-12 pages)</SelectItem>
                        <SelectItem value="long">Long (15+ pages)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-primary/5 rounded-xl border border-primary/20">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-primary font-bold">
                      <Globe className="w-4 h-4" />
                      <span>Real-time Research</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-tight">
                      Access 2024-2025 scholarly databases for the most current findings and citations.
                    </p>
                  </div>
                  <Switch 
                    checked={genParams.useRealTime} 
                    onCheckedChange={(v) => setGenParams(prev => ({ ...prev, useRealTime: v }))} 
                  />
                </div>
              </div>
              <Button onClick={handleGenerate} disabled={isGenerating} className="w-full h-12 text-base font-bold gap-2">
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
                Generate Initial Draft
              </Button>
            </DialogContent>
          </Dialog>

          <Button size="sm" variant="ghost" className="gap-2">
            <Share2 className="w-4 h-4" /> Share
          </Button>
          <Button size="sm" onClick={handleExport} className="gap-2">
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
        <main className="flex-1 overflow-y-auto bg-muted/20 scroll-smooth">
          <div className="max-w-4xl mx-auto py-12 px-8 min-h-full">
            <div className="bg-white document-shadow rounded-sm min-h-[1100px] p-16 space-y-2">
              <div className="mb-12 text-center">
                <h1 className="text-4xl font-headline font-bold mb-8 uppercase tracking-tight">{title}</h1>
                <div className="h-px w-24 bg-primary/20 mx-auto" />
              </div>

              {DEFAULT_SECTIONS.map((section) => (
                <SectionEditor
                  key={section.id}
                  id={section.id}
                  title={section.title}
                  content={paperContent[section.id]}
                  onChange={(val) => handleSectionChange(section.id, val)}
                />
              ))}
            </div>
          </div>
        </main>

        {/* Right Sidebar: Tools */}
        <aside className="w-80 shrink-0 border-l bg-card flex flex-col">
          <div className="flex border-b">
            <Button 
              variant="ghost" 
              className={`flex-1 h-12 rounded-none border-b-2 transition-all gap-2 ${rightPanel === 'ai' ? 'border-primary text-primary bg-primary/5' : 'border-transparent opacity-50'}`}
              onClick={() => setRightPanel('ai')}
            >
              <Sparkles className="w-4 h-4" /> AI Tools
            </Button>
            <Button 
              variant="ghost" 
              className={`flex-1 h-12 rounded-none border-b-2 transition-all gap-2 ${rightPanel === 'citations' ? 'border-primary text-primary bg-primary/5' : 'border-transparent opacity-50'}`}
              onClick={() => setRightPanel('citations')}
            >
              <FileDown className="w-4 h-4" /> Citations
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
