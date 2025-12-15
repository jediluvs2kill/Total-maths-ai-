import React, { useEffect, useState } from 'react';
import { X, Sparkles, Search } from 'lucide-react';
import { GlossaryTerm } from '../types';
import { generateGlossary } from '../services/geminiService';

interface GlossaryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GlossaryModal: React.FC<GlossaryModalProps> = ({ isOpen, onClose }) => {
  const [terms, setTerms] = useState<GlossaryTerm[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (isOpen && terms.length === 0) {
      const fetchGlossary = async () => {
        setLoading(true);
        try {
          const data = await generateGlossary();
          setTerms(data);
        } catch (error) {
          console.error("Failed to load glossary");
        } finally {
          setLoading(false);
        }
      };
      fetchGlossary();
    }
  }, [isOpen, terms.length]);

  if (!isOpen) return null;

  const filteredTerms = terms.filter(t => 
    t.term.toLowerCase().includes(filter.toLowerCase()) || 
    t.definition.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      <div className="relative bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-slate-900 rounded-t-2xl">
          <div className="flex items-center gap-3">
             <Sparkles className="text-indigo-400 w-6 h-6" />
             <h2 className="text-2xl text-white serif font-bold tracking-wide">Sacred Lexicon</h2>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Search */}
        <div className="px-6 py-4 bg-slate-900/50 border-b border-slate-800">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search for a term..." 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 text-sm"
            />
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-6 scrollbar-thin">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-48 space-y-4">
               <Sparkles className="w-8 h-8 text-indigo-500 animate-spin-slow" />
               <p className="text-slate-400 text-sm animate-pulse">Gathering definitions...</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {filteredTerms.length > 0 ? (
                filteredTerms.map((item, idx) => (
                  <div key={idx} className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 hover:border-indigo-500/30 transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-indigo-300 serif">{item.term}</h3>
                      <span className="text-[10px] uppercase tracking-widest text-slate-500 bg-slate-900 px-2 py-1 rounded border border-slate-800">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      {item.definition}
                    </p>
                  </div>
                ))
              ) : (
                 <p className="col-span-2 text-center text-slate-500 italic">No terms found matching your search.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GlossaryModal;