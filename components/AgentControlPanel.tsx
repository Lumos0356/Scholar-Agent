import React, { useState, useEffect, useRef } from 'react';
import { Play, Sparkles, PlusCircle, Eraser, ChevronDown, LayoutTemplate, PenTool, ArrowRightFromLine, Languages } from 'lucide-react';
import { WritingStage, PaperSection } from '../types';
import { STAGE_DESCRIPTIONS, STAGE_INPUT_PLACEHOLDERS } from '../constants';
import MarkdownRenderer from './MarkdownRenderer';

interface AgentControlPanelProps {
  stage: WritingStage;
  isGenerating: boolean;
  onRunAgent: (input: string, mode: 'structure' | 'content') => void;
  lastResult: string;
  onAppendToSection: (content: string, sectionId: string) => void;
  onSetStructure: (structureList: string, sectionId: string) => void;
  onTranslate: () => void;
  sections: PaperSection[];
}

const AgentControlPanel: React.FC<AgentControlPanelProps> = ({ 
  stage, 
  isGenerating, 
  onRunAgent, 
  lastResult,
  onAppendToSection,
  onSetStructure,
  onTranslate,
  sections
}) => {
  const [input, setInput] = useState('');
  const [selectedTargetId, setSelectedTargetId] = useState<string>(sections[0].id);
  const [mode, setMode] = useState<'structure' | 'content'>('content');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Smart default selection based on stage
  useEffect(() => {
    let defaultId = 'intro';
    if (stage === WritingStage.Innovation) defaultId = 'abstract';
    if (stage === WritingStage.MethodExploratory) defaultId = 'method';
    if (stage === WritingStage.ExperimentDesign) defaultId = 'experiment';
    if (stage === WritingStage.RelatedWorkBroad) defaultId = 'rw';
    if (stage === WritingStage.Introduction) defaultId = 'intro';
    
    // Validate existence
    if (sections.find(s => s.id === defaultId)) {
        setSelectedTargetId(defaultId);
    }

    // Force content mode if in Innovation stage (no structure generation needed)
    if (stage === WritingStage.Innovation) {
        setMode('content');
    }
    
    textareaRef.current?.focus();
  }, [stage, sections]);

  const handleRun = () => {
    if (!input.trim() || isGenerating) return;
    onRunAgent(input, mode);
  };

  const handleApplyStructure = () => {
      onSetStructure(lastResult, selectedTargetId);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 bg-white shadow-sm flex-shrink-0 flex items-center justify-between">
        <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-2 h-6 bg-sky-500 rounded-full"></span>
                {stage}
            </h2>
            <p className="text-sm text-slate-500 mt-1 ml-4">
                {STAGE_DESCRIPTIONS[stage]}
            </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* Mode Selector */}
        <div className="bg-white p-1 rounded-lg border border-slate-200 flex shadow-sm">
            {stage !== WritingStage.Innovation && (
                <button
                    onClick={() => setMode('structure')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${
                        mode === 'structure' 
                        ? 'bg-sky-100 text-sky-700 shadow-sm' 
                        : 'text-slate-500 hover:bg-slate-50'
                    }`}
                >
                    <LayoutTemplate size={16} />
                    Generate Structure
                </button>
            )}
            <button
                onClick={() => setMode('content')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${
                    mode === 'content' 
                    ? 'bg-sky-100 text-sky-700 shadow-sm' 
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
            >
                <PenTool size={16} />
                Generate Content
            </button>
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-1">
            <div className="px-4 py-2 border-b border-slate-100 bg-slate-50/50 rounded-t-xl flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    {mode === 'structure' ? 'Structure Requirements' : 'Agent Instructions & Context'}
                </label>
                {mode === 'structure' && (
                    <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                        Focus on Hierarchy
                    </span>
                )}
            </div>
            <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={mode === 'structure' 
                    ? `Describe what logic this section should follow. E.g., "Start with the formal problem definition, then the network architecture, then the loss function."` 
                    : STAGE_INPUT_PLACEHOLDERS[stage]}
                className="w-full min-h-[120px] p-4 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-100 rounded-b-xl resize-y"
                disabled={isGenerating}
            />
            <div className="p-3 bg-slate-50 border-t border-slate-100 rounded-b-xl flex justify-between items-center">
                <button 
                    onClick={() => setInput('')}
                    className="text-slate-400 hover:text-slate-600 p-2 rounded-lg transition-colors"
                    title="Clear Input"
                >
                    <Eraser size={16} />
                </button>
                <button
                    onClick={handleRun}
                    disabled={!input.trim() || isGenerating}
                    className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                        !input.trim() || isGenerating
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : 'bg-sky-600 text-white hover:bg-sky-700 shadow-md hover:shadow-lg'
                    }`}
                >
                    {isGenerating ? (
                        <>
                            <Sparkles size={16} className="animate-spin" />
                            <span>Thinking...</span>
                        </>
                    ) : (
                        <>
                            <Play size={16} fill="currentColor" />
                            <span>{mode === 'structure' ? 'Plan Structure' : 'Run Agent'}</span>
                        </>
                    )}
                </button>
            </div>
        </div>

        {/* Output Section */}
        {(lastResult || isGenerating) && (
            <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between px-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-2">
                        <Sparkles size={12} className="text-sky-500" />
                        {mode === 'structure' ? 'Proposed Structure' : 'Agent Output'}
                    </label>
                </div>
                
                <div className="bg-white rounded-xl border border-sky-100 shadow-sm ring-1 ring-sky-50 overflow-hidden">
                    <div className="p-6 min-h-[100px] max-h-[600px] overflow-y-auto scrollbar-thin">
                        {mode === 'structure' ? (
                             <div className="space-y-2">
                                {lastResult.split('\n').filter(l => l.trim()).map((line, i) => (
                                    <div key={i} className="flex items-center gap-3 p-2 bg-slate-50 rounded border border-slate-100">
                                        <div className="w-6 h-6 flex items-center justify-center bg-white border border-slate-200 rounded text-xs font-mono text-slate-400">
                                            {i + 1}
                                        </div>
                                        <span className="text-sm font-medium text-slate-700">{line.replace(/^[-\d.]+\s*/, '')}</span>
                                    </div>
                                ))}
                             </div>
                        ) : (
                            <MarkdownRenderer content={lastResult} />
                        )}
                        
                        {isGenerating && !lastResult && (
                             <div className="space-y-3 opacity-50 mt-4">
                                <div className="h-4 bg-slate-200 rounded w-3/4 animate-pulse"></div>
                                <div className="h-4 bg-slate-200 rounded w-1/2 animate-pulse"></div>
                                <div className="h-4 bg-slate-200 rounded w-5/6 animate-pulse"></div>
                             </div>
                        )}
                    </div>
                    
                    {!isGenerating && lastResult && (
                        <div className="bg-sky-50/50 p-4 border-t border-sky-100 flex justify-end gap-2">
                            <div className="relative flex items-center">
                                <span className="text-xs text-slate-500 mr-2">Target Section:</span>
                                <div className="relative">
                                    <select
                                        value={selectedTargetId}
                                        onChange={(e) => setSelectedTargetId(e.target.value)}
                                        className="appearance-none bg-white border border-slate-300 text-slate-700 py-1.5 pl-3 pr-8 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer shadow-sm"
                                    >
                                        {sections.map(s => (
                                            <option key={s.id} value={s.id}>{s.title}</option>
                                        ))}
                                    </select>
                                    <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                </div>
                            </div>

                            {mode === 'structure' ? (
                                <button
                                    onClick={handleApplyStructure}
                                    className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg text-sm font-medium hover:bg-sky-700 transition-all shadow-md"
                                >
                                    <ArrowRightFromLine size={16} />
                                    <span>Apply Structure</span>
                                </button>
                            ) : (
                                <div className="flex gap-2">
                                    <button
                                        onClick={onTranslate}
                                        className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-sky-600 rounded-lg text-sm font-medium transition-all shadow-sm"
                                        title="Translate (EN <-> CN)"
                                    >
                                        <Languages size={16} />
                                        <span>Translate</span>
                                    </button>
                                    <button
                                        onClick={() => onAppendToSection(lastResult, selectedTargetId)}
                                        className="flex items-center gap-2 px-4 py-2 bg-white border border-sky-200 text-sky-700 hover:bg-sky-50 hover:border-sky-300 rounded-lg text-sm font-medium transition-all shadow-sm"
                                    >
                                        <PlusCircle size={16} />
                                        <span>Append</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default AgentControlPanel;