import React, { useState, useEffect, useMemo } from 'react';
import { Copy, GripVertical, Settings2, Plus, Trash2, Check, ListTree, Eye, PenLine, AlertCircle } from 'lucide-react';
import { PaperSection } from '../types';
import MarkdownRenderer from './MarkdownRenderer';

interface PaperEditorProps {
  sections: PaperSection[];
  onSectionChange: (id: string, content: string) => void;
  onSectionTitleChange: (id: string, title: string) => void;
}

// Helper to split content into structure blocks
interface ContentBlock {
  title: string; // Empty for preamble
  body: string;
}

const parseContentBlocks = (content: string): ContentBlock[] => {
  if (!content) return [{ title: '', body: '' }];
  
  // Split by "### " taking newlines into account
  // Format assumed: Preamble... \n\n### Title\nBody...
  const parts = content.split(/(?:^|\n)### /);
  
  const blocks: ContentBlock[] = [];
  
  // First part is always preamble (or empty)
  blocks.push({ title: '', body: parts[0] || '' });

  // Subsequent parts are "Title\nBody"
  for (let i = 1; i < parts.length; i++) {
    const part = parts[i];
    const firstNewLine = part.indexOf('\n');
    if (firstNewLine === -1) {
      // Just a title, no body
      blocks.push({ title: part.trim(), body: '' });
    } else {
      blocks.push({
        title: part.substring(0, firstNewLine).trim(),
        body: part.substring(firstNewLine + 1) 
      });
    }
  }

  return blocks;
};

const PaperEditor: React.FC<PaperEditorProps> = ({ sections, onSectionChange, onSectionTitleChange }) => {
  const [activeStructureId, setActiveStructureId] = useState<string | null>(null);
  
  // Structure Builder State
  const [structureDraft, setStructureDraft] = useState<string[]>([]);
  
  const [previewModes, setPreviewModes] = useState<Record<string, boolean>>({});

  const toggleStructure = (id: string, currentContent: string) => {
    if (activeStructureId === id) {
      setActiveStructureId(null);
    } else {
      setActiveStructureId(id);
      // Parse current structure to populate the draft
      const blocks = parseContentBlocks(currentContent);
      // Extract titles (skip preamble index 0)
      const existingTitles = blocks.slice(1).map(b => b.title);
      setStructureDraft(existingTitles.length > 0 ? existingTitles : ['']);
    }
  };

  const togglePreview = (id: string) => {
    setPreviewModes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAllPreviews = () => {
    const allActive = sections.every(s => previewModes[s.id]);
    const newState: Record<string, boolean> = {};
    sections.forEach(s => newState[s.id] = !allActive);
    setPreviewModes(newState);
  };

  // --- Structure Builder Handlers ---
  
  const updateDraftTitle = (index: number, value: string) => {
    const newDraft = [...structureDraft];
    newDraft[index] = value;
    setStructureDraft(newDraft);
  };

  const addDraftSubsection = () => {
    setStructureDraft([...structureDraft, '']);
  };

  const removeDraftSubsection = (index: number) => {
    setStructureDraft(structureDraft.filter((_, i) => i !== index));
  };

  const applyStructure = (sectionId: string, currentContent: string) => {
    const oldBlocks = parseContentBlocks(currentContent);
    const preamble = oldBlocks[0].body; // Preserve preamble
    
    // Reconstruct content: Preamble + New Structure
    let newContent = preamble.trim();

    structureDraft.forEach((title, index) => {
      if (!title.trim()) return;
      
      // Try to find old body for this position
      const oldBlockIndex = index + 1;
      const oldBody = oldBlocks[oldBlockIndex] ? oldBlocks[oldBlockIndex].body : '';
      
      newContent += `\n\n### ${title}\n${oldBody.trimStart()}`; 
    });

    onSectionChange(sectionId, newContent);
    setActiveStructureId(null);
  };

  // --- Content Editor Handlers ---

  const handleBlockChange = (sectionId: string, currentContent: string, blockIndex: number, newBody: string) => {
    const blocks = parseContentBlocks(currentContent);
    
    // Update specific block
    if (blocks[blockIndex]) {
      blocks[blockIndex].body = newBody;
    }

    // Reassemble
    const fullContent = blocks.map((b, i) => {
      if (i === 0) return b.body; // Preamble
      return `\n\n### ${b.title}\n${b.body}`;
    }).join('');
    
    onSectionChange(sectionId, fullContent.trimStart());
  };

  return (
    <div className="flex flex-col h-full bg-slate-100 border-l border-slate-200">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white shadow-sm flex-shrink-0 z-10">
        <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
            Draft Modules
        </h2>
        <div className="flex items-center gap-3">
            <button 
                onClick={toggleAllPreviews}
                className="text-xs font-medium text-slate-500 hover:text-sky-600 flex items-center gap-1 transition-colors"
            >
                {sections.every(s => previewModes[s.id]) ? 'Edit All' : 'Preview All'}
            </button>
            <div className="text-xs text-slate-400 border-l border-slate-200 pl-3">
                {sections.length} Sections
            </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
        {sections.map((section) => {
            const isPreview = previewModes[section.id];
            const isStructureMode = activeStructureId === section.id;
            const contentBlocks = parseContentBlocks(section.content);
            
            // Disable structure editing for Title and Abstract
            const supportsStructure = !['title', 'abstract'].includes(section.id);

            return (
                <div 
                    key={section.id} 
                    className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden group hover:shadow-md transition-shadow relative"
                >
                    {/* Section Header */}
                    <div className="bg-slate-50 border-b border-slate-100 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
                        <div className="flex items-center gap-3 flex-1">
                            <GripVertical size={16} className="text-slate-300 cursor-grab flex-shrink-0" />
                            <input 
                                type="text"
                                value={section.title}
                                onChange={(e) => onSectionTitleChange(section.id, e.target.value)}
                                className="bg-transparent font-semibold text-slate-700 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-sky-100 rounded px-1 w-full max-w-[200px] hover:bg-slate-100 transition-colors"
                            />
                        </div>
                        
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => togglePreview(section.id)}
                                className={`p-1.5 rounded transition-colors ${isPreview ? 'bg-sky-100 text-sky-600' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200'}`}
                                title={isPreview ? "Switch to Edit Mode" : "Preview LaTeX/Markdown"}
                            >
                                {isPreview ? <PenLine size={16} /> : <Eye size={16} />}
                            </button>
                            
                            {!isPreview && supportsStructure && (
                                <button
                                    onClick={() => toggleStructure(section.id, section.content)}
                                    className={`p-1.5 rounded transition-colors ${isStructureMode ? 'bg-sky-100 text-sky-600' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200'}`}
                                    title="Configure Structure / Outline"
                                >
                                    <ListTree size={16} />
                                </button>
                            )}

                            <button 
                                onClick={() => navigator.clipboard.writeText(section.content)}
                                className="p-1.5 rounded text-slate-400 hover:text-sky-600 hover:bg-slate-200 transition-colors opacity-0 group-hover:opacity-100"
                                title="Copy Section"
                            >
                                <Copy size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Structure Builder Panel (Exclusive Mode) */}
                    {isStructureMode && !isPreview && supportsStructure && (
                        <div className="bg-sky-50 border-b border-sky-100 p-4 animate-in slide-in-from-top-2 duration-200">
                            <div className="flex items-center justify-between mb-3">
                                <h4 className="text-xs font-bold text-sky-700 uppercase tracking-wide flex items-center gap-2">
                                    <Settings2 size={12} />
                                    Configure Subsections
                                </h4>
                                <div className="text-[10px] text-sky-600 bg-sky-100 px-2 py-0.5 rounded-full">
                                    Changes allow adding/removing text areas
                                </div>
                            </div>
                            
                            <div className="space-y-2 mb-4 bg-white/50 p-2 rounded-lg border border-sky-100">
                                {structureDraft.map((sub, idx) => (
                                    <div key={idx} className="flex items-center gap-2 group/item">
                                        <span className="text-xs font-mono text-sky-400 select-none w-6 text-right">###</span>
                                        <input 
                                            type="text"
                                            value={sub}
                                            onChange={(e) => updateDraftTitle(idx, e.target.value)}
                                            placeholder="Subsection Title"
                                            className="flex-1 text-sm border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-sky-300 focus:ring-1 focus:ring-sky-200 bg-white"
                                            autoFocus={idx === structureDraft.length - 1}
                                        />
                                        <button 
                                            onClick={() => removeDraftSubsection(idx)}
                                            className="text-slate-300 hover:text-red-500 p-1 opacity-0 group-hover/item:opacity-100 transition-opacity"
                                            title="Delete Subsection"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                                {structureDraft.length === 0 && (
                                    <div className="text-xs text-slate-400 italic text-center py-2">
                                        No subsections. Add one below.
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between items-center">
                                <button
                                    onClick={addDraftSubsection}
                                    className="flex items-center gap-1 text-xs text-sky-600 font-medium hover:text-sky-700 px-2 py-1 rounded hover:bg-sky-100 transition-colors"
                                >
                                    <Plus size={14} />
                                    Add Subsection
                                </button>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => setActiveStructureId(null)}
                                        className="text-xs text-slate-500 hover:text-slate-700 px-3 py-1.5"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={() => applyStructure(section.id, section.content)}
                                        className="flex items-center gap-2 px-3 py-1.5 bg-sky-600 text-white text-xs font-medium rounded shadow-sm hover:bg-sky-700 transition-all"
                                    >
                                        <Check size={14} />
                                        Apply Structure
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Section Content Editor or Preview */}
                    <div className="relative min-h-[120px]">
                        {isPreview ? (
                            <div className="p-6 bg-white prose-sm max-w-none">
                                {section.content ? (
                                    <MarkdownRenderer content={section.content} />
                                ) : (
                                    <p className="text-slate-300 italic">No content to preview.</p>
                                )}
                            </div>
                        ) : (
                            <div className="flex flex-col">
                                {contentBlocks.map((block, idx) => (
                                    <div key={idx} className="relative group/block">
                                        {/* Block Header (Subsection Title) - Read Only in Edit Mode */}
                                        {block.title && (
                                            <div className="px-4 py-2 bg-slate-50 border-y border-slate-100 flex items-center justify-between select-none">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-mono text-slate-400">###</span>
                                                    <span className="text-sm font-bold text-slate-700">{block.title}</span>
                                                </div>
                                                {supportsStructure && (
                                                    <button 
                                                        onClick={() => toggleStructure(section.id, section.content)}
                                                        className="opacity-0 group-hover/block:opacity-100 text-[10px] text-sky-600 hover:underline flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-sm"
                                                    >
                                                        <Settings2 size={10} />
                                                        Edit Structure
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                        
                                        {/* Block Body */}
                                        <div className="relative">
                                            <textarea
                                                className={`w-full p-4 text-sm font-mono leading-relaxed text-slate-800 bg-white focus:bg-slate-50/30 focus:outline-none resize-y scrollbar-thin ${block.title ? 'min-h-[80px]' : 'min-h-[120px]'}`}
                                                value={block.body.trimStart()}
                                                onChange={(e) => handleBlockChange(section.id, section.content, idx, e.target.value)}
                                                placeholder={idx === 0 ? section.placeholder : `Content for ${block.title}...`}
                                                spellCheck={false}
                                            />
                                            {/* Word count for this block */}
                                            <div className="absolute bottom-1 right-2 pointer-events-none opacity-0 group-hover/block:opacity-50 transition-opacity">
                                                <span className="text-[9px] text-slate-400">
                                                    {block.body.trim().length > 0 ? `${block.body.trim().split(/\s+/).length} words` : ''}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            );
        })}
        
        <div className="h-12 flex items-center justify-center text-slate-400 text-xs italic">
            End of Paper Structure
        </div>
      </div>
    </div>
  );
};

export default PaperEditor;
