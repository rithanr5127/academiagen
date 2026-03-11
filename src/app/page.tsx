
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles, BookOpen, Search, FileText, ArrowRight, ShieldCheck, Zap } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function LandingPage() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'research-workspace');

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-headline font-bold tracking-tight">AcademiaGen</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <Link href="#features" className="hover:text-primary transition-colors">Features</Link>
            <Link href="#how-it-works" className="hover:text-primary transition-colors">Process</Link>
            <Link href="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="/login">Login</Link>
            </Button>
            <Button asChild>
              <Link href="/editor">Get Started Free</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-24 md:py-32 overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-background to-background">
          <div className="container mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8">
              <Zap className="w-4 h-4" />
              <span>AI-Powered Academic Excellence</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-headline font-bold tracking-tight mb-6 max-w-4xl mx-auto leading-tight">
              Research Faster. <span className="text-primary">Write Smarter.</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              AcademiaGen leverages scholarly AI to help you generate structured research papers, 
              find credible citations, and format references in seconds.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="h-12 px-8 text-base gap-2 rounded-full" asChild>
                <Link href="/editor">Generate Your First Paper <ArrowRight className="w-4 h-4" /></Link>
              </Button>
              <Button size="lg" variant="outline" className="h-12 px-8 text-base rounded-full">
                View Sample Paper
              </Button>
            </div>
            <div className="mt-20 relative">
              <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full -z-10" />
              <div className="bg-white/50 backdrop-blur rounded-2xl border shadow-2xl p-4 md:p-8 max-w-5xl mx-auto overflow-hidden">
                <div className="aspect-[16/9] bg-muted rounded-xl overflow-hidden border flex items-center justify-center relative">
                   <img 
                    src={heroImage?.imageUrl} 
                    alt={heroImage?.description} 
                    className="object-cover w-full h-full opacity-90"
                    data-ai-hint={heroImage?.imageHint}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-headline font-bold mb-4">Everything You Need for Research</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Our suite of AI tools is designed to assist every step of the academic writing process.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "Structured Generation",
                  desc: "Instantly create PhD-level structured drafts from Abstract to Conclusion.",
                  icon: FileText
                },
                {
                  title: "Scholarly Citations",
                  desc: "Suggests credible papers from CrossRef and arXiv based on your content.",
                  icon: Search
                },
                {
                  title: "AI Writing Suite",
                  desc: "Expand, rewrite, and summarize text while maintaining a formal academic tone.",
                  icon: Sparkles
                },
                {
                  title: "Reference Formatter",
                  desc: "Automated APA, MLA, Chicago, and IEEE formatting at the click of a button.",
                  icon: BookOpen
                },
                {
                  title: "Integrity Checks",
                  desc: "Ensures citation validation and proper AI-labeling for ethical research.",
                  icon: ShieldCheck
                },
                {
                  title: "Multi-Format Export",
                  desc: "Download as PDF, DOCX, LaTeX, or Markdown for final submission.",
                  icon: Zap
                }
              ].map((feature, i) => (
                <div key={i} className="bg-background p-8 rounded-2xl border hover:shadow-lg transition-all group">
                  <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center mb-6 group-hover:bg-primary transition-colors">
                    <feature.icon className="w-6 h-6 text-primary group-hover:text-white" />
                  </div>
                  <h3 className="text-xl font-headline font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-background border-t py-12">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="font-headline font-bold text-foreground">AcademiaGen</span>
          </div>
          <div className="flex gap-8">
            <Link href="#" className="hover:text-primary transition-colors">Terms</Link>
            <Link href="#" className="hover:text-primary transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-primary transition-colors">Documentation</Link>
          </div>
          <p>© 2025 AcademiaGen. Built for the future of research.</p>
        </div>
      </footer>
    </div>
  );
}
