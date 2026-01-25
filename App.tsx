
import React, { useState, useEffect, useRef } from 'react';
import { 
  Music, 
  Guitar as GuitarIcon, 
  Speaker, 
  Zap, 
  ChevronRight, 
  Loader2,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Link as LinkIcon,
  Cable,
  Save,
  Library,
  X,
  LogIn,
  LogOut,
  Mail,
  Lock,
  UserCircle,
  Edit2,
  Camera,
  ArrowLeft,
  ShieldAlert,
  History as HistoryIcon,
  ChevronDown,
  Star,
  MessageSquare,
  Globe,
  HelpCircle,
  Shield,
  FileText,
  Mail as MailIcon,
  Check,
  Search,
  User as UserIcon,
  Settings,
  Languages,
  Compass,
  Play,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleGenAI } from "@google/genai";
import { GearProfile, SongTarget, ToneAnalysis, PedalType, Language, Preset, User as UserType, HistoryItem } from './types';
import { GUITAR_TYPES, PICKUP_TYPES, SONG_SECTIONS, UI_STRINGS, PEDAL_ORDER, OUTPUT_CATEGORIES, GEAR_TEMPLATES } from './constants';
import { getToneAnalysis } from './services/gemini';
import Knob from './components/Knob';
import PedalNode from './components/PedalNode';

interface SelectionPedalProps {
  type: PedalType;
  isSelected: boolean;
  onToggle: () => void;
}

const SelectionPedal: React.FC<SelectionPedalProps> = ({ type, isSelected, onToggle }) => {
  const getPedalVisual = () => {
    if (type === 'Wah') {
      return (
        <div className="w-12 h-24 bg-zinc-800 rounded-md border-2 border-zinc-700 relative flex items-center justify-center overflow-hidden">
          <div className="w-8 h-20 bg-zinc-900 rounded-sm border border-zinc-800" />
          <div className="absolute top-1 text-[6px] font-black text-zinc-600 rotate-90 tracking-widest">WAH</div>
        </div>
      );
    }
    if (type === 'EQ') {
      return (
        <div className="w-16 h-20 bg-zinc-800 rounded-lg border-2 border-zinc-700 p-2 flex flex-col gap-1">
          {[1, 2, 3, 4].map(i => <div key={i} className="w-full h-1 bg-zinc-950 rounded-full" />)}
          <div className="mt-auto flex justify-center"><div className="w-2 h-2 rounded-full bg-zinc-900" /></div>
        </div>
      );
    }
    const colors: Record<string, string> = {
      Overdrive: 'bg-amber-600',
      Distortion: 'bg-red-700',
      Fuzz: 'bg-purple-800',
      Delay: 'bg-blue-600',
      Reverb: 'bg-emerald-600',
      Chorus: 'bg-indigo-600',
      Compressor: 'bg-zinc-400',
      'Noise Gate': 'bg-zinc-900',
      Phaser: 'bg-orange-600',
      Flanger: 'bg-teal-600',
      Tremolo: 'bg-rose-900'
    };
    return (
      <div className={`w-14 h-20 ${colors[type] || 'bg-zinc-800'} rounded-xl border-2 border-white/10 relative flex flex-col items-center p-2 pt-4 shadow-xl`}>
        <div className="grid grid-cols-2 gap-1 w-full">
          <div className="w-3 h-3 rounded-full bg-black/40" />
          <div className="w-3 h-3 rounded-full bg-black/40" />
        </div>
        <div className="mt-auto w-5 h-5 rounded-full bg-zinc-300 border-2 border-zinc-400 shadow-md" />
      </div>
    );
  };

  return (
    <button 
      onClick={onToggle}
      className={`relative group flex flex-col items-center gap-3 p-4 rounded-3xl transition-all border-2 ${
        isSelected ? 'bg-zinc-900 border-red-600 shadow-[0_0_20px_rgba(255,0,0,0.2)]' : 'bg-black/20 border-white/5 hover:border-white/10'
      }`}
    >
      <div className={`transition-all duration-300 ${isSelected ? 'scale-110 opacity-100' : 'scale-90 opacity-40 grayscale'}`}>
        {getPedalVisual()}
      </div>
      <span className={`text-[9px] font-black tracking-widest uppercase transition-colors ${isSelected ? 'text-white' : 'text-zinc-600'}`}>
        {type}
      </span>
      {isSelected && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-600 rounded-full flex items-center justify-center border-2 border-black">
          <Check className="w-3 h-3 text-white" />
        </div>
      )}
    </button>
  );
};

interface SidebarSectionProps {
  title: string;
  icon: any;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const SidebarSection: React.FC<SidebarSectionProps> = ({ title, icon: Icon, isOpen, onToggle, children }) => (
  <div className="space-y-3">
    <button 
      onClick={onToggle}
      className="w-full flex items-center justify-between p-4 bg-zinc-900 border border-white/5 rounded-2xl hover:border-red-500/30 transition-all group"
    >
      <div className="flex items-center gap-3">
        <div className="p-2 bg-black rounded-lg group-hover:bg-red-600/10 transition-colors">
          <Icon className="w-4 h-4 text-zinc-400 group-hover:text-red-500" />
        </div>
        <span className="text-[10px] font-black tracking-[0.2em] uppercase text-zinc-300">{title}</span>
      </div>
      <ChevronDown className={`w-4 h-4 text-zinc-600 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
    </button>
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden space-y-2 px-1"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

const POPULAR_SONGS = [
  { artist: "Metallica", song: "Fade to Black", section: "Solo", image: "https://images.unsplash.com/photo-1511735111819-9a3f7709049c?q=80&w=400&auto=format&fit=crop" },
  { artist: "Pink Floyd", song: "Comfortably Numb", section: "Solo", image: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?q=80&w=400&auto=format&fit=crop" },
  { artist: "Guns N' Roses", song: "Sweet Child O' Mine", section: "Intro", image: "https://images.unsplash.com/photo-1525201548942-d8732f6617a0?q=80&w=400&auto=format&fit=crop" },
  { artist: "AC/DC", song: "Back In Black", section: "Ritim", image: "https://images.unsplash.com/photo-1549410141-94944d1bc94f?q=80&w=400&auto=format&fit=crop" },
  { artist: "Nirvana", song: "Come As You Are", section: "Ritim", image: "https://images.unsplash.com/photo-1514525253361-b83fcd062036?q=80&w=400&auto=format&fit=crop" },
  { artist: "Duman", song: "Bir Derdim Var", section: "Solo", image: "https://images.unsplash.com/photo-1550976037-48a7981c8277?q=80&w=400&auto=format&fit=crop" }
];

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('TR');
  const [view, setView] = useState<'landing' | 'studio' | 'profile_edit' | 'explore'>('landing');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isFetchingMetadata, setIsFetchingMetadata] = useState(false);
  const [processedSteps, setProcessedSteps] = useState<number>(0);
  const [isFinalPrep, setIsFinalPrep] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchFeedback, setFetchFeedback] = useState<string | null>(null);
  const [result, setResult] = useState<ToneAnalysis | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [openSidebarSection, setOpenSidebarSection] = useState<string | null>(null);
  const [presets, setPresets] = useState<Preset[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isAuthRequiredError, setIsAuthRequiredError] = useState(false);
  const [loadingText, setLoadingText] = useState("");

  const [activeUsers, setActiveUsers] = useState(1243);
  const [reviews, setReviews] = useState([
    { id: 1, name: "Ali R.", comment: "Gerçekten inanılmaz, Slash tonunu Fender amfimle yakaladım.", rating: 5, date: "25 Ocak" },
    { id: 2, name: "James T.", comment: "Smart analysis is scary good. Matched Fade to Black perfectly.", rating: 5, date: "24 Jan" },
    { id: 3, name: "Merve K.", comment: "Artık setup kurmakla saatlerce uğraşmıyorum.", rating: 4, date: "23 Ocak" }
  ]);
  const [newReview, setNewReview] = useState({ name: '', comment: '', rating: 5 });

  const featuresRef = useRef<HTMLDivElement>(null);
  const plansRef = useRef<HTMLDivElement>(null);
  const reviewsRef = useRef<HTMLDivElement>(null);

  const [editName, setEditName] = useState('');
  const [editPhoto, setEditPhoto] = useState('');

  const t = UI_STRINGS[lang];

  const ANALYSIS_STAGES = [
    { text: lang === 'TR' ? "Şarkı analiz ediliyor..." : "Analyzing track...", delay: 2000 },
    { text: lang === 'TR' ? "Ekipmanlar kontrol ediliyor..." : "Checking equipment...", delay: 3500 },
    { text: lang === 'TR' ? "En iyi ton yazılıyor..." : "Writing best tone...", delay: 2500 },
  ];

  const [gear, setGear] = useState<GearProfile>({
    guitar: 'Stratocaster',
    pickups: 'Single Coil',
    amp: 'Marshall JCM800', 
    output: 'Ses Kartı (Plugin)',
    pedals: [],
  });

  const [target, setTarget] = useState<SongTarget>({
    link: '',
    artist: '',
    songName: '',
    section: 'Tamamı',
  });

  useEffect(() => {
    const savedPresets = localStorage.getItem('tonemaster_presets');
    if (savedPresets) setPresets(JSON.parse(savedPresets));

    const savedHistory = localStorage.getItem('tonemaster_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    const savedUser = localStorage.getItem('tonemaster_user');
    if (savedUser) {
      const user = JSON.parse(savedUser) as UserType;
      setCurrentUser(user);
      setEditName(user.name);
      setEditPhoto(user.photoURL || '');
      if (user.savedGear) {
        setGear(user.savedGear);
      }
    }

    const interval = setInterval(() => {
      setActiveUsers(prev => prev + (Math.random() > 0.5 ? 1 : -1));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (currentUser && isAuthRequiredError && step === 4) {
      setIsAuthRequiredError(false);
      handleAnalyze();
    }
  }, [currentUser]);

  const handlePedalToggle = (pedal: PedalType) => {
    setGear(prev => {
      const isSelected = prev.pedals.includes(pedal);
      if (isSelected) {
        return { ...prev, pedals: prev.pedals.filter(p => p !== pedal) };
      } else {
        return { ...prev, pedals: [...prev.pedals, pedal] };
      }
    });
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const mockUser: UserType = {
      id: 'user-' + Date.now(),
      name: 'Gitarist',
      email: 'user@tonemaster.ai',
      photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`,
      plan: 'FREELOADER'
    };
    setCurrentUser(mockUser);
    setEditName(mockUser.name);
    setEditPhoto(mockUser.photoURL || '');
    localStorage.setItem('tonemaster_user', JSON.stringify(mockUser));
    setShowAuthModal(false);
    if (!isAuthRequiredError) {
      setView('studio');
    }
  };

  const handleGoogleLogin = () => {
    const mockUser: UserType = {
      id: 'google-' + Date.now(),
      name: 'Google Rockstar',
      email: 'google@tonemaster.ai',
      photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=Google`,
      plan: 'FREELOADER'
    };
    setCurrentUser(mockUser);
    setEditName(mockUser.name);
    setEditPhoto(mockUser.photoURL || '');
    localStorage.setItem('tonemaster_user', JSON.stringify(mockUser));
    setShowAuthModal(false);
    if (!isAuthRequiredError) {
      setView('studio');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('tonemaster_user');
    setIsSidebarOpen(false);
    setView('landing');
    setStep(1);
    setGear({
      guitar: 'Stratocaster',
      pickups: PICKUP_TYPES[lang][0],
      amp: 'Marshall JCM800', 
      output: OUTPUT_CATEGORIES[lang][0].key,
      pedals: [],
    });
  };

  const handleFetchMetadata = async () => {
    const link = target.link.trim();
    if (!link) return;
    setIsFetchingMetadata(true);
    setFetchFeedback(null);
    setError(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      // Improved prompt for higher accuracy including user-provided examples
      const prompt = `You are a music metadata expert. Identify the Artist and Song name from this URL/Link: "${link}". 
      
      RULES:
      1. Parse YouTube video IDs and Spotify track IDs correctly.
      2. If you see specific known patterns, use them.
      
      EXAMPLES:
      - Link: "https://www.youtube.com/watch?v=7RW8n4iXZbA" -> Artist: "Mor ve Ötesi", Song: "Bir Derdim Var"
      - Link: "https://open.spotify.com/track/6LEt10qlAyxFjFmkuO2X2m?si=..." -> Artist: "Redd", Song: "Beni Sevdi Bende Çok"
      - Link: "https://www.youtube.com/watch?v=Rk_i3gVW4dI" -> Artist: "Şebnem Ferah", Song: "Can Kırıkları"
      - Link: "https://open.spotify.com/track/4cOdzh0s2UDv91grL0B7p4" -> Artist: "Pink Floyd", Song: "Comfortably Numb"
      
      Return JSON ONLY: {"artist": "...", "song": "..."}. If totally unknown, return empty strings for values.`;
      
      const resp = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      const data = JSON.parse(resp.text || '{}');
      if (data.artist && data.song) {
        setTarget(prev => ({ ...prev, artist: data.artist, songName: data.song }));
      } else {
        setFetchFeedback(t.noMatch);
      }
    } catch (e) {
      setFetchFeedback(t.noMatch);
    }
    setIsFetchingMetadata(false);
  };

  const handleAnalyze = async (manualTarget?: SongTarget) => {
    setError(null);
    setIsAuthRequiredError(false);
    const activeTarget = manualTarget || target;
    if (!activeTarget.artist || !activeTarget.songName) {
      setError(lang === 'TR' ? "Lütfen sanatçı ve şarkı belirtin." : "Please specify artist and song.");
      return;
    }
    setStep(4);
    setIsProcessing(true);
    setProcessedSteps(0);
    setIsFinalPrep(false);
    
    if (!currentUser) {
        setTimeout(() => {
            setIsProcessing(false);
            setIsAuthRequiredError(true);
            setError(lang === 'TR' ? "Tone analizi için lütfen kayıt olun veya giriş yapın." : "Please register or login for tone analysis.");
        }, 1500);
        return;
    }
    try {
      const analysisPromise = getToneAnalysis(gear, activeTarget, lang);
      
      for (let i = 0; i < ANALYSIS_STAGES.length; i++) {
        setProcessedSteps(i);
        await new Promise(r => setTimeout(r, ANALYSIS_STAGES[i].delay));
      }
      
      setProcessedSteps(ANALYSIS_STAGES.length);
      setIsFinalPrep(true);
      
      const analysis = await analysisPromise;
      setResult(analysis);
      const newItem = { id: Math.random().toString(36).substr(2, 9), name: `${activeTarget.artist} - ${activeTarget.songName}`, gear: { ...gear }, target: { ...activeTarget }, analysis, createdAt: Date.now() };
      setHistory(prev => [newItem, ...prev].slice(0, 10));
      setIsProcessing(false);
    } catch (err: any) {
      setError(lang === 'TR' ? "Bağlantı hatası." : "Connection error.");
      setIsProcessing(false);
    }
  };

  const handleExploreSong = (s: any) => {
    const newTarget = { link: '', artist: s.artist, songName: s.song, section: s.section as any };
    setTarget(newTarget);
    setView('studio');
    handleAnalyze(newTarget);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.comment) return;
    const rev = { id: Date.now(), name: newReview.name || "Anonim", comment: newReview.comment, rating: newReview.rating, date: lang === 'TR' ? "Az önce" : "Just now" };
    setReviews([rev, ...reviews]);
    setNewReview({ name: '', comment: '', rating: 5 });
  };

  const loadPreset = (p: Preset | HistoryItem) => {
    setGear(p.gear); setTarget(p.target); setResult(p.analysis); setStep(4); setIsSidebarOpen(false); setView('studio');
  };

  const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePlanUpgradeClick = () => {
    if (view !== 'landing') setView('landing');
    setTimeout(() => scrollToSection(plansRef), 100);
  };

  const renderAuthModal = () => {
    if (!showAuthModal) return null;
    return (
      <div className="fixed inset-0 z-[300] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }} 
          onClick={() => { setShowAuthModal(false); setIsAuthRequiredError(false); }}
          className="absolute inset-0 bg-black/90 backdrop-blur-md" 
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }} 
          animate={{ opacity: 1, scale: 1, y: 0 }} 
          className="relative w-full max-w-md bg-zinc-950 border border-white/10 rounded-[2.5rem] p-10 shadow-2xl space-y-8"
        >
          <button 
            onClick={() => { setShowAuthModal(false); setIsAuthRequiredError(false); }}
            className="absolute top-6 right-6 p-2 text-zinc-500 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          
          <div className="text-center space-y-2">
            <div className="p-4 bg-red-600 rounded-2xl inline-block mb-2">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-rock font-black text-white italic tracking-widest uppercase">
              {isAuthRequiredError ? (lang === 'TR' ? 'SİSTEME KATIL' : 'JOIN THE RIG') : (lang === 'TR' ? 'GİRİŞ YAP' : 'LOGIN')}
            </h2>
            <p className="text-xs font-bold text-zinc-600 uppercase tracking-widest">
              {isAuthRequiredError ? (lang === 'TR' ? 'Ton analizi için oturum açmalısın.' : 'Sign in to generate tone profiles.') : t.tagline}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">{t.emailPlaceholder}</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-700" />
                <input required type="email" placeholder="gitarist@tonemaster.ai" className="w-full bg-black/40 border border-white/10 rounded-xl p-4 pl-12 text-sm font-bold focus:border-red-500 outline-none transition-all" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">{t.passwordPlaceholder}</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-700" />
                <input required type="password" placeholder="••••••••" className="w-full bg-black/40 border border-white/10 rounded-xl p-4 pl-12 text-sm font-bold focus:border-red-500 outline-none transition-all" />
              </div>
            </div>
            <button type="submit" className="btn-rockstar w-full py-4 rounded-xl font-rock text-xl font-black tracking-widest uppercase">
              {lang === 'TR' ? 'GİRİŞ YAP' : 'LOGIN'}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
            <div className="relative flex justify-center text-[8px] font-black uppercase tracking-[0.3em]"><span className="bg-zinc-950 px-4 text-zinc-700">VEYA</span></div>
          </div>

          <button onClick={handleGoogleLogin} className="w-full py-4 bg-white text-black rounded-xl font-bold text-sm flex items-center justify-center gap-3 hover:bg-zinc-200 transition-all">
            <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
            {t.googleLogin}
          </button>

          <p className="text-center text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
            {lang === 'TR' ? 'Hesabın yok mu?' : "Don't have an account?"} <button className="text-red-500 hover:underline">{t.signup}</button>
          </p>
        </motion.div>
      </div>
    );
  };

  const PlanBadge = ({ user }: { user: UserType }) => {
    const plan = user.plan || 'FREELOADER';
    let label = "";
    if (plan === 'FREELOADER') label = `${plan} - ROCKSTAR'A GEÇ`;
    else if (plan === 'ROCKSTAR') label = `${plan} - LEGEND'A GEÇ`;
    else label = `${plan} - PREMIUM ÜYELİK`;

    return (
      <button onClick={handlePlanUpgradeClick} className="block group">
        <motion.div 
          animate={{ 
            boxShadow: [
              "0 0 10px rgba(255,0,0,0.4)", 
              "0 0 35px rgba(255,0,0,0.9)", 
              "0 0 10px rgba(255,0,0,0.4)"
            ]
          }}
          transition={{ 
            duration: 4, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="bg-red-600 px-4 py-2 rounded-xl border border-red-400 flex flex-col items-center justify-center cursor-pointer hover:brightness-110 transition-all"
        >
          <span className="text-[10px] font-black text-white uppercase tracking-[0.1em]">{label}</span>
        </motion.div>
      </button>
    );
  };

  const Footer = () => (
    <footer className="py-24 px-6 bg-black border-t border-white/5 w-full relative z-10">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 text-zinc-300">
        <div className="space-y-6"><div className="flex items-center gap-3"><div className="p-2 bg-red-600 rounded-xl"><GuitarIcon className="w-4 h-4 text-white" /></div><span className="text-lg font-rock font-black text-white italic tracking-widest">{t.brand}</span></div><p className="text-xs text-zinc-600 font-bold uppercase tracking-widest">{t.tagline}</p></div>
        <div className="space-y-6"><h5 className="text-[10px] font-black text-white uppercase tracking-[0.3em]">{t.support}</h5><ul className="space-y-4"><li><button className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest hover:text-red-500 flex items-center gap-2"><HelpCircle className="w-4 h-4" /> FAQ</button></li><li><button className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest hover:text-red-500 flex items-center gap-2"><MailIcon className="w-4 h-4" /> {t.contact}</button></li></ul></div>
        <div className="space-y-6"><h5 className="text-[10px] font-black text-white uppercase tracking-[0.3em]">LEGAL</h5><ul className="space-y-4"><li><button className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest hover:text-red-500 flex items-center gap-2"><Shield className="w-4 h-4" /> {t.privacy}</button></li><li><button className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest hover:text-red-500 flex items-center gap-2"><FileText className="w-4 h-4" /> {t.terms}</button></li></ul></div>
        <div className="space-y-6"><h5 className="text-[10px] font-black text-white uppercase tracking-[0.3em]">CONNECT</h5><div className="flex flex-col gap-4">
          <div className="flex gap-2">
            <button onClick={() => setLang('TR')} className={`p-2 rounded-lg text-[10px] font-black tracking-widest ${lang === 'TR' ? 'bg-red-600 text-white' : 'bg-zinc-900 text-zinc-600'}`}>TR</button>
            <button onClick={() => setLang('EN')} className={`p-2 rounded-lg text-[10px] font-black tracking-widest ${lang === 'EN' ? 'bg-red-600 text-white' : 'bg-zinc-900 text-zinc-600'}`}>EN</button>
          </div>
          <div className="flex gap-4">
            <button className="p-3 bg-zinc-950 border border-white/5 rounded-xl hover:border-red-500 transition-all"><Globe className="w-4 h-4" /></button>
          </div>
        </div></div>
      </div>
    </footer>
  );

  const Header = () => (
    <header className={`${view === 'landing' ? 'fixed' : 'relative'} top-0 left-0 right-0 z-[150] bg-black/60 backdrop-blur-xl border-b border-white/5 px-6 py-4 mb-12`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('landing')}><div className="p-2 bg-red-600 rounded-xl"><GuitarIcon className="w-5 h-5 text-white" /></div><span className="text-lg font-rock font-black text-white italic tracking-widest">{t.brand}</span></div>
        <nav className="hidden md:flex items-center gap-8">
          <button onClick={() => setView('studio')} className="text-[10px] font-black tracking-widest uppercase hover:text-red-500 transition-colors">{t.app}</button>
          <button onClick={() => setView('explore')} className="text-[10px] font-black tracking-widest uppercase hover:text-red-500 transition-colors">{t.explore}</button>
          <button onClick={() => { if(view !== 'landing') setView('landing'); setTimeout(() => scrollToSection(plansRef), 100); }} className="text-[10px] font-black tracking-widest uppercase hover:text-red-500 transition-colors">{t.plans}</button>
        </nav>
        <div className="flex items-center gap-6">
          {currentUser ? (
             <div className="flex items-center gap-6">
               <PlanBadge user={currentUser} />
               <button onClick={() => setIsSidebarOpen(true)} className="p-1 rounded-full border-2 border-transparent hover:border-red-500/50 transition-all group overflow-hidden bg-zinc-900">{currentUser.photoURL ? <img src={currentUser.photoURL} className="w-10 h-10 rounded-full object-cover" alt="Profile" /> : <div className="w-10 h-10 flex items-center justify-center"><UserIcon className="w-5 h-5 group-hover:text-red-500" /></div>}</button>
             </div>
          ) : (
            <button onClick={() => setShowAuthModal(true)} className="px-5 py-2 bg-white text-black text-[10px] font-black tracking-widest uppercase rounded-lg hover:bg-zinc-200 transition-all shadow-lg">{t.login}</button>
          )}
        </div>
      </div>
    </header>
  );

  const Sidebar = () => (
    <AnimatePresence>
      {isSidebarOpen && (
        <div className="fixed inset-0 z-[200]">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsSidebarOpen(false)} className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="absolute right-0 top-0 bottom-0 w-80 bg-zinc-950 border-l border-white/5 p-8 flex flex-col gap-6 shadow-2xl overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between"><h2 className="text-xl font-rock font-black tracking-widest text-white italic">{lang === 'TR' ? 'STÜDYO RAFI' : 'STUDIO SHELF'}</h2><button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-white/5 rounded-lg transition-colors"><X className="w-6 h-6" /></button></div>
            {currentUser && (
              <div className="p-6 bg-zinc-900/50 border border-white/5 rounded-3xl space-y-4 relative overflow-hidden flex flex-col">
                <div className="absolute top-0 left-0 w-full h-1 bg-red-600" />
                <div className="flex items-center gap-4">
                  <img src={currentUser.photoURL || 'https://api.dicebear.com/7.x/avataaars/svg?seed=User'} className="w-12 h-12 rounded-full border border-red-500/30 object-cover" alt="Avatar" />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-rock font-black text-white italic truncate">{currentUser.name}</h3>
                    <p className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest truncate">{currentUser.email}</p>
                  </div>
                  <button onClick={() => { setView('profile_edit'); setIsSidebarOpen(false); }} className="p-2 bg-black rounded-lg hover:text-red-500 transition-colors"><Settings className="w-4 h-4" /></button>
                </div>
                <div className="pt-2 border-t border-white/5">
                  <div className="flex items-center justify-between">
                     <PlanBadge user={currentUser} />
                  </div>
                </div>
              </div>
            )}
            <div className="flex-1 space-y-4">
              <SidebarSection title={lang === 'TR' ? 'EKİPMANIM' : 'MY GEAR'} icon={Speaker} isOpen={openSidebarSection === 'gear'} onToggle={() => setOpenSidebarSection(openSidebarSection === 'gear' ? null : 'gear')}><div className="p-5 bg-black/40 border border-white/5 rounded-2xl space-y-3"><div className="flex items-center gap-3"><div className="p-2 bg-zinc-900 rounded-lg"><GuitarIcon className="w-4 h-4 text-red-500" /></div><div className="flex-1 min-w-0"><p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">{lang === 'TR' ? 'GÜNCEL GİTAR' : 'CURRENT GUITAR'}</p><p className="text-xs font-bold text-white truncate">{gear.guitar}</p></div></div><button onClick={() => { setStep(1); setIsSidebarOpen(false); setView('studio'); }} className="w-full py-2 bg-zinc-800 rounded-lg text-[9px] font-black tracking-widest uppercase hover:bg-red-600 transition-all">SİSTEMİ GÜNCELLE</button></div></SidebarSection>
              <SidebarSection title={t.myPresets} icon={Library} isOpen={openSidebarSection === 'presets'} onToggle={() => setOpenSidebarSection(openSidebarSection === 'presets' ? null : 'presets')}>{presets.length === 0 ? <p className="text-[9px] opacity-30 text-center py-4">{t.emptyPresets}</p> : presets.map(p => (<div key={p.id} className="p-4 bg-black/40 border border-white/5 rounded-2xl hover:border-red-500/30 cursor-pointer transition-all" onClick={() => loadPreset(p)}><p className="text-[10px] font-black text-red-500 uppercase tracking-widest">{p.target.artist}</p><p className="text-xs font-rock text-white italic truncate">{p.target.songName}</p></div>))}</SidebarSection>
              <SidebarSection title={lang === 'TR' ? 'GEÇMİŞ' : 'HISTORY'} icon={HistoryIcon} isOpen={openSidebarSection === 'history'} onToggle={() => setOpenSidebarSection(openSidebarSection === 'history' ? null : 'history')}>{history.length === 0 ? <p className="text-[9px] opacity-30 text-center py-4">{lang === 'TR' ? 'Geçmiş boş.' : 'History empty.'}</p> : history.map(h => (<div key={h.id} className="p-3 bg-black/40 border border-white/5 rounded-xl hover:border-red-500/30 cursor-pointer transition-all flex items-center gap-3" onClick={() => loadPreset(h)}><HistoryIcon className="w-3 h-3 text-zinc-600" /><div className="flex-1 min-w-0"><p className="text-[9px] font-black text-red-500 uppercase tracking-widest truncate">{h.target.artist}</p><p className="text-[10px] font-rock text-white italic truncate">{h.target.songName}</p></div></div>))}</SidebarSection>
            </div>
            <button onClick={handleLogout} className="w-full py-4 border-t border-white/5 text-[10px] font-black text-zinc-600 hover:text-red-500 transition-colors uppercase tracking-widest flex items-center justify-center gap-2"><LogOut className="w-4 h-4" /> {t.logout}</button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (view === 'explore') {
    return (
      <div className="min-h-screen bg-[#050505] text-zinc-300 font-sans flex flex-col relative">
        <Header />
        <Sidebar />
        <div className="max-w-7xl mx-auto space-y-12 p-6 md:p-12 flex-grow relative z-10">
           <header className="flex items-center gap-6">
             <button onClick={() => setView('landing')} className="p-3 bg-zinc-900 border border-white/5 rounded-xl hover:border-red-500 transition-all group">
               <ArrowLeft className="w-6 h-6 group-hover:text-red-500" />
             </button>
             <h1 className="text-4xl md:text-6xl font-rock font-black tracking-widest text-white italic leading-none">{t.explore}</h1>
           </header>
           
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             {POPULAR_SONGS.map((s, idx) => (
               <motion.div 
                 key={idx} 
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ delay: idx * 0.1 }}
                 className="metal-card rounded-[2.5rem] overflow-hidden group hover:border-red-500/50 transition-all cursor-pointer"
                 onClick={() => handleExploreSong(s)}
               >
                 <div className="relative h-64">
                   <img src={s.image} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110" alt={s.song} />
                   <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                   <div className="absolute bottom-6 left-6">
                     <div className="p-3 bg-red-600 rounded-full shadow-2xl opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0">
                       <Play className="w-6 h-6 text-white fill-current" />
                     </div>
                   </div>
                 </div>
                 <div className="p-8 space-y-1">
                   <h4 className="text-xs font-black text-red-500 tracking-[0.3em] uppercase">{s.artist}</h4>
                   <h3 className="text-2xl font-rock font-black text-white italic">{s.song}</h3>
                   <span className="inline-block px-3 py-1 bg-zinc-900 rounded-full text-[8px] font-black text-zinc-500 uppercase tracking-widest mt-4">MOD: {s.section}</span>
                 </div>
               </motion.div>
             ))}
           </div>
        </div>
        <Footer />
        {renderAuthModal()}
      </div>
    );
  }

  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-[#050505] text-zinc-300 font-sans selection:bg-red-500/30 overflow-x-hidden flex flex-col relative">
        <Header />
        <Sidebar />

        <section className="min-h-screen flex flex-col items-center justify-center p-6 text-center relative pt-24 overflow-hidden z-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,0,0,0.05)_0%,transparent_70%)] pointer-events-none" />
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }} className="z-10 space-y-8 max-w-2xl w-full">
            <div className="p-8 bg-red-600 rounded-[2.5rem] shadow-[0_0_80px_rgba(255,0,0,0.4)] inline-block mb-4"><GuitarIcon className="w-20 h-20 text-white" /></div>
            <h1 className="text-6xl md:text-9xl font-rock font-black tracking-tighter text-white italic leading-none">{t.brand}</h1>
            <p className="text-sm md:text-xl font-bold text-zinc-600 tracking-[0.4em] uppercase">{t.tagline}</p>
            
            <div className={`grid ${currentUser ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-4 pt-10 px-4 md:px-0 max-w-xl mx-auto`}>
              <button onClick={() => setView('studio')} className="btn-rockstar py-6 rounded-2xl font-rock text-xl md:text-3xl font-bold tracking-widest uppercase shadow-2xl flex items-center justify-center gap-4"><Zap className="w-6 h-6 md:w-8 md:h-8 fill-current" />{lang === 'TR' ? 'TON AL' : 'GET TONE'}</button>
              {!currentUser && (
                <button onClick={() => setShowAuthModal(true)} className="bg-zinc-900 border-2 border-white/5 hover:border-red-500/50 text-white py-6 rounded-2xl font-rock text-xl md:text-3xl font-bold tracking-widest uppercase transition-all shadow-xl flex items-center justify-center gap-4"><UserIcon className="w-6 h-6 md:w-8 md:h-8" />{t.signup}</button>
              )}
            </div>
            
            <div className="pt-8 flex flex-col items-center gap-2"><div className="flex items-center gap-2 px-4 py-2 bg-red-600/10 border border-red-600/20 rounded-full animate-pulse"><div className="w-2 h-2 rounded-full bg-red-600 shadow-[0_0_8px_#FF0000]" /><span className="text-[10px] font-black tracking-widest text-red-500 uppercase">{t.activeUsers} {activeUsers}</span></div></div>
          </motion.div>
        </section>

        <section ref={featuresRef} className="py-32 px-6 bg-zinc-950/50 relative z-10">
          <div className="max-w-7xl mx-auto space-y-24 text-center">
            <h2 className="text-4xl md:text-6xl font-rock font-black text-white italic tracking-widest uppercase">{t.featuresTitle}</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[{ icon: Search, title: t.f1Title, desc: t.f1Desc }, { icon: Cable, title: t.f2Title, desc: t.f2Desc }, { icon: Zap, title: t.f3Title, desc: t.f3Desc }, { icon: ShieldAlert, title: t.f4Title, desc: t.f4Desc }].map((f, i) => (
                <div key={i} className="metal-card p-10 rounded-[2.5rem] space-y-6 hover:border-red-500/40 transition-all group">
                  <div className="p-4 bg-zinc-900 rounded-2xl group-hover:bg-red-600 transition-colors inline-block"><f.icon className="w-8 h-8 text-red-500 group-hover:text-white" /></div>
                  <h3 className="text-xl font-rock font-black text-white italic tracking-widest">{f.title}</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed font-medium">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section ref={plansRef} className="py-32 px-6 relative z-10">
          <div className="max-w-5xl mx-auto space-y-16 text-center">
            <h2 className="text-4xl md:text-6xl font-rock font-black text-white italic tracking-widest uppercase">{t.plans}</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { name: "FREELOADER", price: "0", features: ["1 Tone / Day", "Basic Analysis"] },
                { name: "ROCKSTAR", price: "9.99", features: ["Unlimited Tones", "Smart Match", "Presets"], highlighted: true },
                { name: "LEGEND", price: "24.99", features: ["Everything Rockstar", "1-on-1 Help", "Beta Access"] }
              ].map((p, i) => (
                <div key={i} className={`metal-card p-10 rounded-[2.5rem] flex flex-col space-y-8 relative transition-transform hover:scale-105 ${p.highlighted ? 'border-red-500/50 shadow-[0_0_40px_rgba(255,0,0,0.15)] bg-red-600/5' : ''}`}>
                  <h3 className="text-xl font-rock font-black text-white italic tracking-widest uppercase">{p.name}</h3>
                  <span className="text-4xl font-black text-white">${p.price}</span>
                  <ul className="space-y-4 flex-grow">{p.features.map((f, j) => <li key={j} className="flex items-center gap-3 text-xs font-bold text-zinc-400 uppercase tracking-widest"><Check className="w-4 h-4 text-red-500" /> {f}</li>)}</ul>
                  <button onClick={() => setView('studio')} className={`w-full py-4 rounded-xl font-rock text-xl font-black tracking-widest uppercase transition-all ${p.highlighted ? 'btn-rockstar' : 'bg-zinc-900 border border-white/5'}`}>SELECT</button>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section ref={reviewsRef} className="py-32 px-6 bg-zinc-950/50 relative z-10">
          <div className="max-w-7xl mx-auto space-y-16">
            <h2 className="text-center text-4xl md:text-5xl font-rock font-black text-white italic tracking-widest uppercase">{t.reviews}</h2>
            <div className="grid lg:grid-cols-3 gap-12 items-start">
              <div className="lg:col-span-2 grid gap-6">
                {reviews.map(r => (
                  <div key={r.id} className="metal-card p-8 rounded-3xl flex gap-6 items-start">
                    <div className="p-3 bg-zinc-900 rounded-full"><UserCircle className="w-8 h-8 text-zinc-700" /></div>
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center justify-between"><h5 className="text-lg font-rock font-black text-white italic">{r.name}</h5><span className="text-[10px] font-black text-zinc-700 uppercase tracking-widest">{r.date}</span></div>
                      <div className="flex gap-1">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-3 h-3 ${i < r.rating ? 'text-red-500 fill-red-500' : 'text-zinc-800'}`} />)}</div>
                      <p className="text-sm text-zinc-400 font-medium leading-relaxed italic">"{r.comment}"</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="metal-card p-10 rounded-[2.5rem] space-y-8 sticky top-24">
                <h3 className="text-xl font-rock font-black text-white italic tracking-widest">{t.leaveReview}</h3>
                <form onSubmit={handleReviewSubmit} className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2"><label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">{t.nameLabel}</label><input type="text" value={newReview.name} onChange={e => setNewReview({...newReview, name: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-sm font-bold focus:border-red-500 outline-none" /></div>
                    <div className="space-y-2"><label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Puan</label><div className="flex gap-2">{[1,2,3,4,5].map(v => <button key={v} type="button" onClick={() => setNewReview({...newReview, rating: v})}><Star className={`w-6 h-6 ${v <= newReview.rating ? 'text-red-500 fill-red-500' : 'text-zinc-800'}`} /></button>)}</div></div>
                    <textarea required placeholder={t.commentLabel} value={newReview.comment} onChange={e => setNewReview({...newReview, comment: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-sm font-bold focus:border-red-500 outline-none min-h-[120px]" />
                  </div>
                  <button type="submit" className="btn-rockstar w-full py-4 rounded-xl font-rock text-xl font-black tracking-widest uppercase">{t.submitReview}</button>
                </form>
              </div>
            </div>
          </div>
        </section>

        <Footer />
        {renderAuthModal()}
      </div>
    );
  }

  if (view === 'profile_edit') {
    return (
      <div className="min-h-screen bg-[#050505] text-zinc-300 font-sans flex flex-col relative">
        <Header />
        <Sidebar />
        <div className="max-w-4xl mx-auto space-y-12 p-6 md:p-12 flex-grow relative z-10">
          <header className="flex items-center gap-6"><button onClick={() => setView('studio')} className="p-3 bg-zinc-900 border border-white/5 rounded-xl hover:border-red-500 transition-all group"><ArrowLeft className="w-6 h-6 group-hover:text-red-500" /></button><h1 className="text-4xl font-rock font-black tracking-widest text-white italic leading-none">{lang === 'TR' ? 'PROFİL VE AYARLAR' : 'PROFILE & SETTINGS'}</h1></header>
          <div className="grid md:grid-cols-3 gap-8 pb-20">
            <div className="metal-card rounded-[2.5rem] p-10 flex flex-col items-center space-y-6 h-fit"><img src={editPhoto || 'https://api.dicebear.com/7.x/avataaars/svg?seed=User'} className="w-40 h-40 rounded-full border-4 border-red-500/30 object-cover" alt="Profile" /><div className="text-center"><p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{currentUser?.email}</p><h2 className="text-2xl font-rock font-black text-white italic mt-1">{editName}</h2></div><button onClick={handleLogout} className="w-full py-3 bg-red-600/10 border border-red-600/50 text-red-500 rounded-xl text-[10px] font-black tracking-widest uppercase hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-2"><LogOut className="w-4 h-4" /> {t.logout}</button></div>
            <div className="md:col-span-2 space-y-8">
                <div className="metal-card rounded-[2.5rem] p-10 space-y-8">
                  <h3 className="text-xl font-rock font-bold tracking-widest text-red-500 uppercase">{lang === 'TR' ? 'KİŞİSEL BİLGİLER' : 'PERSONAL INFO'}</h3>
                  <div className="grid gap-6">
                    <div className="space-y-2"><label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">NICKNAME</label><input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-md font-bold outline-none focus:border-red-500" /></div>
                    <div className="space-y-2"><label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">PHOTO URL</label><input type="text" value={editPhoto} onChange={e => setEditPhoto(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-md font-bold outline-none focus:border-red-500" /></div>
                  </div>
                </div>

                <div className="metal-card rounded-[2.5rem] p-10 space-y-8">
                  <h3 className="text-xl font-rock font-bold tracking-widest text-red-500 uppercase">{t.language}</h3>
                  <div className="flex gap-4 p-2 bg-black/40 border border-white/5 rounded-2xl">
                    <button onClick={() => setLang('TR')} className={`flex-1 py-4 text-[10px] font-black tracking-widest rounded-xl transition-all ${lang === 'TR' ? 'bg-red-600 text-white' : 'text-zinc-600 hover:bg-zinc-900'}`}>TÜRKÇE</button>
                    <button onClick={() => setLang('EN')} className={`flex-1 py-4 text-[10px] font-black tracking-widest rounded-xl transition-all ${lang === 'EN' ? 'bg-red-600 text-white' : 'text-zinc-600 hover:bg-zinc-900'}`}>ENGLISH</button>
                  </div>
                </div>

                <div className="metal-card rounded-[2.5rem] p-10 space-y-8">
                  <h3 className="text-xl font-rock font-bold tracking-widest text-red-500 uppercase">{t.security}</h3>
                  <div className="grid gap-6">
                    <div className="space-y-2"><label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{t.currentPass}</label><input type="password" placeholder="••••••••" className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-md font-bold outline-none focus:border-red-500" /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2"><label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{t.newPass}</label><input type="password" placeholder="••••••••" className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-md font-bold outline-none focus:border-red-500" /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{t.confirmPass}</label><input type="password" placeholder="••••••••" className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-md font-bold outline-none focus:border-red-500" /></div>
                    </div>
                    <button className="w-full py-4 bg-zinc-900 border border-white/5 rounded-xl text-xs font-black tracking-widest uppercase hover:bg-red-600 transition-all">{t.changePass}</button>
                  </div>
                </div>

                <div className="flex justify-end pt-6"><button onClick={() => { if (currentUser) { const u = { ...currentUser, name: editName, photoURL: editPhoto }; setCurrentUser(u); localStorage.setItem('tonemaster_user', JSON.stringify(u)); setView('studio'); } }} className="btn-rockstar px-14 py-5 rounded-2xl font-rock text-2xl font-bold tracking-widest uppercase shadow-2xl flex items-center gap-4"><Save className="w-6 h-6" /> SAVE CHANGES</button></div>
            </div>
          </div>
        </div>
        <Footer />
        {renderAuthModal()}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-300 font-sans selection:bg-red-500/30 flex flex-col relative overflow-x-hidden">
      <Header />
      <Sidebar />

      <div className="flex-grow relative z-10">
        <div className="max-w-6xl mx-auto px-6 mb-24">
          <div className="flex items-center justify-center gap-4 mb-12">
            {[1, 2, 3, 4].map(s => (
              <React.Fragment key={s}>
                <button onClick={() => { if (step > s || (currentUser?.savedGear && s <= 3)) setStep(s as any); }} className={`flex items-center gap-3 px-4 py-2 rounded-xl border transition-all ${step === s ? 'bg-red-600 border-red-500 text-white shadow-lg' : step > s ? 'bg-zinc-900 border-white/5 text-zinc-400' : 'bg-zinc-950 border-white/5 text-zinc-800'}`}><span className="text-md font-rock font-bold">0{s}</span></button>
                {s < 4 && <div className="w-6 h-[1px] bg-zinc-900" />}
              </React.Fragment>
            ))}
          </div>

          <div className="min-h-[500px]">
            {step === 1 && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-6 p-8 metal-card rounded-[2rem]"><h2 className="text-xl font-rock font-bold tracking-widest text-red-500">{t.guitar}</h2><div className="space-y-4"><div><label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5 block">{t.bodyType}</label><select value={gear.guitar} onChange={e => setGear({...gear, guitar: e.target.value as any})} className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-md font-bold outline-none focus:border-red-500 transition-all">{GUITAR_TYPES.map(g => <option key={g} value={g}>{g}</option>)}</select></div><div><label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5 block">{t.pickups}</label><select value={gear.pickups} onChange={e => setGear({...gear, pickups: e.target.value as any})} className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-md font-bold outline-none focus:border-red-500 transition-all">{PICKUP_TYPES[lang].map(p => <option key={p} value={p}>{p}</option>)}</select></div></div></div>
                  <div className="space-y-6 p-8 metal-card rounded-[2rem]"><h2 className="text-xl font-rock font-bold tracking-widest text-red-500">{t.outputCategory}</h2><div className="grid grid-cols-1 gap-3">{OUTPUT_CATEGORIES[lang].map(cat => <button key={cat.key} onClick={() => setGear({...gear, output: cat.key})} className={`p-4 rounded-xl border-2 text-left transition-all ${gear.output === cat.key ? 'border-red-600 bg-red-600/10' : 'border-white/5 bg-black/40 hover:border-white/15'}`}><p className="text-md font-bold">{cat.label}</p></button>)}</div></div>
                </div>
                <div className="p-8 metal-card rounded-[2rem] space-y-6">
                  <h2 className="text-xl font-rock font-bold tracking-widest text-red-500">{t.specificGear}</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{GEAR_TEMPLATES[gear.output]?.map(g => <button key={g} onClick={() => setGear({...gear, amp: g as any})} className={`p-4 rounded-xl border-2 transition-all text-center text-sm font-bold ${gear.amp === g ? 'border-red-600 bg-red-600/10 text-white' : 'border-white/5 bg-black/40 text-zinc-500 hover:border-white/15'}`}>{g}</button>)}<button onClick={() => setGear({...gear, amp: 'Diğer' as any})} className={`p-4 rounded-xl border-2 transition-all text-center text-sm font-bold ${gear.amp === 'Diğer' || gear.amp === 'Other' ? 'border-red-600 bg-red-600/10 text-white' : 'border-white/5 bg-black/40 text-zinc-500 hover:border-white/15'}`}>DIĞER</button></div>
                  {(gear.amp === 'Diğer' || gear.amp === 'Other') && <input type="text" placeholder={t.otherGearPlaceholder} value={gear.otherAmp || ''} onChange={e => setGear({...gear, otherAmp: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-md font-bold outline-none focus:border-red-500" />}
                </div>
                <div className="flex justify-end"><button onClick={() => setStep(2)} className="btn-rockstar px-12 py-4 rounded-xl font-rock text-xl font-bold tracking-widest uppercase">{t.nextStep}</button></div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
                <div className="flex items-center justify-between mb-6"><h2 className="text-3xl font-rock font-bold tracking-widest text-white uppercase">{t.pedalboard}</h2><span className="text-xs font-bold opacity-30 tracking-[0.3em]">{gear.pedals.length} SELECTED</span></div>
                <div className="p-10 bg-[#151515] border-y-8 border-zinc-900 rounded-[3rem] shadow-2xl relative"><div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-6">{PEDAL_ORDER.map(pedal => <SelectionPedal key={pedal} type={pedal} isSelected={gear.pedals.includes(pedal)} onToggle={() => handlePedalToggle(pedal)} />)}</div></div>
                <div className="flex justify-between mt-10"><button onClick={() => setStep(1)} className="px-8 py-4 text-zinc-500 font-rock text-xl tracking-widest hover:text-white transition-all">{t.back}</button><button onClick={() => setStep(3)} className="btn-rockstar px-12 py-4 rounded-xl font-rock text-xl font-bold tracking-widest uppercase">{t.nextStep}</button></div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl mx-auto space-y-12 py-8">
                <div className="text-center space-y-3"><Music className="w-12 h-12 text-red-600 mx-auto" /><h2 className="text-4xl font-rock font-black tracking-widest text-white italic">{t.targetSong}</h2></div>
                <div className="space-y-6 p-10 metal-card rounded-[2rem]">
                  <div className="relative group"><LinkIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-zinc-700 group-focus-within:text-red-500 transition-colors" /><input type="text" placeholder={t.songLinkPlaceholder} value={target.link} onChange={e => setTarget({...target, link: e.target.value})} className="w-full bg-black/40 border-2 border-zinc-800 rounded-xl p-5 pl-14 text-lg font-bold focus:border-red-500 outline-none transition-all" /><button onClick={handleFetchMetadata} disabled={isFetchingMetadata || !target.link} className="absolute right-3 top-1/2 -translate-y-1/2 px-5 py-2 bg-red-600 text-white text-xs font-bold rounded-lg disabled:bg-zinc-800 disabled:text-zinc-500">{isFetchingMetadata ? t.fetching : t.fetchInfo}</button></div>
                  {fetchFeedback && <p className="text-xs text-yellow-500 text-center font-bold italic">{fetchFeedback}</p>}
                  <div className="grid grid-cols-2 gap-4"><input type="text" placeholder={t.artistPlaceholder} value={target.artist} onChange={e => setTarget({...target, artist: e.target.value})} className="w-full bg-black/40 border-2 border-zinc-800 rounded-xl p-4 text-md font-bold focus:border-red-500 outline-none transition-all" /><input type="text" placeholder={t.songNamePlaceholder} value={target.songName} onChange={e => setTarget({...target, songName: e.target.value})} className="w-full bg-black/40 border-2 border-zinc-800 rounded-xl p-4 text-md font-bold focus:border-red-500 outline-none transition-all" /></div>
                  <div className="grid grid-cols-4 gap-2">{SONG_SECTIONS[lang].map(s => <button key={s} onClick={() => setTarget({...target, section: s})} className={`py-3 rounded-lg border-2 text-[10px] font-black tracking-widest uppercase transition-all ${target.section === s ? 'bg-red-600 border-red-500 text-white' : 'bg-black/40 border-zinc-800 text-zinc-600 hover:border-white/10'}`}>{s}</button>)}</div>
                </div>
                <div className="flex justify-between"><button onClick={() => setStep(2)} className="px-8 py-4 text-zinc-500 font-rock text-xl tracking-widest hover:text-white transition-all">{t.back}</button><button onClick={() => handleAnalyze()} className="btn-rockstar px-12 py-5 rounded-xl font-rock text-2xl font-bold tracking-widest uppercase shadow-xl">{t.analyzeBtn}</button></div>
              </motion.div>
            )}

            {step === 4 && (
              <div className="space-y-12 pb-24">
                {isProcessing ? (
                  <div className="max-w-md mx-auto py-24 text-center space-y-10">
                    <div className="relative">
                      <Loader2 className="w-12 h-12 text-red-600 mx-auto animate-spin mb-8" />
                    </div>
                    
                    <div className="space-y-6 max-w-xs mx-auto text-left">
                      {ANALYSIS_STAGES.map((s, i) => (
                        <div key={i} className="flex items-center gap-4">
                          {processedSteps > i ? (
                            <div className="p-1 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.4)]">
                              <Check className="w-3 h-3 text-white" />
                            </div>
                          ) : processedSteps === i ? (
                            <div className="w-5 h-5 rounded-full border-2 border-red-600 animate-pulse" />
                          ) : (
                            <div className="w-5 h-5 rounded-full border-2 border-zinc-800" />
                          )}
                          <span className={`text-xs font-bold tracking-widest uppercase transition-colors duration-500 ${processedSteps > i ? "text-green-500" : processedSteps === i ? "text-white" : "text-zinc-700"}`}>
                            {s.text}
                          </span>
                        </div>
                      ))}
                    </div>

                    <AnimatePresence>
                      {isFinalPrep && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-12 pt-8 border-t border-white/5"
                        >
                          <h2 className="text-2xl font-rock font-black tracking-[0.2em] text-white italic animate-pulse">
                            {lang === 'TR' ? "TON HAZIRLANIYOR..." : "TONE PREPARING..."}
                          </h2>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : isAuthRequiredError ? (
                  <div className="max-w-md mx-auto py-24 text-center space-y-8 metal-card rounded-[3rem] p-12 border-red-600/30"><ShieldAlert className="w-20 h-20 text-red-600 mx-auto animate-pulse" /><h2 className="text-2xl font-rock font-black text-white italic tracking-widest uppercase">{lang === 'TR' ? 'ERİŞİM REDDEDİLDİ' : 'ACCESS DENIED'}</h2><p className="text-sm text-zinc-400 font-bold leading-relaxed">{error}</p><div className="flex flex-col gap-3"><button onClick={() => setShowAuthModal(true)} className="btn-rockstar w-full py-4 rounded-xl font-rock text-lg font-bold tracking-widest uppercase">GİRİŞ YAP / KAYIT OL</button><button onClick={() => setStep(3)} className="text-xs font-bold text-zinc-600 hover:text-white transition-all uppercase tracking-widest">GERİ DÖN</button></div></div>
                ) : error ? (
                  <div className="max-w-md mx-auto py-24 text-center space-y-8 metal-card rounded-[3rem] p-12 border-red-600/30"><AlertCircle className="w-20 h-20 text-red-600 mx-auto" /><h2 className="text-2xl font-rock font-black text-white italic tracking-widest uppercase">ERROR</h2><p className="text-sm text-zinc-400 font-bold leading-relaxed">{error}</p><button onClick={() => setStep(3)} className="text-xs font-bold text-zinc-600 hover:text-white transition-all uppercase tracking-widest">TRY AGAIN</button></div>
                ) : result && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-16">
                    <div className="text-center space-y-2 border-b border-white/5 pb-8"><h4 className="text-xs font-black text-red-500 tracking-[0.5em] uppercase">{target.artist}</h4><h2 className="text-5xl font-rock font-black text-white italic tracking-tighter">{target.songName}</h2></div>
                    {result.criticalMissingEffect && result.criticalMissingEffect !== 'none' && (<div className="bg-red-600/10 border-2 border-red-600/50 rounded-3xl p-6 flex items-center gap-6"><AlertTriangle className="w-10 h-10 text-red-600" /><div><span className="text-[10px] font-black text-red-500 uppercase">{t.criticalWarning}</span><h3 className="text-xl font-rock font-black text-white">{result.criticalMissingEffect.toUpperCase()} {t.missingRequiredEffect}</h3></div></div>)}
                    <div className="space-y-6"><h2 className="text-2xl font-rock font-bold tracking-widest text-red-500">{t.roadmapTitle}</h2><div className="bg-zinc-900/40 border border-white/5 rounded-[2rem] p-10 text-xl italic font-light shadow-inner">"{result.roadmap}"</div></div>
                    <div className="space-y-8"><h2 className="text-2xl font-rock font-bold tracking-widest text-red-500">{t.ampPanel}</h2><div className="p-12 bg-black border-4 border-zinc-900 rounded-[3rem] shadow-2xl flex flex-wrap justify-center gap-12">{result.ampSettings.map((k, i) => <Knob key={i} label={k.label} value={k.value} size="lg" />)}</div></div>
                    <div className="space-y-8"><h2 className="text-2xl font-rock font-bold tracking-widest text-red-500">{t.signalChain}</h2><div className="p-12 bg-[#1a1a1a] border-y-8 border-zinc-800 rounded-[3rem] shadow-2xl overflow-x-auto no-scrollbar"><div className="flex flex-nowrap justify-start lg:justify-center gap-8 min-w-max px-4">{gear.pedals.map((pedalTypeName, i) => { const ped = result.pedalChain.find(p => p.pedalName.toLowerCase().includes(pedalTypeName.toLowerCase())) || { pedalName: pedalTypeName, status: 'BYPASS' as const, action: 'Not required', uiType: 'STOMP' as const, knobs: [] }; return <PedalNode key={i} name={pedalTypeName} order={i + 1} action={ped.action} status={ped.status} uiType={ped.uiType} knobs={ped.knobs} lang={lang} />; })}</div></div></div>
                    
                    <div className="grid md:grid-cols-2 gap-10">
                      <div className="space-y-6">
                        <h2 className="text-2xl font-rock font-bold tracking-widest text-red-500">{t.guitarCalibration}</h2>
                        <div className="bg-zinc-900/40 border border-white/5 rounded-[2rem] p-10 space-y-6 shadow-inner">
                          <p className="text-lg italic leading-relaxed">"{result.guitarSettings}"</p>
                          <a 
                            href={`https://www.songsterr.com/?pattern=${encodeURIComponent(target.songName)}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-zinc-800 rounded-xl text-xs font-bold text-white hover:bg-red-600 transition-all uppercase tracking-widest"
                          >
                            <ExternalLink className="w-4 h-4" />
                            SONGSTERR'DA GÖR
                          </a>
                        </div>
                      </div>
                      <div className="space-y-6">
                        <h2 className="text-2xl font-rock font-bold tracking-widest text-red-500">{t.aboutArtist}</h2>
                        <div className="bg-zinc-900/40 border border-white/5 rounded-[2rem] p-10 space-y-6 shadow-inner">
                          <div>
                            <h4 className="text-2xl font-rock font-black text-white italic">{result.artistName}</h4>
                            <p className="text-sm text-zinc-500 italic mt-2">"{result.artistBio}"</p>
                          </div>
                          <a 
                            href={`https://equipboard.com/search?search_term=${encodeURIComponent(result.artistName)}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-zinc-800 rounded-xl text-xs font-bold text-white hover:bg-red-600 transition-all uppercase tracking-widest"
                          >
                            <ExternalLink className="w-4 h-4" />
                            EQUIPBOARD PROFİLİ
                          </a>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-16"><button onClick={() => { setStep(3); setResult(null); }} className="px-10 py-4 bg-zinc-900 rounded-xl font-rock text-xl tracking-widest uppercase border border-white/5 hover:border-red-500 transition-all">{t.newAnalysis}</button><button onClick={() => { if (result) { const p = { id: Math.random().toString(36).substr(2, 9), name: `${target.artist} - ${target.songName}`, gear: { ...gear }, target: { ...target }, analysis: result, createdAt: Date.now() }; setPresets(prev => [p, ...prev]); alert(t.rigSaved); } }} className="btn-rockstar px-14 py-6 rounded-2xl font-rock text-3xl font-bold tracking-widest uppercase shadow-2xl flex items-center gap-4"><Save className="w-8 h-8" /> {t.savePreset}</button></div>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      
      <Footer />
      {renderAuthModal()}
    </div>
  );
};

export default App;
