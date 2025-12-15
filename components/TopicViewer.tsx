import React, { useState, useEffect } from 'react';
import { DayModule, MathTopic, TopicContent } from '../types';
import { getTopicContent } from '../services/geminiService';
import MathChart from './MathChart';
import { BookOpen, Sparkles, Sigma, ChevronRight, Quote, Divide } from 'lucide-react';

interface TopicViewerProps {
  day: DayModule;
  topic: MathTopic;
}

const TopicViewer: React.FC<TopicViewerProps> = ({ day, topic }) => {
  const [content, setContent] = useState<TopicContent | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const fetchContent = async () => {
      setLoading(true);
      try {
        const data = await getTopicContent(topic.title, day.theme);
        if (isMounted) setContent(data);
      } catch (error) {
        console.error("Failed to load topic", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchContent();
    return () => { isMounted = false; };
  }, [topic, day]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[50vh] animate-pulse">
        <div className="relative">
             <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 rounded-full"></div>
             <Sparkles className="w-12 h-12 text-indigo-400 mb-4 animate-spin-slow relative z-10" />
        </div>
        <p className="text-indigo-200 serif text-lg tracking-wider">Consulting the archives of knowledge...</p>
      </div>
    );
  }

  if (!content) return <div>Error loading content.</div>;

  return (
    <div className="relative min-h-full bg-slate-950">
        {/* Background ambient gradient */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-900/10 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="max-w-5xl mx-auto p-6 md:p-12 space-y-12 animate-fade-in relative z-10 pb-32">
            
            {/* Header Section */}
            <div className="space-y-6 text-center md:text-left border-b border-indigo-500/20 pb-10">
                <div className="flex flex-wrap items-center justify-center md:justify-start space-x-3 text-indigo-300/60 text-xs font-bold tracking-[0.2em] uppercase">
                    <span>Day {day.day}</span>
                    <ChevronRight size={12} />
                    <span>{day.theme}</span>
                    <ChevronRight size={12} />
                    <span className="text-indigo-400">{topic.title}</span>
                </div>
                
                <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-indigo-200 serif leading-tight tracking-tight drop-shadow-lg">
                    {content.title}
                </h1>
                
                <p className="max-w-2xl text-lg text-slate-400 font-light leading-relaxed mx-auto md:mx-0">
                    {topic.shortDescription}
                </p>
            </div>

            {/* Analogy Section - "The Divine Connection" */}
            <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl opacity-30 group-hover:opacity-50 blur transition duration-500"></div>
                <div className="relative bg-slate-900 rounded-2xl p-8 md:p-10 overflow-hidden">
                    <div className="absolute top-0 right-0 -mt-4 -mr-4 text-indigo-500/10">
                        <Quote size={180} />
                    </div>
                    
                    <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start">
                        <div className="bg-indigo-500/10 p-3 rounded-full border border-indigo-500/30">
                            <Sparkles className="w-6 h-6 text-indigo-400" />
                        </div>
                        <div className="space-y-3">
                             <h3 className="text-indigo-300 font-bold tracking-widest uppercase text-sm">The Divine Connection</h3>
                             <p className="text-xl md:text-2xl text-slate-200 font-serif leading-relaxed italic">
                                "{content.analogy}"
                             </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Grid */}
            <div className="grid lg:grid-cols-2 gap-12 pt-6">
                
                {/* Left Column: Explanation */}
                <div className="space-y-8">
                    <div className="flex items-center space-x-3 mb-6">
                         <BookOpen className="text-slate-500" />
                         <h3 className="text-2xl font-serif text-slate-100 font-semibold">The Concept</h3>
                    </div>
                    
                    <div className="prose prose-invert prose-indigo max-w-none prose-lg prose-p:leading-8 prose-p:text-slate-300">
                        <div className="whitespace-pre-wrap">
                            {content.explanation}
                        </div>
                    </div>

                    {/* Key Equation Card */}
                    {content.keyEquation && (
                        <div className="mt-8 p-1 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 shadow-xl">
                            <div className="bg-slate-950 rounded-xl p-8 text-center border border-slate-800 relative overflow-hidden">
                                <span className="absolute top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-[0.3em] text-slate-600 uppercase">
                                    Fundamental Truth
                                </span>
                                <div className="mt-4 text-3xl md:text-4xl font-mono text-emerald-400 font-bold tracking-wider drop-shadow-[0_0_10px_rgba(52,211,153,0.3)]">
                                    {content.keyEquation}
                                </div>
                                <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent"></div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: Interactive Visualization */}
                <div className="flex flex-col space-y-6">
                    <div className="flex items-center space-x-3 mb-2">
                        <Sigma className="text-slate-500" />
                        <h3 className="text-2xl font-serif text-slate-100 font-semibold">The Pattern</h3>
                    </div>
                    
                    <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800 p-2 shadow-2xl">
                        <div className="relative w-full overflow-hidden rounded-xl bg-slate-950">
                             <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none"></div>
                             <MathChart content={content} />
                        </div>
                        <div className="p-4 bg-slate-900/80 text-center rounded-b-xl">
                            <p className="text-slate-400 text-sm italic">
                                "See the logic unfold in space."
                            </p>
                        </div>
                    </div>

                    <div className="bg-indigo-900/20 border border-indigo-500/20 rounded-xl p-6">
                        <h4 className="text-indigo-300 font-bold mb-2 flex items-center">
                            <Divide className="w-4 h-4 mr-2" />
                            Reflection
                        </h4>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            Contemplate how {content.title} fits into the larger tapestry of Day {day.day}. 
                            Does this concept represent a certainty (like Algebra) or a probability (like Statistics)? 
                            Use the chat to discuss this further.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default TopicViewer;