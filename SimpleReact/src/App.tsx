import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  CloudSun, 
  PieChart as ChartIcon, 
  CheckSquare, 
  RefreshCw,
  Info,
  ChevronRight
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

// Nous définissons ici les composants que l'IA peut "appeler"
const COMPONENTS = {
  WEATHER_CARD: 'WeatherCard',
  DATA_CHART: 'DataChart',
  TASK_LIST: 'TaskList',
  INFO_BANNER: 'InfoBanner'
};


// 1. Widget Météo Dynamique
const WeatherCard = ({ location, temp, condition, humidity }) => (
  <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow-lg border border-blue-400 w-full max-w-sm animate-in fade-in slide-in-from-bottom-4">
    <div className="flex justify-between items-start">
      <div>
        <h3 className="text-2xl font-bold">{location}</h3>
        <p className="text-blue-100 capitalize">{condition}</p>
      </div>
      <CloudSun size={40} className="text-yellow-300" />
    </div>
    <div className="mt-8 flex items-baseline">
      <span className="text-6xl font-extrabold">{temp}°</span>
      <span className="ml-2 text-xl text-blue-100">C</span>
    </div>
    <div className="mt-4 pt-4 border-t border-blue-400/50 flex justify-between text-sm">
      <span>Humidité: {humidity}%</span>
      <span>Vitesse vent: 12km/h</span>
    </div>
  </div>
);

// 2. Widget Graphique de Données
const DataChart = ({ title, data, type = 'area' }) => (
  <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm w-full h-64 animate-in fade-in zoom-in-95">
    <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
      <ChartIcon size={16} className="text-indigo-500" />
      {title}
    </h3>
    <ResponsiveContainer width="100%" height="80%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="name" hide />
        <YAxis hide />
        <Tooltip 
          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
        />
        <Area type="monotone" dataKey="value" stroke="#6366f1" fillOpacity={1} fill="url(#colorValue)" />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

// 3. Widget Liste de Tâches Interactive
const TaskList = ({ title, tasks }) => (
  <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 w-full max-w-md">
    <div className="flex items-center gap-2 mb-4">
      <CheckSquare size={18} className="text-emerald-500" />
      <h3 className="font-bold text-slate-800 dark:text-slate-100">{title}</h3>
    </div>
    <div className="space-y-2">
      {tasks.map((task, i) => (
        <div key={i} className="flex items-center gap-3 p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm transition-all hover:translate-x-1">
          <div className="w-5 h-5 rounded-full border-2 border-slate-200 dark:border-slate-600 flex-shrink-0" />
          <span className="text-sm text-slate-600 dark:text-slate-300">{task}</span>
        </div>
      ))}
    </div>
  </div>
);

const GenUIRenderer = ({ payload }) => {
  if (!payload || payload.type !== 'component') return null;

  switch (payload.componentName) {
    case COMPONENTS.WEATHER_CARD:
      return <WeatherCard {...payload.props} />;
    case COMPONENTS.DATA_CHART:
      return <DataChart {...payload.props} />;
    case COMPONENTS.TASK_LIST:
      return <TaskList {...payload.props} />;
    case COMPONENTS.INFO_BANNER:
      return (
        <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-xl flex gap-3 animate-in fade-in">
          <Info className="text-amber-500 shrink-0" />
          <p className="text-sm text-amber-800">{payload.props.text}</p>
        </div>
      );
    default:
      return <p className="italic text-xs text-slate-400">Composant inconnu: {payload.componentName}</p>;
  }
};

export default function App() {
  const [messages, setMessages] = useState([
    { 
      role: 'assistant', 
      content: "Bonjour ! Je suis une IA 'Generative UI'. Je peux vous répondre avec du texte, mais aussi avec des composants interactifs. Essayez de me demander la météo à Paris, un graphique de croissance, ou un plan d'action.",
      type: 'text'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const callGemini = async (userQuery) => {
    setIsLoading(true);
    const apiKey = "AIzaSyCAW6cpFyD6jTH3gBIObIyT7xOKPNkDgWs";
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

    const systemPrompt = `
      Tu es une IA Generative UI. Ta mission est de répondre aux utilisateurs en utilisant soit du texte, soit des composants UI structurés en JSON.
      
      IMPORTANT : Tu dois TOUJOURS répondre au format JSON strict suivant :
      {
        "type": "text" | "component",
        "content": "Ton message textuel ici (obligatoire si type est text)",
        "componentName": "WeatherCard" | "DataChart" | "TaskList" | "InfoBanner" (si type est component),
        "props": { ... les propriétés nécessaires au composant ... }
      }

      COMPOSANTS DISPONIBLES :
      1. WeatherCard : props { location, temp, condition, humidity }
      2. DataChart : props { title, data: [{name: string, value: number}], type: 'area' }
      3. TaskList : props { title, tasks: string[] }
      4. InfoBanner : props { text }

      Si l'utilisateur demande quelque chose qui peut être visualisé (météo, stats, listes), utilise un composant. Sinon, utilise du texte simple.
    `;

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `System context: ${systemPrompt}\nUser: ${userQuery}` }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      });

      const data = await response.json();
      const result = JSON.parse(data.candidates[0].content.parts[0].text);
      
      setMessages(prev => [...prev, { ...result, role: 'assistant' }]);
    } catch (error) {
      console.error("Erreur API:", error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        type: 'text', 
        content: "Désolé, j'ai rencontré une erreur technique en générant l'interface." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user', content: input, type: 'text' };
    setMessages(prev => [...prev, userMessage]);
    const query = input;
    setInput('');
    callGemini(query);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100">
      {/* Header */}
      <header className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Sparkles size={20} />
          </div>
          <div>
            <h1 className="font-bold leading-none">GenUI Dojo</h1>
            <span className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider">Dynamic Interface Engine</span>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-medium text-slate-500">Live API</span>
        </div>
      </header>

      {/* Chat Area */}
      <main 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 max-w-3xl mx-auto w-full scroll-smooth"
      >
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-in fade-in slide-in-from-bottom-2 duration-300`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
              msg.role === 'user' 
                ? 'bg-slate-200 text-slate-600' 
                : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30'
            }`}>
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>

            {/* Message Bubble */}
            <div className={`max-w-[85%] space-y-2 ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
              {msg.type === 'text' && (
                <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-tr-none' 
                    : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-tl-none'
                }`}>
                  {msg.content}
                </div>
              )}
              
              {/* GenUI Component Rendering */}
              {msg.type === 'component' && (
                <div className="w-full">
                  {msg.content && (
                    <p className="text-sm text-slate-500 mb-3 italic">"{msg.content}"</p>
                  )}
                  <GenUIRenderer payload={msg} />
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="space-y-2 w-full max-w-sm">
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
              <div className="h-32 bg-slate-100 dark:bg-slate-900 rounded-2xl w-full" />
            </div>
          </div>
        )}
      </main>

      {/* Input Area */}
      <footer className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <form 
          onSubmit={handleSubmit}
          className="max-w-3xl mx-auto relative flex items-center"
        >
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Demandez la météo, un graphique de stats..."
            className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl py-4 pl-5 pr-14 focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white"
          />
          <button 
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 p-2.5 rounded-xl bg-indigo-600 text-white disabled:bg-slate-300 dark:disabled:bg-slate-700 transition-colors shadow-md shadow-indigo-500/20"
          >
            {isLoading ? <RefreshCw size={20} className="animate-spin" /> : <Send size={20} />}
          </button>
        </form>
        <p className="text-[10px] text-center text-slate-400 mt-3 flex items-center justify-center gap-1">
          Appuyez sur <kbd className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">Entrée</kbd> pour envoyer • Powered by Gemini GenUI
        </p>
      </footer>
    </div>
  );
}