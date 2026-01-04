import React from 'react';
import { Lightbulb, PenTool, FlaskConical, Library, BookOpen, RefreshCw, FileText, Download, ArrowDown } from 'lucide-react';
import { WritingStage } from '../types';
import { STAGE_DESCRIPTIONS } from '../constants';

interface SidebarProps {
  currentStage: WritingStage;
  setStage: (stage: WritingStage) => void;
  paperContent: string;
}

const Sidebar: React.FC<SidebarProps> = ({ currentStage, setStage, paperContent }) => {
  
  const pipeline = [
    { id: WritingStage.Innovation, icon: Lightbulb, label: '1. Innovation Agent' },
    { id: WritingStage.MethodExploratory, icon: PenTool, label: '2. Method (Explore)' },
    { id: WritingStage.ExperimentDesign, icon: FlaskConical, label: '3. Experiment Agent' },
    { id: WritingStage.RelatedWorkBroad, icon: Library, label: '4. Related Work' },
    { id: WritingStage.Introduction, icon: BookOpen, label: '5. Introduction Agent' },
    { id: WritingStage.Refinement, icon: RefreshCw, label: '6. Alignment Loop' },
  ];

  const handleExport = () => {
    const blob = new Blob([paperContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'paper_draft.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-64 bg-slate-900 text-slate-100 flex flex-col h-full border-r border-slate-700 flex-shrink-0">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6 text-sky-400" />
          <span>CS Scholar</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Multi-Agent Workflow</p>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4">
        <div className="space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Agent Pipeline</h3>
            <div className="space-y-1 relative">
                {/* Visual Connector Line */}
                <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-slate-800 -z-0" />

              {pipeline.map((stage, index) => {
                const Icon = stage.icon;
                const isActive = currentStage === stage.id;
                const isPast = pipeline.findIndex(s => s.id === currentStage) > index;
                
                return (
                  <div key={stage.id} className="relative z-10 mb-1">
                    <button
                        onClick={() => setStage(stage.id)}
                        className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-all border ${
                        isActive 
                            ? 'bg-sky-600 text-white border-sky-500 shadow-md transform scale-105' 
                            : isPast 
                                ? 'bg-slate-800/50 text-slate-400 border-slate-700 hover:bg-slate-800'
                                : 'bg-transparent text-slate-500 border-transparent hover:bg-slate-800 hover:text-slate-300'
                        }`}
                    >
                        <div className={`p-1 rounded-full ${isActive ? 'bg-white/20' : 'bg-slate-800'}`}>
                            <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-medium">{stage.label}</span>
                    </button>
                    {index < pipeline.length - 1 && isActive && (
                        <div className="flex justify-center my-1 text-sky-500 animate-bounce">
                             <ArrowDown size={12} />
                        </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-800/80 backdrop-blur-sm p-4 rounded-lg border border-slate-700 shadow-lg">
            <h4 className="text-xs font-bold text-sky-400 mb-2 uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse"></span>
                Current Agent
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed font-mono">
              {STAGE_DESCRIPTIONS[currentStage]}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-slate-700 bg-slate-900 z-20">
        <button 
          onClick={handleExport}
          className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2.5 px-4 rounded-md transition-colors text-sm border border-slate-600 font-medium"
        >
          <Download className="w-4 h-4" />
          Export Full Draft
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
