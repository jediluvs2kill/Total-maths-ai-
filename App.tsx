import React, { useState, useEffect } from 'react';
import { generateCurriculum } from './services/geminiService';
import { DayModule, MathTopic } from './types';
import TopicViewer from './components/TopicViewer';
import ChatInterface from './components/ChatInterface';
import GlossaryModal from './components/GlossaryModal';
import MindMap3D from './components/MindMap3D';
import { Menu, X, Book, Infinity as InfinityIcon, ScrollText, Globe, LayoutList, ArrowLeft } from 'lucide-react';

const App: React.FC = () => {
  const [curriculum, setCurriculum] = useState<DayModule[]>([]);
  const [selectedDay, setSelectedDay] = useState<DayModule | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<MathTopic | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'content' | 'map'>('map'); // Default to map for the "wow" factor

  useEffect(() => {
    const init = async () => {
      try {
        const data = await generateCurriculum();
        setCurriculum(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleSelectTopic = (day: DayModule, topic: MathTopic) => {
    setSelectedDay(day);
    setSelectedTopic(topic);
    setViewMode('content'); // Switch to content view when a topic is chosen
    // On mobile, close sidebar after selection
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const toggleViewMode = () => {
    setViewMode(prev => prev === 'content' ? 'map' : 'content');
  };

  if (loading) {
    return (
      <div className="w-screen h-screen bg-slate-950 flex flex-col items-center justify-center text-indigo-400 space-y-4">
        <InfinityIcon size={64} className="animate-pulse" />
        <h1 className="text-2xl font-serif text-white">THEOS MATHOS</h1>
        <p className="text-slate-500">Constructing the universe of numbers...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden relative">
      
      {/* Mobile Menu Button */}
      <div className="absolute top-4 left-4 md:hidden z-30">
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-slate-300 bg-slate-900/80 backdrop-blur p-2 rounded-md border border-slate-700 hover:border-indigo-500 transition-colors"
        >
          {sidebarOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Global "Return to Cosmos" Button (Floating) - Only visible in Content Mode */}
      {viewMode === 'content' && (
        <button
          onClick={() => setViewMode('map')}
          className="fixed top-6 right-6 z-40 group flex items-center justify-center bg-slate-900/80 backdrop-blur border border-indigo-500/30 hover:border-indigo-400 p-3 rounded-full shadow-[0_0_20px_rgba(79,70,229,0.2)] transition-all duration-300 hover:scale-105"
          title="Return to Cosmos Map"
        >
          <Globe className="w-6 h-6 text-indigo-400 group-hover:text-white group-hover:rotate-12 transition-all duration-500" />
          <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-indigo-950/90 text-indigo-100 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-indigo-500/30">
            View Cosmos
          </span>
        </button>
      )}

      {/* Sidebar */}
      <aside 
        className={`
          absolute md:relative z-20 h-full w-80 bg-slate-900 border-r border-slate-800 
          transform transition-transform duration-300 ease-in-out flex flex-col
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => setViewMode('map')}>
             <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-shadow">
                <InfinityIcon className="text-white" size={24} />
             </div>
             <div>
                <h1 className="font-serif font-bold text-white text-xl tracking-wider">THEOS</h1>
                <p className="text-xs text-indigo-400 uppercase tracking-widest">Mathos</p>
             </div>
          </div>
        </div>
        
        <div className="overflow-y-auto flex-1 p-4 space-y-6">
          {curriculum.map((day) => (
            <div key={day.day} className="space-y-2">
              <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-2 mb-2 flex items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-700 mr-2"></span>
                Day {day.day}: {day.theme}
              </h2>
              <div className="space-y-1">
                {day.topics.map((topic) => (
                  <button
                    key={topic.id}
                    onClick={() => handleSelectTopic(day, topic)}
                    className={`
                      w-full text-left px-3 py-3 rounded-lg text-sm transition-all duration-200 flex items-start group
                      ${selectedTopic?.id === topic.id && viewMode === 'content'
                        ? 'bg-gradient-to-r from-indigo-900/50 to-transparent text-indigo-200 border-l-2 border-indigo-500' 
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border-l-2 border-transparent'}
                    `}
                  >
                    <Book className={`w-4 h-4 mt-0.5 mr-3 flex-shrink-0 transition-colors ${selectedTopic?.id === topic.id && viewMode === 'content' ? 'text-indigo-400' : 'text-slate-700 group-hover:text-slate-500'}`} />
                    <div>
                        <span className="font-medium block font-serif tracking-wide">{topic.title}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900 space-y-2">
           <button
            onClick={toggleViewMode}
            className="w-full flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 py-3 rounded-lg transition-colors border border-slate-700 hover:border-emerald-500/50 group"
          >
             {viewMode === 'map' ? <LayoutList size={18} className="group-hover:scale-110 transition-transform" /> : <Globe size={18} className="group-hover:scale-110 transition-transform" />}
             <span className="serif font-semibold text-sm">{viewMode === 'map' ? 'Read Content' : 'View Cosmos'}</span>
          </button>
          
          <button
            onClick={() => setGlossaryOpen(true)}
            className="w-full flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-indigo-300 py-3 rounded-lg transition-colors border border-slate-700 hover:border-indigo-500/50 group"
          >
            <ScrollText size={18} className="group-hover:scale-110 transition-transform" />
            <span className="serif font-semibold text-sm">Sacred Lexicon</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-full overflow-hidden bg-slate-950 relative w-full">
        {viewMode === 'map' ? (
             <MindMap3D data={curriculum} onSelectTopic={handleSelectTopic} />
        ) : (
             selectedDay && selectedTopic ? (
               <div className="h-full overflow-y-auto scroll-smooth">
                   <TopicViewer day={selectedDay} topic={selectedTopic} />
               </div>
             ) : (
               <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mb-2">
                    <Book size={24} className="text-slate-600" />
                  </div>
                  <p className="font-serif text-lg text-slate-400">Select a topic from the archive.</p>
                  <button onClick={() => setViewMode('map')} className="text-indigo-400 flex items-center gap-2 hover:text-white transition-colors px-4 py-2 rounded-full border border-transparent hover:border-indigo-500/30 hover:bg-indigo-500/10">
                      <Globe size={16} /> Return to Cosmos
                  </button>
               </div>
             )
        )}
      </main>

      {/* Chat Assistant */}
      <ChatInterface currentTopicTitle={selectedTopic?.title || 'Mathematics'} />
      
      {/* Glossary Modal */}
      <GlossaryModal isOpen={glossaryOpen} onClose={() => setGlossaryOpen(false)} />

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div 
          className="md:hidden absolute inset-0 bg-black/50 backdrop-blur-sm z-10" 
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default App;