import React, { useState, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import AgentControlPanel from './components/AgentControlPanel';
import PaperEditor from './components/PaperEditor';
import { generateStageContentStream, translateTextStream } from './services/geminiService';
import { WritingStage, PaperSection } from './types';

const INITIAL_SECTIONS: PaperSection[] = [
  { id: 'title', title: 'Title', content: '', placeholder: 'Enter the title of your paper...' },
  { id: 'abstract', title: 'Abstract', content: '', placeholder: 'Briefly summarize the problem, insight, method, and results...' },
  { id: 'intro', title: 'Introduction', content: '', placeholder: 'The narrative hook, tension, insight, and contributions...' },
  { id: 'rw', title: 'Related Work', content: '', placeholder: 'Positioning against existing literature...' },
  { id: 'method', title: 'Method', content: '', placeholder: 'Technical details, formulations, and architecture...' },
  { id: 'experiment', title: 'Experiment', content: '', placeholder: 'Datasets, baselines, metrics, and results...' },
  { id: 'discussion', title: 'Discussion', content: '', placeholder: 'Limitations, broader impact, and conclusion...' },
];

const App: React.FC = () => {
  const [stage, setStage] = useState<WritingStage>(WritingStage.Innovation);
  const [sections, setSections] = useState<PaperSection[]>(INITIAL_SECTIONS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastAgentResult, setLastAgentResult] = useState<string>("");

  // Reconstruct full draft string for AI Context and Export
  const fullDraftContent = useMemo(() => {
    return sections.map(s => `# ${s.title}\n\n${s.content}`).join('\n\n');
  }, [sections]);

  const handleStageChange = (newStage: WritingStage) => {
    setStage(newStage);
    setLastAgentResult(""); 
  };

  const handleRunAgent = async (input: string, mode: 'structure' | 'content') => {
    setIsGenerating(true);
    setLastAgentResult("");
    
    try {
      await generateStageContentStream(
        stage, 
        mode,
        input, 
        fullDraftContent, 
        (chunk) => {
           setLastAgentResult(prev => prev + chunk);
        }
      );
    } catch (error) {
      console.error("Agent execution failed:", error);
      setLastAgentResult("**Error:** Failed to generate content. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTranslate = async () => {
    if (!lastAgentResult || isGenerating) return;
    
    const originalText = lastAgentResult;
    setIsGenerating(true);
    setLastAgentResult(""); // Clear to show streaming translation
    
    try {
      await translateTextStream(
        originalText,
        (chunk) => {
          setLastAgentResult(prev => prev + chunk);
        }
      );
    } catch (error) {
      console.error("Translation failed:", error);
      setLastAgentResult(originalText); // Revert to original on error
      // Optionally append an error message
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAppendToSection = (content: string, sectionId: string) => {
    setSections(prev => prev.map(section => {
      if (section.id === sectionId) {
        // Append with a newline if content exists
        const newContent = section.content 
          ? `${section.content}\n\n${content}`
          : content;
        return { ...section, content: newContent };
      }
      return section;
    }));
    setLastAgentResult(""); // Clear result after appending
  };

  // Parses a raw list of titles (newline separated) into "### Title" markdown blocks
  const handleSetStructure = (structureList: string, sectionId: string) => {
      const lines = structureList.split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 0)
        .map(l => l.replace(/^[-*•\d.]+\s*/, '')); // Remove existing bullets/numbers

      const newStructureMarkdown = lines.map(title => `### ${title}`).join('\n\n');

      setSections(prev => prev.map(section => {
          if (section.id === sectionId) {
              // Preserve preamble if it exists? 
              // For now, let's assume setting structure overwrites the main body but we might want to keep the top preamble.
              // A simple way is to just replace the whole content with the new structure skeleton.
              return { ...section, content: newStructureMarkdown + "\n" };
          }
          return section;
      }));
      setLastAgentResult("");
  };

  const handleUpdateSection = (id: string, newContent: string) => {
    setSections(prev => prev.map(s => s.id === id ? { ...s, content: newContent } : s));
  };

  const handleUpdateSectionTitle = (id: string, newTitle: string) => {
    setSections(prev => prev.map(s => s.id === id ? { ...s, title: newTitle } : s));
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 font-sans">
      {/* Left Sidebar - Navigation */}
      <Sidebar 
        currentStage={stage} 
        setStage={handleStageChange}
        paperContent={fullDraftContent}
      />

      {/* Main Content Area - Split View */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Agent Control Panel */}
        <div className="flex-1 min-w-[400px] max-w-[50%] border-r border-slate-200 z-10 shadow-lg flex flex-col">
           <AgentControlPanel 
             stage={stage}
             isGenerating={isGenerating}
             onRunAgent={handleRunAgent}
             lastResult={lastAgentResult}
             onAppendToSection={handleAppendToSection}
             onSetStructure={handleSetStructure}
             onTranslate={handleTranslate}
             sections={sections}
           />
        </div>

        {/* Modular Paper Editor */}
        <div className="flex-1 min-w-[400px] bg-slate-50/50">
           <PaperEditor 
             sections={sections}
             onSectionChange={handleUpdateSection}
             onSectionTitleChange={handleUpdateSectionTitle}
           />
        </div>
      </div>
    </div>
  );
};

export default App;