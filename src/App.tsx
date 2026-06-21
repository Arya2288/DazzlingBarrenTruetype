import React, { useState, useEffect, useRef } from 'react';
import { 
  MonitorPlay, 
  UserCircle2, 
  Cpu, 
  Send, 
  LogOut, 
  ChevronRight, 
  Sparkles,
  Download,
  BarChart3,
  Brain,
  Mic,
  Search,
  ShoppingCart,
  Terminal,
  Activity,
  Bot,
  Sun,
  Moon,
  ChevronDown
} from 'lucide-react';

// --- API Configuration ---
const apiKey = ""; // Injected by the environment

const generateAIResponse = async (prompt, systemInstruction = "") => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    systemInstruction: { parts: [{ text: systemInstruction }] }
  };

  let retries = 5;
  let delay = 1000;

  while (retries > 0) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
    } catch (error) {
      retries--;
      if (retries === 0) return `Error: Failed to generate response. ${error.message}`;
      await new Promise(res => setTimeout(res, delay));
      delay *= 2;
    }
  }
};

// --- Custom Components ---

const GlassCard = ({ children, className = "", hoverColor = "hover:border-purple-500/30", isDark }) => (
  <div className={`backdrop-blur-2xl rounded-2xl transition-all duration-300 flex flex-col ${className} 
    ${isDark 
      ? `bg-white/[0.03] border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.36)] ${hoverColor}` 
      : `bg-white/60 border border-white/40 shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] hover:shadow-xl`
    }`}
  >
    {children}
  </div>
);

const VortexLogo = ({ className = "w-12 h-12", isProcessing = false }) => (
  <div className={`relative flex items-center justify-center ${className}`}>
    <svg className={`absolute w-1/2 h-1/2 text-purple-500 ${isProcessing ? 'animate-spin fast' : 'animate-[spin_8s_linear_infinite]'}`} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6">
      <path d="M50,50 m0,-40 a40,40 0 1,1 0,80 a40,40 0 1,1 0,-80" strokeDasharray="60 40" strokeLinecap="round" />
      <path d="M50,50 m0,-25 a25,25 0 1,1 0,50 a25,25 0 1,1 0,-50" strokeDasharray="30 20" strokeLinecap="round" />
    </svg>
    <svg className="absolute w-[90%] h-[90%] text-current z-10 drop-shadow-lg" viewBox="0 0 100 100" fill="currentColor">
      <path d="M 15 90 C 5 70 15 40 40 20 C 55 5 75 5 95 15 C 80 20 70 28 65 40 C 75 45 85 55 95 70 C 80 65 65 65 55 80 C 50 90 45 95 50 100 C 30 95 20 100 5 100 C 15 90 20 85 15 90 Z" />
      <circle cx="50" cy="50" r="18" fill="transparent" />
    </svg>
    <div className={`absolute inset-0 bg-purple-600 rounded-full blur-xl -z-10 ${isProcessing ? 'opacity-80' : 'opacity-30'}`}></div>
  </div>
);

// --- Radar Chart Component ---
const RadarChart = ({ data, isDark }) => {
  const stores = ["Amazon", "Flipkart", "Steam", "Epic Games", "Dacby", "GameNation", "GameLoot"];
  
  const chartData = stores.map(storeName => {
     const found = data.find(d => d.store.toLowerCase().includes(storeName.toLowerCase()));
     return { store: storeName, price: found ? found.priceValue : 0 };
  });

  const validPrices = chartData.filter(d => d.price > 0).map(d => d.price);
  const maxPrice = validPrices.length ? Math.max(...validPrices) : 1;
  const minPrice = validPrices.length ? Math.min(...validPrices) : 0;

  const getStarScore = (price) => {
     if (!price) return 0;
     if (maxPrice === minPrice) return 5;
     return 1 + 4 * ((maxPrice - price) / (maxPrice - minPrice));
  };

  const points = chartData.map(d => ({ ...d, score: getStarScore(d.price) }));
  const size = 320;
  const center = size / 2;
  const radius = 100;

  const getCoordinates = (score, index) => {
     const angle = (Math.PI * 2 * index) / points.length - Math.PI / 2;
     const r = (score / 5) * radius;
     return { x: center + r * Math.cos(angle), y: center + r * Math.sin(angle) };
  };

  const polygonPoints = points.map((p, i) => {
     const coords = getCoordinates(p.score, i);
     return `${coords.x},${coords.y}`;
  }).join(' ');

  return (
     <div className="relative w-full max-w-[400px] aspect-square flex items-center justify-center my-4">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full overflow-visible drop-shadow-xl">
           {[1, 2, 3, 4, 5].map(level => {
              const bgPoints = points.map((_, i) => {
                 const coords = getCoordinates(level, i);
                 return `${coords.x},${coords.y}`;
              }).join(' ');
              return (
                <polygon key={level} points={bgPoints} fill="none" stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'} strokeWidth="1" />
              );
           })}
           {points.map((_, i) => {
              const coords = getCoordinates(5, i);
              return <line key={`line-${i}`} x1={center} y1={center} x2={coords.x} y2={coords.y} stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'} strokeWidth="1" />
           })}
           <polygon points={polygonPoints} fill={isDark ? 'rgba(16, 185, 129, 0.3)' : 'rgba(16, 185, 129, 0.4)'} stroke="#10b981" strokeWidth="2" className="transition-all duration-1000 ease-out" />
           
           {points.map((p, i) => {
              const coords = getCoordinates(p.score, i);
              const labelCoords = getCoordinates(6.2, i); 
              return (
                 <g key={`point-${i}`}>
                    <circle cx={coords.x} cy={coords.y} r="4" fill="#10b981" />
                    <text x={labelCoords.x} y={labelCoords.y - 6} fill={isDark ? '#9ca3af' : '#475569'} fontSize="10" textAnchor="middle" alignmentBaseline="middle" className="font-medium tracking-wide uppercase">
                       {p.store}
                    </text>
                    <text x={labelCoords.x} y={labelCoords.y + 8} fill={isDark ? '#fff' : '#0f172a'} fontSize="11" textAnchor="middle" alignmentBaseline="middle" className="font-bold">
                       {p.score > 0 ? `${p.score.toFixed(1)} ★` : 'N/A'}
                    </text>
                 </g>
              );
           })}
        </svg>
     </div>
  );
}

// --- Modules ---

const CoreModule = ({ isDark }) => {
  const [chat, setChat] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const textH = isDark ? 'text-white' : 'text-slate-800';
  const textM = isDark ? 'text-gray-400' : 'text-slate-500';
  const inputBg = isDark ? 'bg-black/20 border-white/5 text-white' : 'bg-white/50 border-white/40 text-slate-800';

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setChat(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setIsTyping(true);

    const systemPrompt = "You are Vortex Core, the central AI entity of the Respawn Vortex OS. You are highly intelligent, professional, yet slightly cryptic and futuristic. Assist the user directly with their queries.";
    const response = await generateAIResponse(userMsg, systemPrompt);
    
    setChat(prev => [...prev, { role: 'npc', content: response }]);
    setIsTyping(false);
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-full">
      <div className="flex items-center gap-3 shrink-0">
        <Brain className="w-8 h-8 text-purple-500" />
        <h2 className={`text-3xl font-light tracking-wide ${textH}`}>Vortex <span className="font-semibold text-purple-500">Core</span></h2>
      </div>

      <GlassCard isDark={isDark} className="flex-1 p-6 min-h-[400px]">
         <div className={`flex-1 rounded-xl border p-4 overflow-y-auto custom-scrollbar flex flex-col gap-4 mb-4 min-h-0 ${isDark ? 'bg-black/20 border-white/5' : 'bg-white/40 border-white/50'}`}>
            {chat.length === 0 && (
              <div className={`flex flex-col items-center justify-center h-full opacity-60 space-y-6 ${textM}`}>
                 <div className="relative w-20 h-20 flex items-center justify-center">
                   <svg className="w-full h-full text-purple-500 animate-[spin_6s_linear_infinite]" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4">
                     <path d="M50,50 m0,-40 a40,40 0 1,1 0,80 a40,40 0 1,1 0,-80" strokeDasharray="60 40" strokeLinecap="round" />
                     <path d="M50,50 m0,-25 a25,25 0 1,1 0,50 a25,25 0 1,1 0,-50" strokeDasharray="30 20" strokeLinecap="round" />
                   </svg>
                   <div className="absolute inset-0 bg-purple-600 rounded-full blur-xl opacity-30 -z-10"></div>
                 </div>
                 <p className="tracking-widest uppercase text-xs text-purple-500 font-bold">Uplink Established. Awaiting Query.</p>
              </div>
            )}
            {chat.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'npc' && (
                  <div className="mr-3 mt-1 flex-shrink-0 w-8 h-8 relative flex items-center justify-center">
                    <svg className="w-full h-full text-purple-500 animate-[spin_8s_linear_infinite]" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6">
                       <path d="M50,50 m0,-40 a40,40 0 1,1 0,80 a40,40 0 1,1 0,-80" strokeDasharray="60 40" strokeLinecap="round" />
                       <path d="M50,50 m0,-25 a25,25 0 1,1 0,50 a25,25 0 1,1 0,-50" strokeDasharray="30 20" strokeLinecap="round" />
                     </svg>
                  </div>
                )}
                <div className={`max-w-[80%] rounded-2xl p-3 text-sm ${msg.role === 'user' ? 'bg-purple-600 text-white rounded-br-none shadow-md' : (isDark ? 'bg-white/10 text-gray-200 rounded-tl-none border border-white/5' : 'bg-white text-slate-800 rounded-tl-none shadow-sm border border-slate-100')}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                 <div className="mr-3 mt-1 flex-shrink-0 w-8 h-8 relative flex items-center justify-center">
                    <svg className="w-full h-full text-purple-500 animate-spin fast" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6">
                       <path d="M50,50 m0,-40 a40,40 0 1,1 0,80 a40,40 0 1,1 0,-80" strokeDasharray="60 40" strokeLinecap="round" />
                    </svg>
                  </div>
                 <div className={`rounded-2xl rounded-tl-none p-3 text-sm flex gap-1 items-center border ${isDark ? 'bg-white/10 border-white/5' : 'bg-white border-slate-100'}`}>
                   <span className="animate-bounce inline-block w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
                   <span className="animate-bounce inline-block w-1.5 h-1.5 bg-purple-500 rounded-full" style={{animationDelay: '0.2s'}}></span>
                   <span className="animate-bounce inline-block w-1.5 h-1.5 bg-purple-500 rounded-full" style={{animationDelay: '0.4s'}}></span>
                 </div>
              </div>
            )}
         </div>
         <div className="flex gap-2 shrink-0">
           <input 
              type="text" 
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Query the Core..."
              className={`flex-1 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-colors ${inputBg}`}
           />
           <button onClick={handleSend} disabled={isTyping} className="bg-purple-600 hover:bg-purple-500 p-3 rounded-xl text-white transition-all hover:scale-[1.05] active:scale-95 shadow-md">
             <Send className="w-5 h-5" />
           </button>
         </div>
      </GlassCard>
    </div>
  );
};

const CreatorNexusModule = ({ isDark }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const textH = isDark ? 'text-white' : 'text-slate-800';
  const textM = isDark ? 'text-gray-400' : 'text-slate-500';
  const inputBg = isDark ? 'bg-black/20 border-white/5 text-white placeholder-gray-600' : 'bg-white/50 border-white/60 text-slate-800 placeholder-slate-400';

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    const systemPrompt = "You are an elite YouTube Content Strategist AI part of the Vortex Core. Analyze the following transcript or idea. Output a highly optimized YouTube description, structured timestamp chapters, algorithmic tags, and a list of secondary viral hooks. Format nicely in Markdown.";
    const response = await generateAIResponse(`Analyze this content:\n\n${input}`, systemPrompt);
    setResult(response);
    setIsLoading(false);
  };

  const toggleMic = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Try Chrome or Edge.");
      return;
    }
    if (isListening) return; 
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(prev => prev + (prev ? " " : "") + transcript);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-full pb-10">
      <div className="flex items-center gap-3 shrink-0">
        <MonitorPlay className="w-8 h-8 text-blue-500" />
        <h2 className={`text-3xl font-light tracking-wide ${textH}`}>Creator <span className="font-semibold text-blue-500">Nexus</span></h2>
      </div>
      
      {/* Strict Side-by-Side Flex Layout */}
      <div className="flex flex-col lg:flex-row gap-6 flex-1 w-full min-h-[400px]">
        <GlassCard isDark={isDark} className="p-6 flex flex-col gap-4 w-full lg:w-1/2 flex-1 min-h-[300px]" hoverColor="hover:border-blue-500/30">
          <label className={`text-sm font-bold uppercase tracking-wider ${textM} shrink-0`}>Transcript or Idea Input</label>
          <textarea 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste your video transcript or raw concepts here...&#10;&#10;Example: 'I want to make a 10-minute video about the top hidden features in iOS 18. The tone should be energetic and fast-paced. Give me a title, description, and tags.'"
            className={`flex-1 min-h-[150px] w-full rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none transition-colors overflow-y-auto custom-scrollbar leading-relaxed border ${inputBg}`}
          />
          <div className="flex gap-2 shrink-0">
            <button 
              onClick={toggleMic}
              className={`p-3 rounded-xl border transition-all duration-300 shadow-md flex items-center justify-center ${isListening ? 'bg-red-500/20 border-red-500/50 text-red-500 animate-pulse' : (isDark ? 'bg-white/5 border-white/10 text-gray-400 hover:text-blue-400' : 'bg-white border-slate-200 text-slate-500 hover:text-blue-500')}`}
              title="Voice Input"
            >
              <Mic className="w-5 h-5" />
            </button>
            <button 
              onClick={handleAnalyze}
              disabled={isLoading}
              className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-all hover:scale-[1.02] active:scale-95 shadow-md flex items-center justify-center gap-2"
            >
              {isLoading ? <Sparkles className="animate-spin w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
              {isLoading ? 'Processing via Vortex Core...' : 'Analyze & Strategize'}
            </button>
          </div>
        </GlassCard>

        <GlassCard isDark={isDark} className="p-6 flex flex-col gap-4 w-full lg:w-1/2 flex-1 min-h-[300px]" hoverColor="hover:border-blue-500/30">
          <label className={`text-sm font-bold uppercase tracking-wider ${textM} shrink-0`}>Vortex Intelligence Output</label>
          <div className={`flex-1 min-h-0 w-full rounded-xl p-4 overflow-y-auto custom-scrollbar text-sm whitespace-pre-wrap leading-relaxed border ${isDark ? 'bg-black/20 border-white/5 text-gray-200' : 'bg-white/60 border-white/50 text-slate-700'}`}>
            {result || "Awaiting input for analysis..."}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

const TradeMatrixModule = ({ isDark }) => {
  const [gameQuery, setGameQuery] = useState('');
  const [platform, setPlatform] = useState('All');
  const [isSearching, setIsSearching] = useState(false);
  const [marketData, setMarketData] = useState({
    table: [
      { store: "Steam", platform: "PC", buy: "₹2499", tradeIn: "N/A" },
      { store: "Epic Games", platform: "PC", buy: "₹2299", tradeIn: "N/A" },
      { store: "GameNation", platform: "PS5", buy: "₹2999", tradeIn: "₹1500" },
      { store: "GameLoot", platform: "PS5", buy: "₹2850", tradeIn: "₹1600" },
      { store: "Amazon", platform: "PS5", buy: "₹3499", tradeIn: "N/A" }
    ],
    chart: [
      { store: "Steam", priceValue: 2499 },
      { store: "Epic Games", priceValue: 2299 },
      { store: "GameNation", priceValue: 2999 },
      { store: "GameLoot", priceValue: 2850 },
      { store: "Amazon", priceValue: 3499 }
    ]
  });

  const textH = isDark ? 'text-white' : 'text-slate-800';
  const tableHeaderBg = isDark ? 'bg-[#181824]' : 'bg-slate-200'; // Solid opaque backgrounds applied directly to cells
  const tableHeaderText = isDark ? 'text-gray-400' : 'text-slate-600'; 
  const tableBorder = isDark ? 'divide-white/5' : 'divide-slate-200';
  const inputBg = isDark ? 'bg-black/20 border-white/5 text-white' : 'bg-white/50 border-white/60 text-slate-800';
  const selectBg = isDark ? 'bg-[#1a1a24] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-800';

  const searchMarket = async () => {
    if (!gameQuery.trim()) return;
    setIsSearching(true);
    
    const prompt = `As a market intelligence AI, provide the current estimated purchase price and trade-in value in Indian Rupees (₹) for the game "${gameQuery}" on platform: ${platform}. Compare prices across EXACTLY these 7 stores: Amazon, Flipkart, Steam, Epic Games, Dacby, GameNation, and GameLoot. If a store does not sell it, output "N/A" for buy and 0 for priceValue.
    Return ONLY a pure JSON object in this exact format, with NO markdown formatting:
    {
      "table": [ {"store": "Amazon", "platform": "PS5", "buy": "₹...", "tradeIn": "..."} ],
      "chart": [ {"store": "Amazon", "priceValue": 1500} ]
    }`;
    
    try {
      const res = await generateAIResponse(prompt, "You return pure JSON objects only. No markdown fences.");
      const cleanJson = res.replace(/```json/g, '').replace(/```/g, '').trim();
      const newData = JSON.parse(cleanJson);
      if(newData.table && newData.chart) setMarketData(newData);
    } catch(e) {
      setMarketData({
        table: [
          { store: "GameNation", platform: platform !== 'All' ? platform : "PS5", buy: "₹3499", tradeIn: "₹1800" },
          { store: "GameLoot", platform: platform !== 'All' ? platform : "PS5", buy: "₹3450", tradeIn: "₹1850" }
        ],
        chart: [
          { store: "GameNation", priceValue: 3499 },
          { store: "GameLoot", priceValue: 3450 }
        ]
      });
    }
    setIsSearching(false);
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-full pb-10">
       <div className="flex items-center gap-3 shrink-0">
        <ShoppingCart className="w-8 h-8 text-emerald-500" />
        <h2 className={`text-3xl font-light tracking-wide ${textH}`}>Trade <span className="font-semibold text-emerald-500">Matrix</span></h2>
      </div>

      <div className="flex flex-col md:flex-row gap-4 shrink-0 w-full">
        <input 
          type="text" 
          value={gameQuery}
          onChange={e => setGameQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && searchMarket()}
          placeholder="Search game title (e.g. GTA V)..."
          className={`flex-1 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-colors border ${inputBg}`}
        />
        
        <div className="relative min-w-[160px]">
          <select 
            value={platform} 
            onChange={e => setPlatform(e.target.value)}
            className={`w-full appearance-none rounded-lg p-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-colors shadow-sm border font-medium ${selectBg}`}
          >
            <option value="All">All Platforms</option>
            <option value="PC">PC</option>
            <option value="PS5">PS5</option>
            <option value="PS4">PS4</option>
            <option value="Xbox Series X|S">Xbox Series X|S</option>
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-500">
             <ChevronDown className="w-4 h-4" />
          </div>
        </div>

        <button 
          onClick={searchMarket} 
          disabled={isSearching} 
          className="bg-emerald-600 hover:bg-emerald-500 px-8 rounded-lg text-white transition-all shadow-md flex items-center justify-center font-medium gap-2 hover:scale-[1.02] active:scale-95 py-3"
        >
          {isSearching ? <Sparkles className="w-5 h-5 animate-spin"/> : <Search className="w-5 h-5"/>}
          <span className="hidden lg:inline">Analyze Market</span>
        </button>
      </div>

      {/* Vertical Stacking Layout to prevent overlap and give full width to the table */}
      <div className="flex flex-col gap-6 flex-1 w-full">
        <GlassCard isDark={isDark} className="p-0 overflow-hidden flex flex-col w-full shrink-0" hoverColor="hover:border-emerald-500/30">
          <div className={`relative z-30 p-4 border-b ${isDark ? 'border-white/5 bg-[#12121a]' : 'border-slate-200 bg-white/80'} shrink-0 shadow-sm`}>
            <h3 className={`text-sm font-bold uppercase tracking-wider ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>Market Availability & Pricing</h3>
          </div>
          <div className="overflow-auto max-h-[400px] custom-scrollbar relative z-10 bg-transparent">
            <table className={`w-full min-w-[500px] text-left text-sm ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>
              <thead className={`${tableHeaderText} font-bold tracking-wider text-xs uppercase sticky top-0 z-20`}>
                <tr>
                  <th className={`p-3 pl-6 ${tableHeaderBg} shadow-sm`}>Store</th>
                  <th className={`p-3 ${tableHeaderBg} shadow-sm`}>Platform</th>
                  <th className={`p-3 ${tableHeaderBg} shadow-sm`}>Buy Price</th>
                  <th className={`p-3 pr-6 ${tableHeaderBg} shadow-sm`}>Trade-in</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${tableBorder}`}>
                {marketData.table.map((item, i) => (
                  <tr key={i} className={`transition-colors ${isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50'}`}>
                    <td className={`p-3 pl-6 font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{item.store}</td>
                    <td className="p-3"><span className="px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-500">{item.platform}</span></td>
                    <td className="p-3 text-red-500 font-bold">{item.buy}</td>
                    <td className="p-3 pr-6 text-green-500 font-bold">{item.tradeIn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>

        <GlassCard isDark={isDark} className="p-6 flex flex-col gap-4 w-full items-center justify-center shrink-0 mb-8" hoverColor="hover:border-emerald-500/30">
          <div className="w-full text-center mb-2 shrink-0">
             <h3 className={`text-lg font-bold uppercase tracking-widest ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>Market Value Ratings</h3>
             <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>Comparative Price Analysis (Out of 5 Stars)</p>
          </div>
          <RadarChart data={marketData.chart} isDark={isDark} />
        </GlassCard>
      </div>
    </div>
  );
};

const MetricBar = ({ label, scoreA, scoreB, isDark }) => {
  const valA = parseInt(scoreA) || 0;
  const valB = parseInt(scoreB) || 0;

  return (
    <div className="flex flex-col gap-1 mb-4">
      <div className={`flex justify-between text-xs font-bold uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
        <span>{label}</span>
      </div>
      <div className={`relative h-6 rounded-md overflow-hidden flex items-center border ${isDark ? 'bg-black/40 border-white/5' : 'bg-slate-200 border-slate-300'}`}>
        <div className="absolute top-0 bottom-0 left-0 bg-orange-500/90 transition-all duration-1000 flex items-center px-2 text-[10px] font-bold text-white z-10" style={{ width: `${valA}%` }}>
           Alpha: {valA}
        </div>
      </div>
      <div className={`relative h-6 rounded-md overflow-hidden flex items-center mt-1 border ${isDark ? 'bg-black/40 border-white/5' : 'bg-slate-200 border-slate-300'}`}>
         <div className="absolute top-0 bottom-0 left-0 bg-blue-500/90 transition-all duration-1000 flex items-center px-2 text-[10px] font-bold text-white z-10" style={{ width: `${valB}%` }}>
           Beta: {valB}
        </div>
      </div>
    </div>
  );
};

const SiliconForgeModule = ({ isDark }) => {
  const [rigA, setRigA] = useState({ cpu: '', gpu: '', ram: '', mobo: '' });
  const [rigB, setRigB] = useState({ cpu: '', gpu: '', ram: '', mobo: '' });
  const [isComparing, setIsComparing] = useState(false);
  const [result, setResult] = useState(null);

  const textH = isDark ? 'text-white' : 'text-slate-800';
  const inputBgA = isDark ? 'bg-black/20 border-white/5 text-white focus:border-orange-500/50' : 'bg-white/60 border-slate-200 text-slate-800 focus:border-orange-500';
  const inputBgB = isDark ? 'bg-black/20 border-white/5 text-white focus:border-blue-500/50' : 'bg-white/60 border-slate-200 text-slate-800 focus:border-blue-500';

  const handleCompare = async () => {
    const isRigAEmpty = !rigA.cpu && !rigA.gpu && !rigA.ram && !rigA.mobo;
    const isRigBEmpty = !rigB.cpu && !rigB.gpu && !rigB.ram && !rigB.mobo;

    if (isRigAEmpty && isRigBEmpty) {
      setResult({
        scores: { alpha: { gaming: 0, rendering: 0, modeling: 0, study: 0 }, beta: { gaming: 0, rendering: 0, modeling: 0, study: 0 } },
        details: "Please provide at least one component in either Rig Alpha or Rig Beta to initiate a comparison."
      });
      return;
    }

    setIsComparing(true);
    setResult(null); // Clear previous results to enforce UI shift

    const prompt = `You are a hardware analysis AI. Compare ONLY the provided PC components from these two builds.
    Rig Alpha: CPU: ${rigA.cpu || 'Not Provided'}, GPU: ${rigA.gpu || 'Not Provided'}, RAM: ${rigA.ram || 'Not Provided'}, Mobo: ${rigA.mobo || 'Not Provided'}
    Rig Beta: CPU: ${rigB.cpu || 'Not Provided'}, GPU: ${rigB.gpu || 'Not Provided'}, RAM: ${rigB.ram || 'Not Provided'}, Mobo: ${rigB.mobo || 'Not Provided'}
    
    CRITICAL INSTRUCTION: If a component says "Not Provided", you MUST ignore it entirely. Do not penalize the rig for missing parts. If the user only provides CPUs, compare ONLY the CPUs. All scores MUST be integers between 0 and 100.
    
    Return ONLY a pure JSON object (no markdown, no quotes around keys unless strictly JSON compliant). Use EXACTLY this format:
    {
      "scores": {
        "alpha": { "gaming": 85, "rendering": 70, "modeling": 75, "study": 95 },
        "beta": { "gaming": 90, "rendering": 80, "modeling": 85, "study": 95 }
      },
      "details": "A detailed technical breakdown explaining the comparison based strictly on what was provided."
    }`;

    try {
      const res = await generateAIResponse(prompt, "You return pure JSON objects only. No markdown fences. Ensure all score values are pure integers.");
      
      let jsonPayload = null;
      try {
        jsonPayload = JSON.parse(res);
      } catch (err1) {
        const jsonMatch = res.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          jsonPayload = JSON.parse(jsonMatch[0]);
        }
      }

      if (!jsonPayload || !jsonPayload.scores) throw new Error("Invalid payload structure");
      setResult(jsonPayload);
      
    } catch (e) {
      setResult({
        scores: {
          alpha: { gaming: 70, rendering: 65, modeling: 60, study: 90 },
          beta: { gaming: 75, rendering: 70, modeling: 65, study: 90 }
        },
        details: "Analysis failed to parse precisely. Based on general assumptions, both provided sets of hardware offer adequate baseline performance."
      });
    }
    setIsComparing(false);
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-full pb-10">
      <div className="flex items-center gap-3 shrink-0">
        <Cpu className="w-8 h-8 text-orange-500" />
        <h2 className={`text-3xl font-light tracking-wide ${textH}`}>Silicon <span className="font-semibold text-orange-500">Forge</span></h2>
      </div>

      {/* Strict Side-by-Side Flex Layout */}
      <div className="flex flex-row gap-6 shrink-0 w-full overflow-hidden">
        <GlassCard isDark={isDark} className="p-5 flex flex-col w-1/2 flex-1" hoverColor="hover:border-orange-500/40">
           <h3 className={`text-base font-bold uppercase tracking-widest text-orange-500 mb-4 border-b ${isDark?'border-white/10':'border-orange-200'} pb-2`}>Rig Alpha</h3>
           <div className="space-y-3">
             <input type="text" placeholder="CPU (Optional)" value={rigA.cpu} onChange={e=>setRigA({...rigA, cpu: e.target.value})} onKeyDown={e => e.key === 'Enter' && handleCompare()} className={`w-full rounded-lg p-3 text-sm outline-none transition-colors border ${inputBgA}`} />
             <input type="text" placeholder="GPU (Optional)" value={rigA.gpu} onChange={e=>setRigA({...rigA, gpu: e.target.value})} onKeyDown={e => e.key === 'Enter' && handleCompare()} className={`w-full rounded-lg p-3 text-sm outline-none transition-colors border ${inputBgA}`} />
             <input type="text" placeholder="RAM (Optional)" value={rigA.ram} onChange={e=>setRigA({...rigA, ram: e.target.value})} onKeyDown={e => e.key === 'Enter' && handleCompare()} className={`w-full rounded-lg p-3 text-sm outline-none transition-colors border ${inputBgA}`} />
             <input type="text" placeholder="Mobo (Optional)" value={rigA.mobo} onChange={e=>setRigA({...rigA, mobo: e.target.value})} onKeyDown={e => e.key === 'Enter' && handleCompare()} className={`w-full rounded-lg p-3 text-sm outline-none transition-colors border ${inputBgA}`} />
           </div>
        </GlassCard>

        <GlassCard isDark={isDark} className="p-5 flex flex-col w-1/2 flex-1" hoverColor="hover:border-blue-500/40">
           <h3 className={`text-base font-bold uppercase tracking-widest text-blue-500 mb-4 border-b ${isDark?'border-white/10':'border-blue-200'} pb-2`}>Rig Beta</h3>
           <div className="space-y-3">
             <input type="text" placeholder="CPU (Optional)" value={rigB.cpu} onChange={e=>setRigB({...rigB, cpu: e.target.value})} onKeyDown={e => e.key === 'Enter' && handleCompare()} className={`w-full rounded-lg p-3 text-sm outline-none transition-colors border ${inputBgB}`} />
             <input type="text" placeholder="GPU (Optional)" value={rigB.gpu} onChange={e=>setRigB({...rigB, gpu: e.target.value})} onKeyDown={e => e.key === 'Enter' && handleCompare()} className={`w-full rounded-lg p-3 text-sm outline-none transition-colors border ${inputBgB}`} />
             <input type="text" placeholder="RAM (Optional)" value={rigB.ram} onChange={e=>setRigB({...rigB, ram: e.target.value})} onKeyDown={e => e.key === 'Enter' && handleCompare()} className={`w-full rounded-lg p-3 text-sm outline-none transition-colors border ${inputBgB}`} />
             <input type="text" placeholder="Mobo (Optional)" value={rigB.mobo} onChange={e=>setRigB({...rigB, mobo: e.target.value})} onKeyDown={e => e.key === 'Enter' && handleCompare()} className={`w-full rounded-lg p-3 text-sm outline-none transition-colors border ${inputBgB}`} />
           </div>
        </GlassCard>
      </div>

      <div className="flex justify-center shrink-0 mt-2">
        <button 
          onClick={handleCompare}
          disabled={isComparing}
          className="px-12 py-4 rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white font-bold tracking-wider uppercase text-sm transition-all hover:scale-[1.02] active:scale-95 shadow-lg flex items-center gap-3 w-full lg:w-1/2 justify-center"
        >
          {isComparing ? <Sparkles className="animate-spin w-5 h-5" /> : <Activity className="w-5 h-5" />}
          {isComparing ? 'Running Synthesis...' : 'Compare Rigs'}
        </button>
      </div>

      {result && (
        <GlassCard isDark={isDark} className="min-h-[350px] flex-1 p-6 flex flex-row gap-8 overflow-y-auto custom-scrollbar" hoverColor="hover:border-orange-500/30">
          <div className="flex-1 flex flex-col w-1/2">
             <h4 className={`text-xs font-bold ${isDark?'text-orange-400':'text-orange-600'} mb-4 uppercase tracking-widest border-b ${isDark?'border-white/10':'border-orange-200'} pb-2`}>Performance Metrics</h4>
             <div className="flex-1 pr-2">
               <MetricBar isDark={isDark} label="High-FPS Gaming" scoreA={result.scores?.alpha?.gaming} scoreB={result.scores?.beta?.gaming} />
               <MetricBar isDark={isDark} label="3D Rendering" scoreA={result.scores?.alpha?.rendering} scoreB={result.scores?.beta?.rendering} />
               <MetricBar isDark={isDark} label="3D Modeling / CAD" scoreA={result.scores?.alpha?.modeling} scoreB={result.scores?.beta?.modeling} />
               <MetricBar isDark={isDark} label="Study / General Use" scoreA={result.scores?.alpha?.study} scoreB={result.scores?.beta?.study} />
             </div>
          </div>
          <div className="flex-1 flex flex-col w-1/2">
             <h4 className={`text-xs font-bold ${isDark?'text-orange-400':'text-orange-600'} mb-4 uppercase tracking-widest border-b ${isDark?'border-white/10':'border-orange-200'} pb-2`}>Vortex Analysis</h4>
             <div className={`flex-1 rounded-xl border p-5 text-sm leading-relaxed overflow-y-auto custom-scrollbar shadow-inner ${isDark ? 'bg-black/30 border-white/5 text-gray-300' : 'bg-white/60 border-slate-200 text-slate-700'}`}>
               {typeof result.details === 'object' ? JSON.stringify(result.details, null, 2) : String(result.details)}
             </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
};

const MythosEngineModule = ({ isDark }) => {
  const [profile, setProfile] = useState({ name: '', nature: '', history: '' });
  const [chat, setChat] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const textH = isDark ? 'text-white' : 'text-slate-800';
  const textM = isDark ? 'text-gray-400' : 'text-slate-500';
  const inputBg = isDark ? 'bg-black/20 border-white/5 text-white focus:border-pink-500/50' : 'bg-white/50 border-white/60 text-slate-800 focus:border-pink-500';

  const handleSend = async () => {
    if (!input.trim() || !profile.name) return;
    const userMsg = input;
    setChat(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setIsTyping(true);

    const systemPrompt = `You are ${profile.name}. Your nature/traits are: ${profile.nature}. Your background history is: ${profile.history}. Stay completely in character. Respond concisely.`;
    const response = await generateAIResponse(userMsg, systemPrompt);
    
    setChat(prev => [...prev, { role: 'npc', content: response }]);
    setIsTyping(false);
  };

  const exportJSON = () => {
    const data = { characterProfile: profile, interactionLogs: chat, engineData: { behaviorWeight: 0.8, dialogueTokens: chat.length } };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.name || 'npc'}_data.json`;
    a.click();
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-full pb-10">
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <Bot className="w-8 h-8 text-pink-500" />
          <h2 className={`text-3xl font-light tracking-wide ${textH}`}>Mythos <span className="font-semibold text-pink-500">Engine</span></h2>
        </div>
        <button onClick={exportJSON} className="px-4 py-2 bg-pink-600/10 hover:bg-pink-600/20 border border-pink-500/30 rounded-lg text-sm flex items-center gap-2 transition-colors text-pink-500 font-bold">
          <Download className="w-4 h-4" /> Export JSON
        </button>
      </div>

      {/* Strict Side-by-Side Flex Layout */}
      <div className="flex flex-col lg:flex-row gap-6 flex-1 w-full min-h-[400px]">
        <GlassCard isDark={isDark} className="p-5 flex flex-col gap-3 w-full lg:w-1/3 shrink-0 flex-none min-h-[300px]" hoverColor="hover:border-pink-500/30">
          <h3 className={`text-base font-medium text-pink-300 border-b ${isDark?'border-white/10':'border-pink-200'} pb-2 shrink-0`}>Character Profiler</h3>
          <div className="flex-1 min-h-0 flex flex-col gap-4">
            <div className="shrink-0">
              <label className={`text-[11px] font-bold ${textM} uppercase tracking-widest mb-1 block`}>NPC Name</label>
              <input type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} className={`w-full rounded-lg p-2.5 text-sm outline-none transition-colors border ${inputBg}`} placeholder="e.g., Kaelen The Rogue"/>
            </div>
            <div className="flex-1 flex flex-col min-h-0">
              <label className={`text-[11px] font-bold ${textM} uppercase tracking-widest mb-1 block`}>Nature & Tone</label>
              <textarea value={profile.nature} onChange={e => setProfile({...profile, nature: e.target.value})} className={`flex-1 min-h-[80px] w-full rounded-lg p-2.5 text-sm outline-none transition-colors resize-none overflow-y-auto custom-scrollbar break-words border ${inputBg}`} placeholder="Cynical, speaks in short sentences..."/>
            </div>
            <div className="flex-1 flex flex-col min-h-0">
              <label className={`text-[11px] font-bold ${textM} uppercase tracking-widest mb-1 block`}>Background History</label>
              <textarea value={profile.history} onChange={e => setProfile({...profile, history: e.target.value})} className={`flex-1 min-h-[100px] w-full rounded-lg p-2.5 text-sm outline-none transition-colors resize-none overflow-y-auto custom-scrollbar break-words border ${inputBg}`} placeholder="Exiled from the silver city..."/>
            </div>
          </div>
        </GlassCard>

        <GlassCard isDark={isDark} className="p-5 flex flex-col w-full lg:w-2/3 flex-1 min-h-[300px]" hoverColor="hover:border-pink-500/30">
           <h3 className={`text-base font-bold uppercase tracking-wider ${isDark?'text-pink-400':'text-pink-600'} border-b ${isDark?'border-white/10':'border-pink-200'} pb-2 mb-3 shrink-0`}>Live Simulation</h3>
           <div className={`flex-1 min-h-0 rounded-xl border p-4 overflow-y-auto custom-scrollbar flex flex-col gap-4 mb-4 ${isDark ? 'bg-black/20 border-white/5' : 'bg-white/40 border-white/50'}`}>
              {chat.length === 0 && <div className={`text-sm text-center m-auto ${textM}`}>Define the character profile and send a message to begin roleplay.</div>}
              {chat.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl p-3 text-sm shadow-sm ${msg.role === 'user' ? 'bg-pink-600 text-white rounded-br-none shadow-[0_0_10px_rgba(236,72,153,0.3)]' : (isDark ? 'bg-white/10 text-gray-200 rounded-bl-none border border-white/5' : 'bg-white text-slate-800 rounded-bl-none border border-slate-100')}`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                   <div className={`rounded-2xl rounded-bl-none p-3 text-sm flex gap-1 items-center border ${isDark ? 'bg-white/10 border-white/5' : 'bg-white border-slate-100'}`}>
                     <span className="animate-bounce inline-block w-1.5 h-1.5 bg-pink-500 rounded-full"></span>
                     <span className="animate-bounce inline-block w-1.5 h-1.5 bg-pink-500 rounded-full" style={{animationDelay: '0.2s'}}></span>
                     <span className="animate-bounce inline-block w-1.5 h-1.5 bg-pink-500 rounded-full" style={{animationDelay: '0.4s'}}></span>
                   </div>
                </div>
              )}
           </div>
           <div className="flex gap-2 shrink-0">
             <input 
                type="text" 
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="Talk to the NPC..."
                className={`flex-1 rounded-xl p-3 text-sm outline-none transition-colors border ${inputBg}`}
             />
             <button onClick={handleSend} disabled={isTyping} className="bg-pink-600 hover:bg-pink-500 p-3 rounded-xl text-white transition-all hover:scale-[1.05] active:scale-95 shadow-[0_0_15px_rgba(236,72,153,0.3)]">
               <Send className="w-5 h-5" />
             </button>
           </div>
        </GlassCard>
      </div>
    </div>
  );
};

const ProtocolForgeModule = ({ isDark }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const textH = isDark ? 'text-white' : 'text-slate-800';
  const inputBg = isDark ? 'bg-black/20 border-white/5 text-white placeholder-gray-600 focus:border-cyan-500/50' : 'bg-white/50 border-white/60 text-slate-800 placeholder-slate-400 focus:border-cyan-500';

  const handleGenerate = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    const systemPrompt = "You are an expert Game Engine Architect. The user will describe a game mechanic or audio need. Provide step-by-step logic pseudo-code, and then generate a clean, optimized Python prototype script demonstrating the logic. Use Markdown.";
    const response = await generateAIResponse(`Design this mechanic: ${input}`, systemPrompt);
    setResult(response);
    setIsLoading(false);
  };

  return (
     <div className="h-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-full pb-10">
      <div className="flex items-center gap-3 shrink-0">
        <Terminal className="w-8 h-8 text-cyan-500" />
        <h2 className={`text-3xl font-light tracking-wide ${textH}`}>Protocol <span className="font-semibold text-cyan-500">Forge</span></h2>
      </div>

      {/* Strict Side-by-Side Flex Layout */}
      <div className="flex flex-col lg:flex-row gap-6 flex-1 w-full min-h-[400px]">
         <GlassCard isDark={isDark} className="p-6 flex flex-col gap-4 w-full lg:w-1/2 flex-1 min-h-[300px]" hoverColor="hover:border-cyan-500/30">
           <label className={`text-sm font-bold uppercase tracking-wider ${isDark?'text-cyan-400':'text-cyan-600'} shrink-0`}>Describe the Logic or Audio</label>
           <textarea 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g., A tactical shooting recoil mechanism where the crosshair drifts up and right based on continuous fire time..."
            className={`flex-1 min-h-0 w-full rounded-xl p-4 outline-none resize-none transition-colors border overflow-y-auto custom-scrollbar leading-relaxed ${inputBg}`}
          />
          <button 
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full py-3 shrink-0 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-medium transition-all hover:scale-[1.02] active:scale-95 shadow-md flex items-center justify-center gap-2"
          >
            {isLoading ? <Sparkles className="animate-spin w-5 h-5" /> : <Terminal className="w-5 h-5" />}
            {isLoading ? 'Compiling Blueprint...' : 'Generate Blueprint'}
          </button>
         </GlassCard>

         <GlassCard isDark={isDark} className="p-6 flex flex-col gap-4 w-full lg:w-1/2 flex-1 min-h-[300px]" hoverColor="hover:border-cyan-500/30">
           <label className={`text-sm font-bold uppercase tracking-wider ${isDark?'text-cyan-400':'text-cyan-600'} shrink-0`}>Python Prototype & Logic Map</label>
           <div className={`flex-1 min-h-0 w-full rounded-xl p-6 overflow-y-auto custom-scrollbar font-mono text-sm whitespace-pre-wrap leading-relaxed shadow-inner border ${isDark ? 'bg-[#0a0a0f] border-white/5 text-emerald-400' : 'bg-slate-900 border-slate-700 text-emerald-400'}`}>
            {result || "// Awaiting structural parameters. Describe a mechanic to compile code."}
          </div>
         </GlassCard>
      </div>
     </div>
  );
};

const ProfileModule = ({ email, name, isDark }) => {
  const textH = isDark ? 'text-white' : 'text-slate-800';
  const textP = isDark ? 'text-gray-400' : 'text-slate-500';
  const boxBg = isDark ? 'bg-black/20 border-white/5' : 'bg-white/60 border-white/50 shadow-sm';

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-full pb-10">
      <div className="flex items-center gap-3 shrink-0">
        <UserCircle2 className="w-8 h-8 text-purple-500" />
        <h2 className={`text-3xl font-light tracking-wide ${textH}`}>My <span className="font-semibold text-purple-500">Profile</span></h2>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 w-full min-h-[400px]">
        <GlassCard isDark={isDark} className="p-8 flex flex-col items-center justify-center gap-6 w-full lg:w-1/3 relative overflow-hidden flex-none min-h-[300px]">
           <div className="absolute top-0 right-0 p-4">
             <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-green-500 bg-green-500/10 px-3 py-1 rounded-full border border-green-500/20">
               <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> ONLINE
             </span>
           </div>
           <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 p-1 shadow-lg">
             <div className={`w-full h-full rounded-full flex items-center justify-center ${isDark ? 'bg-[#05050a]' : 'bg-white'}`}>
               <UserCircle2 className={`w-16 h-16 ${isDark ? 'text-gray-300' : 'text-slate-400'}`} />
             </div>
           </div>
           <div className="text-center">
             <h3 className={`text-2xl font-bold ${textH}`}>{name || "System Admin"}</h3>
             <p className={`font-medium text-sm mt-1 ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>{email}</p>
           </div>
        </GlassCard>

        <GlassCard isDark={isDark} className="p-8 flex flex-col gap-6 w-full lg:w-2/3 flex-1 min-h-[300px]">
           <h3 className={`text-sm font-bold uppercase tracking-wider border-b pb-2 shrink-0 ${isDark ? 'text-gray-300 border-white/10' : 'text-slate-700 border-slate-200'}`}>Core Diagnostics & Usage</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 content-start">
             <div className={`p-5 rounded-xl border ${boxBg}`}>
               <p className={`text-xs font-bold uppercase tracking-wider ${textP}`}>Security Clearance</p>
               <p className={`text-xl font-medium mt-1 ${textH}`}>Level 9 (Creator)</p>
             </div>
             <div className={`p-5 rounded-xl border ${boxBg}`}>
               <p className={`text-xs font-bold uppercase tracking-wider ${textP}`}>AI Synapse Status</p>
               <p className="text-xl font-medium text-green-500 mt-1 drop-shadow-sm">Optimal</p>
             </div>
             <div className={`p-5 rounded-xl border ${boxBg}`}>
               <p className={`text-xs font-bold uppercase tracking-wider ${textP}`}>Data Matrix</p>
               <p className={`text-xl font-medium mt-1 ${textH}`}>Synchronized</p>
             </div>
             <div className={`p-5 rounded-xl border ${boxBg}`}>
               <p className={`text-xs font-bold uppercase tracking-wider ${textP}`}>Vortex Version</p>
               <p className={`text-xl font-medium mt-1 ${textH}`}>v2.4.1.Alpha</p>
             </div>
           </div>
        </GlassCard>
      </div>
    </div>
  );
};


// --- Main Application ---

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginStep, setLoginStep] = useState('initial');
  const [userEmail, setUserEmail] = useState('');
  const [selectedAccount, setSelectedAccount] = useState({ name: '', email: '', color: '', initial: '' });
  const [activeModule, setActiveModule] = useState('core');
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [theme, setTheme] = useState('dark');

  const isDark = theme === 'dark';

  const quotes = [
    { q: "Discipline equals freedom.", s: "Build the architecture of your reality." },
    { q: "Code is digital poetry.", s: "Write logic that shapes worlds." },
    { q: "Innovation requires friction.", s: "Let the Vortex Core handle the resistance." }
  ];

  const simulateGoogleLogin = (email) => {
    setUserEmail(email);
    setLoginStep('loading');
    setTimeout(() => {
      setIsAuthenticated(true);
    }, 1500); 
  };

  useEffect(() => {
    if (!isAuthenticated) {
      const interval = setInterval(() => {
        setQuoteIndex((prev) => (prev + 1) % quotes.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, quotes.length]);

  if (!isAuthenticated) {
    return (
      <div className={`min-h-screen ${isDark ? 'bg-[#05050a] text-white' : 'bg-[#e2e8f0] text-slate-900'} flex items-center justify-center overflow-hidden font-sans transition-colors duration-500`}>
        {/* Background Gradients */}
        <div className={`absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] ${isDark ? 'bg-purple-600/20' : 'bg-purple-400/30'} rounded-full blur-[120px] mix-blend-screen pointer-events-none`}></div>
        <div className={`absolute bottom-[-20%] right-[-10%] w-[40vw] h-[40vw] ${isDark ? 'bg-blue-600/10' : 'bg-blue-400/20'} rounded-full blur-[120px] mix-blend-screen pointer-events-none`}></div>

        <GlassCard isDark={isDark} className="w-full max-w-5xl min-h-[600px] h-[80vh] max-h-[95vh] flex flex-row overflow-hidden relative z-10 m-4 shadow-2xl">
          {/* Left Column: Visual/Motivational */}
          <div className="hidden md:flex flex-1 flex-col justify-center p-12 relative overflow-hidden bg-black/50">
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')] bg-cover bg-center opacity-20 mix-blend-luminosity"></div>
            <div className="relative z-10 h-32 transition-opacity duration-1000 ease-in-out text-white">
              <h1 className="text-4xl font-light tracking-tight mb-2 drop-shadow-md">"{quotes[quoteIndex].q}"</h1>
              <p className="text-purple-400 font-medium tracking-wide drop-shadow-sm">{quotes[quoteIndex].s}</p>
            </div>
            
            <div className="absolute bottom-12 left-12 flex gap-2">
              {quotes.map((_, i) => (
                <div key={i} className={`h-1 rounded-full transition-all duration-500 ${i === quoteIndex ? 'w-8 bg-purple-500' : 'w-2 bg-white/30'}`} />
              ))}
            </div>
          </div>

          {/* Right Column: Auth */}
          <div className={`flex-1 flex flex-col items-center justify-center p-6 lg:p-12 overflow-y-auto custom-scrollbar ${isDark ? 'bg-white/[0.01]' : 'bg-white/80'}`}>
             <div className="flex flex-col items-center gap-6 w-full max-w-sm text-center py-8">
                <VortexLogo className={`w-24 h-24 mb-4 shrink-0 ${isDark ? 'text-white' : 'text-slate-900'}`} isProcessing={loginStep === 'loading'} />
                
                {loginStep === 'initial' && (
                  <>
                    <div>
                      <h2 className={`text-3xl font-light tracking-wide ${isDark ? 'text-white' : 'text-slate-900'}`}>Respawn <span className="font-bold text-purple-500">Vortex</span></h2>
                      <p className={`text-sm mt-2 font-medium ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>Initialize the Core.</p>
                    </div>
                    <button 
                      onClick={() => setLoginStep('account_select')}
                      className={`w-full flex items-center justify-center gap-3 py-3 px-4 mt-8 rounded-xl transition-all duration-300 hover:scale-[1.02] active:scale-95 border shadow-sm ${isDark ? 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-purple-500/40 text-white' : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-purple-400 text-slate-800'}`}
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      </svg>
                      <span className="font-medium">Sign in with Google</span>
                    </button>
                    
                    <button onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} className={`mt-4 text-xs font-bold uppercase tracking-widest transition-colors ${isDark ? 'text-gray-500 hover:text-white' : 'text-slate-400 hover:text-slate-800'}`}>
                      {isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
                    </button>
                  </>
                )}

                {/* Simulated Google OAuth Account Chooser */}
                {loginStep === 'account_select' && (
                  <div className={`w-full flex flex-col gap-2 animate-in zoom-in duration-300 border rounded-2xl p-6 shadow-xl ${isDark ? 'bg-[#202124] border-white/10' : 'bg-white border-slate-200'}`}>
                    <div className="flex justify-center mb-1">
                      <svg className="w-8 h-8" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      </svg>
                    </div>
                    <h3 className={`text-xl font-medium mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>Choose an account</h3>
                    <p className={`text-sm mb-4 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>to continue to Respawn Vortex</p>
                    
                    <button onClick={() => { setSelectedAccount({name: 'System Admin', email: 'system.admin@gmail.com', color: 'bg-purple-600', initial: 'S'}); setLoginStep('confirm_account'); }} className={`flex items-center gap-3 p-2 rounded-lg transition-colors text-left border-b pb-3 ${isDark ? 'hover:bg-white/5 border-white/5' : 'hover:bg-slate-50 border-slate-100'}`}>
                      <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold">S</div>
                      <div className="flex flex-col">
                        <span className={`font-medium text-sm ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>System Admin</span>
                        <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-slate-500'}`}>system.admin@gmail.com</span>
                      </div>
                    </button>
                    <button onClick={() => { setSelectedAccount({name: 'Creator Nexus', email: 'creator.nexus@gmail.com', color: 'bg-blue-600', initial: 'C'}); setLoginStep('confirm_account'); }} className={`flex items-center gap-3 p-2 rounded-lg transition-colors text-left pb-3 mt-1 ${isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50'}`}>
                      <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">C</div>
                      <div className="flex flex-col">
                        <span className={`font-medium text-sm ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>Creator Nexus</span>
                        <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-slate-500'}`}>creator.nexus@gmail.com</span>
                      </div>
                    </button>
                    
                    <button onClick={() => setLoginStep('enter_email')} className={`flex items-center gap-3 p-2 rounded-lg transition-colors text-left pb-3 mt-2 border-t pt-3 ${isDark ? 'hover:bg-white/5 border-white/5' : 'hover:bg-slate-50 border-slate-100'}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${isDark ? 'bg-white/10 text-white' : 'bg-slate-200 text-slate-700'}`}>
                        <UserCircle2 className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col">
                        <span className={`font-medium text-sm ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>Use another account</span>
                      </div>
                    </button>

                    <div className={`mt-3 pt-2 border-t text-left flex justify-between items-center ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
                       <button onClick={() => setLoginStep('initial')} className="text-xs text-blue-500 font-bold hover:text-blue-600 transition-colors">Cancel</button>
                       <span className={`text-[10px] font-medium ${isDark ? 'text-gray-600' : 'text-slate-400'}`}>English (United States)</span>
                    </div>
                  </div>
                )}

                {/* Custom Google Email Input Simulation */}
                {loginStep === 'enter_email' && (
                  <div className={`w-full flex flex-col gap-2 animate-in zoom-in duration-300 border rounded-2xl p-8 shadow-xl ${isDark ? 'bg-[#202124] border-white/10' : 'bg-white border-slate-200'}`}>
                    <div className="flex justify-center mb-2">
                      <svg className="w-8 h-8" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      </svg>
                    </div>
                    <h3 className={`text-xl font-medium mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>Sign in</h3>
                    <p className={`text-sm mb-6 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>to continue to Respawn Vortex</p>
                    
                    <input 
                      type="email" 
                      autoFocus
                      placeholder="Email or phone" 
                      value={userEmail} 
                      onChange={e => setUserEmail(e.target.value)} 
                      onKeyDown={e => {
                        if (e.key === 'Enter' && userEmail.includes('@')) {
                          setSelectedAccount({
                            name: userEmail.split('@')[0], 
                            email: userEmail, 
                            color: 'bg-emerald-600', 
                            initial: userEmail.charAt(0).toUpperCase()
                          });
                          setLoginStep('confirm_account');
                        }
                      }}
                      className={`w-full p-4 rounded-md border focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all mb-8 ${isDark ? 'bg-transparent border-gray-600 text-white' : 'bg-white border-slate-300 text-slate-900'}`} 
                    />
                    
                    <div className="flex justify-between items-center w-full">
                      <button onClick={() => setLoginStep('account_select')} className="text-sm text-blue-500 font-bold hover:text-blue-600 transition-colors">Back</button>
                      <button 
                        onClick={() => {
                          if (userEmail.includes('@')) {
                            setSelectedAccount({
                              name: userEmail.split('@')[0], 
                              email: userEmail, 
                              color: 'bg-emerald-600', 
                              initial: userEmail.charAt(0).toUpperCase()
                            });
                            setLoginStep('confirm_account');
                          }
                        }}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-md font-bold text-white transition-colors text-sm shadow-md"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}

                {/* Real Google Auth Consent Simulation */}
                {loginStep === 'confirm_account' && (
                  <div className={`w-full flex flex-col items-center gap-4 animate-in zoom-in duration-300 border rounded-2xl p-8 shadow-xl ${isDark ? 'bg-[#202124] border-white/10' : 'bg-white border-slate-200'}`}>
                     <div className={`w-16 h-16 rounded-full ${selectedAccount.color} text-white flex items-center justify-center text-2xl font-bold shadow-lg`}>
                       {selectedAccount.initial}
                     </div>
                     <div className="text-center">
                       <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{selectedAccount.name}</h3>
                       <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>{selectedAccount.email}</p>
                     </div>
                     <p className={`text-xs mt-2 text-center px-4 leading-relaxed ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                       To continue, Google will share your name, email address, and profile picture with Respawn Vortex.
                     </p>
                     
                     <div className="w-full flex gap-3 mt-6">
                       <button onClick={() => setLoginStep('account_select')} className={`flex-1 py-3 rounded-xl border transition-colors font-bold ${isDark ? 'border-white/10 text-gray-300 hover:bg-white/5' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>Cancel</button>
                       <button onClick={() => simulateGoogleLogin(selectedAccount.email)} className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors shadow-lg shadow-blue-500/30">Continue</button>
                     </div>
                  </div>
                )}

                {loginStep === 'loading' && (
                  <div className="w-full flex flex-col items-center mt-8 gap-3 animate-in fade-in">
                    <Sparkles className="w-6 h-6 text-purple-500 animate-spin" />
                    <span className={`text-sm font-bold tracking-widest uppercase ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>Authenticating Identity...</span>
                  </div>
                )}
             </div>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? 'bg-[#05050a] text-white' : 'bg-[#e2e8f0] text-slate-900'} flex overflow-hidden font-sans selection:bg-purple-500/30 transition-colors duration-500`}>
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.15)'}; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: ${isDark ? 'rgba(168, 85, 247, 0.5)' : 'rgba(168, 85, 247, 0.8)'}; }
      `}} />

      {/* OS Background Orbs */}
      <div className={`absolute top-[-10%] left-[-5%] w-[40vw] h-[40vw] ${isDark ? 'bg-purple-600/10' : 'bg-purple-400/20'} rounded-full blur-[100px] pointer-events-none mix-blend-screen transition-colors duration-500`}></div>
      <div className={`absolute bottom-[-10%] right-[-5%] w-[30vw] h-[30vw] ${isDark ? 'bg-blue-600/10' : 'bg-blue-400/20'} rounded-full blur-[100px] pointer-events-none mix-blend-screen transition-colors duration-500`}></div>

      {/* Sidebar (Taskbar feel) */}
      <nav className={`w-20 lg:w-64 border-r ${isDark ? 'border-white/5 bg-white/[0.01]' : 'border-white/40 bg-white/40'} backdrop-blur-2xl flex flex-col z-20 relative shadow-[5px_0_30px_rgba(0,0,0,0.05)] transition-colors duration-500`}>
        <div className="p-6 flex items-center gap-3 mb-4 shrink-0">
          <VortexLogo className={`w-10 h-10 ${isDark ? 'text-white' : 'text-slate-900'}`} />
          <h1 className="text-xl font-light tracking-wide hidden lg:block">Respawn<span className="font-bold text-purple-500">Vortex</span></h1>
        </div>

        {/* Welcome Section */}
        {selectedAccount.name && (
          <div className="hidden lg:block px-6 mb-6 shrink-0">
            <p className={`text-[10px] uppercase tracking-widest font-bold mb-1 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>Welcome Back,</p>
            <p className={`text-sm font-bold truncate ${isDark ? 'text-white' : 'text-slate-800'}`}>{selectedAccount.name}</p>
          </div>
        )}

        <div className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          {[
            { id: 'core', icon: Brain, label: 'Vortex Core', colorClass: 'text-purple-500', activeBg: isDark ? 'bg-purple-600/20' : 'bg-purple-100', activeBorder: isDark ? 'border-purple-500/30' : 'border-purple-300', shadow: isDark ? 'shadow-[0_0_15px_rgba(168,85,247,0.15)]' : 'shadow-sm' },
            { id: 'creator', icon: MonitorPlay, label: 'Creator Nexus', colorClass: 'text-blue-500', activeBg: isDark ? 'bg-blue-600/20' : 'bg-blue-100', activeBorder: isDark ? 'border-blue-500/30' : 'border-blue-300', shadow: isDark ? 'shadow-[0_0_15px_rgba(59,130,246,0.15)]' : 'shadow-sm' },
            { id: 'trade', icon: ShoppingCart, label: 'Trade Matrix', colorClass: 'text-emerald-500', activeBg: isDark ? 'bg-emerald-600/20' : 'bg-emerald-100', activeBorder: isDark ? 'border-emerald-500/30' : 'border-emerald-300', shadow: isDark ? 'shadow-[0_0_15px_rgba(16,185,129,0.15)]' : 'shadow-sm' },
            { id: 'silicon', icon: Cpu, label: 'Silicon Forge', colorClass: 'text-orange-500', activeBg: isDark ? 'bg-orange-600/20' : 'bg-orange-100', activeBorder: isDark ? 'border-orange-500/30' : 'border-orange-300', shadow: isDark ? 'shadow-[0_0_15px_rgba(249,115,22,0.15)]' : 'shadow-sm' },
            { id: 'narrative', icon: Bot, label: 'Mythos Engine', colorClass: 'text-pink-500', activeBg: isDark ? 'bg-pink-600/20' : 'bg-pink-100', activeBorder: isDark ? 'border-pink-500/30' : 'border-pink-300', shadow: isDark ? 'shadow-[0_0_15px_rgba(236,72,153,0.15)]' : 'shadow-sm' },
            { id: 'mechanics', icon: Terminal, label: 'Protocol Forge', colorClass: 'text-cyan-500', activeBg: isDark ? 'bg-cyan-600/20' : 'bg-cyan-100', activeBorder: isDark ? 'border-cyan-500/30' : 'border-cyan-300', shadow: isDark ? 'shadow-[0_0_15px_rgba(6,182,212,0.15)]' : 'shadow-sm' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveModule(item.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group ${
                activeModule === item.id 
                  ? `${item.activeBg} border ${item.activeBorder} ${item.shadow}` 
                  : `border border-transparent ${isDark ? 'hover:bg-white/5' : 'hover:bg-white/50'}`
              }`}
            >
              {/* Permanent Theme Colors for Icons */}
              <item.icon className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${item.colorClass} ${activeModule === item.id ? 'animate-pulse drop-shadow-md' : 'opacity-90'}`} />
              <span className={`font-bold hidden lg:block ${activeModule === item.id ? (isDark ? 'text-white' : 'text-slate-900') : (isDark ? 'text-gray-400' : 'text-slate-600')}`}>{item.label}</span>
              {activeModule === item.id && <ChevronRight className={`w-4 h-4 ml-auto hidden lg:block ${item.colorClass}`} />}
            </button>
          ))}
        </div>

        <div className={`p-4 mt-auto border-t flex flex-col gap-2 shrink-0 ${isDark ? 'border-white/5' : 'border-white/40'}`}>
          <button 
            onClick={() => setActiveModule('profile')}
            className={`w-full flex items-center justify-center lg:justify-start gap-3 p-3 rounded-xl transition-colors group ${activeModule === 'profile' ? (isDark ? 'bg-white/10 text-purple-400' : 'bg-white/80 text-purple-600') : (isDark ? 'text-gray-400 hover:bg-white/5' : 'text-slate-600 hover:bg-white/50')}`}
          >
            <UserCircle2 className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${activeModule === 'profile' ? 'text-purple-500 animate-pulse' : 'text-purple-400 opacity-80'}`} />
            <span className="font-bold hidden lg:block">My Profile</span>
          </button>

          {/* Theme Toggle Button */}
          <button 
            onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
            className={`w-full flex items-center justify-center lg:justify-start gap-3 p-3 rounded-xl transition-colors group ${isDark ? 'text-gray-400 hover:bg-white/5' : 'text-slate-600 hover:bg-white/50'}`}
          >
            {isDark 
              ? <Sun className="w-5 h-5 transition-transform duration-300 group-hover:rotate-90 text-yellow-500 opacity-80" /> 
              : <Moon className="w-5 h-5 transition-transform duration-300 group-hover:-rotate-12 text-indigo-500 opacity-80" />
            }
            <span className="font-bold hidden lg:block">{isDark ? 'Light Theme' : 'Dark Theme'}</span>
          </button>

          <button 
            onClick={() => {
              setIsAuthenticated(false);
              setLoginStep('initial');
              setUserEmail('');
            }}
            className={`w-full flex items-center justify-center lg:justify-start gap-3 p-3 rounded-xl transition-colors ${isDark ? 'text-gray-400 hover:bg-red-500/10 hover:text-red-400' : 'text-slate-600 hover:bg-red-50 hover:text-red-600'}`}
          >
            <LogOut className="w-5 h-5 opacity-80" />
            <span className="font-bold hidden lg:block">Disengage</span>
          </button>
        </div>
      </nav>

      {/* Main Workspace */}
      <main className="flex-1 p-6 lg:p-10 h-screen overflow-y-auto custom-scrollbar relative z-10 flex flex-col">
        {activeModule === 'core' && <CoreModule isDark={isDark} />}
        {activeModule === 'creator' && <CreatorNexusModule isDark={isDark} />}
        {activeModule === 'trade' && <TradeMatrixModule isDark={isDark} />}
        {activeModule === 'silicon' && <SiliconForgeModule isDark={isDark} />}
        {activeModule === 'narrative' && <MythosEngineModule isDark={isDark} />}
        {activeModule === 'mechanics' && <ProtocolForgeModule isDark={isDark} />}
        {activeModule === 'profile' && <ProfileModule isDark={isDark} email={userEmail || selectedAccount.email} name={selectedAccount.name} />}
      </main>
    </div>
  );
}