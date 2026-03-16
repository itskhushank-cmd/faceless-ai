import React, { useState, useEffect, useRef } from 'react';
import { 
  Video, 
  TrendingUp, 
  FileText, 
  Mic, 
  Image as ImageIcon, 
  Share2, 
  Settings, 
  Play, 
  Plus, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  Zap,
  History,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Modality, Type, GenerateContentResponse } from "@google/genai";
import confetti from 'canvas-confetti';
import Markdown from 'react-markdown';

// --- Types ---
interface VideoProject {
  id: string;
  topic: string;
  script: string;
  status: 'idle' | 'generating' | 'ready' | 'failed';
  imageUrl?: string;
  audioUrl?: string;
  createdAt: number;
}

// --- App Component ---
export default function App() {
  const [projects, setProjects] = useState<VideoProject[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'generator' | 'settings'>('dashboard');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState<string>('');
  
  // Form State
  const [customTopic, setCustomTopic] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('Kore');

  const aiRef = useRef<GoogleGenAI | null>(null);

  useEffect(() => {
    // Initialize AI
    if (process.env.GEMINI_API_KEY) {
      aiRef.current = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
  }, []);

  const generateVideo = async () => {
    if (!aiRef.current) return;
    
    setIsGenerating(true);
    setProjects(prev => [{
      id: Math.random().toString(36).substr(2, 9),
      topic: customTopic || 'Trending Topic',
      script: '',
      status: 'generating',
      createdAt: Date.now()
    }, ...prev]);

    const newProjectId = projects[0]?.id || Math.random().toString(36).substr(2, 9);

    try {
      // 1. Fetch Trending Topic if not provided
      let topic = customTopic;
      if (!topic) {
        setCurrentStep('Researching trending topics...');
        const topicRes = await aiRef.current.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: "Identify a single viral, high-engagement topic for a 30-second Instagram Reel. Return ONLY the topic name as a short title.",
        });
        topic = topicRes.text?.trim() || 'AI Innovations';
      }

      // 2. Generate Script
      setCurrentStep('Writing script...');
      const scriptRes = await aiRef.current.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Write a high-energy 30-second script for an Instagram Reel about "${topic}". 
        Include a hook, 3 key points, and a call to action. Keep it under 75 words. 
        Format as plain text without any markdown or stage directions.`,
      });
      const script = scriptRes.text?.trim() || '';

      // 3. Generate Image
      setCurrentStep('Generating cinematic background...');
      const imageRes = await aiRef.current.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: `A high-quality, cinematic, vertical 9:16 background image for a video about: ${topic}. Professional lighting, 4k resolution.` }],
        },
        config: {
          imageConfig: { aspectRatio: "9:16" }
        }
      });
      
      let imageUrl = '';
      for (const part of imageRes.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      // 4. Generate Voiceover
      setCurrentStep('Synthesizing voiceover...');
      const audioRes = await aiRef.current.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: script }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: selectedVoice as any },
            },
          },
        },
      });

      const base64Audio = audioRes.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      const audioUrl = base64Audio ? `data:audio/mpeg;base64,${base64Audio}` : '';

      // Update Project
      setProjects(prev => prev.map(p => 
        p.id === newProjectId ? { ...p, topic, script, imageUrl, audioUrl, status: 'ready' } : p
      ));

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

    } catch (error) {
      console.error(error);
      setProjects(prev => prev.map(p => 
        p.id === newProjectId ? { ...p, status: 'failed' } : p
      ));
    } finally {
      setIsGenerating(false);
      setCurrentStep('');
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white font-sans selection:bg-emerald-500/30">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-[#111111] border-r border-white/5 p-6 flex flex-col gap-8 z-50">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Zap className="w-6 h-6 text-black fill-current" />
          </div>
          <span className="font-bold text-xl tracking-tight">FacelessAI</span>
        </div>

        <nav className="flex flex-col gap-2">
          <NavItem 
            icon={<TrendingUp className="w-5 h-5" />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <NavItem 
            icon={<Plus className="w-5 h-5" />} 
            label="Create New" 
            active={activeTab === 'generator'} 
            onClick={() => setActiveTab('generator')} 
          />
          <NavItem 
            icon={<Settings className="w-5 h-5" />} 
            label="Settings" 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')} 
          />
        </nav>

        <div className="mt-auto p-4 bg-white/5 rounded-2xl border border-white/5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-xs font-medium text-white/50 uppercase tracking-wider">System Status</span>
          </div>
          <p className="text-sm font-medium">Engine Ready</p>
          <p className="text-[10px] text-white/30 mt-1">v1.2.0-stable</p>
        </div>
      </div>

      {/* Main Content */}
      <main className="pl-64 p-8 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <header className="flex justify-between items-end">
                <div>
                  <h1 className="text-4xl font-bold tracking-tight mb-2 italic serif">Recent Generations</h1>
                  <p className="text-white/50">Manage and track your automated video projects.</p>
                </div>
                <button 
                  onClick={() => setActiveTab('generator')}
                  className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-6 py-3 rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  <Plus className="w-5 h-5" />
                  New Project
                </button>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.length === 0 ? (
                  <div className="col-span-full py-20 text-center border-2 border-dashed border-white/5 rounded-3xl">
                    <History className="w-12 h-12 text-white/10 mx-auto mb-4" />
                    <p className="text-white/30">No projects generated yet.</p>
                  </div>
                ) : (
                  projects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'generator' && (
            <motion.div 
              key="generator"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto space-y-8"
            >
              <div className="text-center">
                <h1 className="text-4xl font-bold tracking-tight mb-4 italic serif">Video Engine</h1>
                <p className="text-white/50">Configure your parameters and let the AI build your next viral hit.</p>
              </div>

              <div className="bg-[#111111] border border-white/5 rounded-3xl p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/40">Topic Selection</label>
                  <input 
                    type="text" 
                    placeholder="Leave blank for AI trending topic..."
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500/50 transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/40">Voice Persona</label>
                  <select 
                    value={selectedVoice}
                    onChange={(e) => setSelectedVoice(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none"
                  >
                    <option value="Kore">Kore (Professional)</option>
                    <option value="Zephyr">Zephyr (Energetic)</option>
                    <option value="Puck">Puck (Friendly)</option>
                    <option value="Fenrir">Fenrir (Deep/Serious)</option>
                    <option value="Charon">Charon (Calm)</option>
                  </select>
                </div>

                <button 
                  onClick={generateVideo}
                  disabled={isGenerating}
                  className="w-full bg-emerald-500 disabled:bg-white/10 disabled:text-white/30 hover:bg-emerald-400 text-black font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-3 text-lg shadow-lg shadow-emerald-500/20"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      {currentStep || 'Processing...'}
                    </>
                  ) : (
                    <>
                      <Zap className="w-6 h-6 fill-current" />
                      Ignite Generation
                    </>
                  )}
                </button>
              </div>

              {isGenerating && (
                <div className="flex flex-col items-center gap-4 py-8">
                  <div className="w-full max-w-xs h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-emerald-500"
                      animate={{ x: ["-100%", "100%"] }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    />
                  </div>
                  <p className="text-sm text-emerald-500/70 font-mono animate-pulse">SYSTEM_STATUS: {currentStep.toUpperCase()}</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div 
              key="settings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto space-y-8"
            >
              <div className="text-center">
                <h1 className="text-4xl font-bold tracking-tight mb-4 italic serif">System Settings</h1>
                <p className="text-white/50">Configure API integrations and automated workflows.</p>
              </div>

              <div className="bg-[#111111] border border-white/5 rounded-3xl p-8 space-y-8">
                <section className="space-y-4">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Share2 className="w-5 h-5 text-emerald-500" />
                    Instagram Integration
                  </h3>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between">
                    <div>
                      <p className="font-medium">Instagram Graph API</p>
                      <p className="text-xs text-white/40 mt-1">Status: Not Connected</p>
                    </div>
                    <button className="bg-white text-black text-sm font-bold px-4 py-2 rounded-lg hover:bg-white/90 transition-colors">
                      Connect Account
                    </button>
                  </div>
                </section>

                <section className="space-y-4">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Zap className="w-5 h-5 text-emerald-500" />
                    Automation Loop
                  </h3>
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div>
                      <p className="font-medium">Scheduled Posting</p>
                      <p className="text-xs text-white/40 mt-1">Generate and post every 24 hours.</p>
                    </div>
                    <div className="w-12 h-6 bg-white/10 rounded-full relative cursor-pointer">
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white/20 rounded-full" />
                    </div>
                  </div>
                </section>

                <div className="pt-4 border-t border-white/5">
                  <p className="text-[10px] text-white/20 leading-relaxed">
                    Note: Automated posting requires a valid Instagram Business account and a long-lived access token. 
                    The Python script in the repository can be used for headless Cron execution.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// --- Subcomponents ---

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${
        active ? 'bg-emerald-500/10 text-emerald-500' : 'text-white/50 hover:bg-white/5 hover:text-white'
      }`}
    >
      <div className={`transition-transform group-hover:scale-110 ${active ? 'text-emerald-500' : 'text-white/30'}`}>
        {icon}
      </div>
      <span className="font-medium">{label}</span>
    </button>
  );
}

function ProjectCard({ project }: { project: VideoProject }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-[#111111] border border-white/5 rounded-3xl overflow-hidden flex flex-col group"
    >
      <div className="aspect-[9/16] relative bg-white/5 overflow-hidden">
        {project.imageUrl ? (
          <img 
            src={project.imageUrl} 
            alt={project.topic} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            {project.status === 'generating' ? (
              <Loader2 className="w-8 h-8 animate-spin text-emerald-500/50" />
            ) : (
              <Video className="w-8 h-8 text-white/10" />
            )}
          </div>
        )}
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        
        <div className="absolute bottom-4 left-4 right-4">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              project.status === 'ready' ? 'bg-emerald-500 text-black' : 
              project.status === 'generating' ? 'bg-amber-500 text-black' : 'bg-red-500 text-white'
            }`}>
              {project.status}
            </span>
            <span className="text-[10px] text-white/40 font-mono">
              {new Date(project.createdAt).toLocaleDateString()}
            </span>
          </div>
          <h3 className="font-bold text-lg leading-tight line-clamp-2">{project.topic}</h3>
        </div>

        {project.status === 'ready' && (
          <button 
            onClick={togglePlay}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center text-black shadow-2xl opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
          >
            {isPlaying ? <div className="w-4 h-4 bg-black rounded-sm" /> : <Play className="w-6 h-6 fill-current ml-1" />}
          </button>
        )}
      </div>

      <div className="p-5 space-y-4 flex-1 flex flex-col">
        <div className="flex-1">
          <p className="text-xs text-white/40 font-bold uppercase tracking-widest mb-2">Script Preview</p>
          <p className="text-sm text-white/70 line-clamp-3 italic leading-relaxed">
            "{project.script || 'Generating content...'}"
          </p>
        </div>

        <div className="flex items-center gap-2 pt-4 border-t border-white/5">
          <button className="flex-1 bg-white/5 hover:bg-white/10 py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-2">
            <Download className="w-3.5 h-3.5" />
            Assets
          </button>
          <button className="flex-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-2">
            <Share2 className="w-3.5 h-3.5" />
            Post
          </button>
        </div>
      </div>

      {project.audioUrl && (
        <audio 
          ref={audioRef} 
          src={project.audioUrl} 
          onEnded={() => setIsPlaying(false)}
          className="hidden" 
        />
      )}
    </motion.div>
  );
}
