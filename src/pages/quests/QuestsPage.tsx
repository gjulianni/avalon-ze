import React, { useState, useEffect } from 'react';
import { Plus, Swords, Coins, X, Clock, Play, LucideCheck, UserCircle, Target, Star, Heart, Skull, Shield, Filter, Loader2, HelpCircle } from 'lucide-react';
import Nav from '../../components/nav/Nav';
import Footer from '../../components/footer/Footer';
import { getAuthHeaders, useAuth } from '../../contexts/AuthContext';
import QuestsLoadingScreen from '../../components/loading/LoadingScreen';
import toast from 'react-hot-toast';

// Tipagens...
interface Quest {
  id: number;
  title: string;
  description: string;
  type: string;
  targetValue: number;
  rewardCredits: number | null;
  rewardItem: string | null;
  expiresAt: string | null;
}

interface PlayerProgress {
  id: number;
  questId: number;
  progress: number;
  status: string;
}

const INITIAL_FORM_STATE = {
  title: '',
  description: '',
  type: 'ZOMBIE_DAMAGE',
  targetValue: '',
  eventName: 'player_hurt',
  useridField: 'attacker',
  rewardCredits: '',
  rewardItem: '',
  duration: 'DAILY',
  restrictedMaps: '',
  customExpiresAt: '',
};

interface PlayerStats {
  zombieDamage: number;
  bossDamage: number;
  playtimeMinutes: number;
  zombieTankDamage: number;
  humansInfected: number;
  roundsSurvived: number;
}

const FILTER_OPTIONS = [
  { id: 'ALL', label: 'Todas as Missões', types: [] },
  { id: 'COMBAT', label: 'Combate', types: ['ZOMBIE_DAMAGE', 'BOSS_DAMAGE'] },
  { id: 'ZOMBIE', label: 'Horda Zumbi', types: ['ZOMBIE_TANK', 'ZOMBIE_INFECT'] },
  { id: 'SURVIVAL', label: 'Sobrevivência', types: ['ROUNDS_SURVIVED'] },
  { id: 'GENERAL', label: 'Gerais', types: ['PLAYTIME'] }
];
export default function QuestsPage() {
  const [quests, setQuests] = useState<Quest[]>([]);
 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [playerProgress, setPlayerProgress] = useState<PlayerProgress[]>([]);
  
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [showServerHelp, setShowServerHelp] = useState(false);


  const { user, loading: authLoading, isAdmin } = useAuth();

  const fetchPlayerStats = async (userSteamId: string) => {
  try {
    const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/quests/stats/${userSteamId}`, {
      credentials: 'include',
      headers: {
        ...getAuthHeaders() 
      }
    });
    const data = await res.json();
    if (data.success) setStats(data.data);
  } catch (error) { console.error("Erro ao buscar stats:", error); } 
};

  const getQuestIcon = (type: any) => {
  switch (type) {
    case 'ZOMBIE_DAMAGE': return <Swords className="w-6 h-6" />;
    case 'BOSS_DAMAGE': return <Target className="w-6 h-6" />;
    case 'PLAYTIME': return <Clock className="w-6 h-6" />;
    case 'ZOMBIE_TANK': return <Shield className="w-6 h-6" />; // NOVO
    case 'ZOMBIE_INFECT': return <Skull className="w-6 h-6" />; // NOVO
    case 'ROUNDS_SURVIVED': return <Heart className="w-6 h-6" />; // NOVO
    default: return <Star className="w-6 h-6" />;
  }
};

  const getTimeRemaining = (expiryDate: string | null) => {
    if (!expiryDate) return "Permanente";
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diff = expiry.getTime() - now.getTime();
    
    if (diff <= 0) return "Expirada";
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    
   if (days > 0) {
    return `${days}d ${hours}h restantes`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m restantes`;
  }
  
  return `${minutes} minutos restantes`;
}

  const fetchQuests = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/quests/active`);
      const data = await res.json();
      if (data.success) setQuests(data.data);
    } catch (error) { console.error(error); } 
  };

 

  const fetchProgress = async (userSteamId: string) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/quests/progress/${userSteamId}`);
      const data = await res.json();
      if (data.success) setPlayerProgress(data.data);
    } catch (error) { console.error(error); }
  };
useEffect(() => {

  if (authLoading) return;

  const loadInitialData = async () => {
    try {
      if (user?.steamid) {
        await Promise.all([
          fetchQuests(),
          fetchPlayerStats(user.steamid),
          fetchProgress(user.steamid) 
        ]);
      } else {
        await fetchQuests();
      }
    } catch (error) {
      console.error("Erro no carregamento mestre:", error);
    } finally {
      setLoading(false); 
    }
  };

  loadInitialData();

  if (user?.steamid) {
    const intervalId = setInterval(() => {
      fetchProgress(user.steamid);
      fetchPlayerStats(user.steamid); 
    }, 10000); 
    
    return () => clearInterval(intervalId);
  }

}, [user?.steamid, authLoading]);

  const handleCreateQuest = async (e: React.FormEvent) => {
    e.preventDefault();

    let questConditions = [];

    if (formData.type === 'ZOMBIE_DAMAGE') {
      questConditions.push(
        { field: "userid", value: "t" },
        { field: "attacker", value: "ct" }
      );
    }
    
    if (formData.restrictedMaps && formData.restrictedMaps.trim() !== '') {
      questConditions.push({
        field: 'map',
        value: formData.restrictedMaps.trim()
      });
    }

    const payload = {
      ...formData,
      targetValue: Number(formData.targetValue),
      rewardCredits: Number(formData.rewardCredits),
      rewardItem: formData.rewardItem || null,
      conditions: questConditions
    };

    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/quests/create`, {
        method: 'POST',
        headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeaders() 
      },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        setFormData(INITIAL_FORM_STATE);
        fetchQuests();
      } else alert("Erro: " + data.error);
    } catch (error) { console.error(error); }
  };

  const handleStartQuest = async (questId: number) => {

    if(!user?.steamid) return;
    setActionLoading(questId);
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/quests/start`, {
        method: 'POST',
        headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeaders() 
      },
        credentials: 'include',
        body: JSON.stringify({ questId })
      });
      const data = await res.json();
      if (data.success) fetchProgress(user?.steamid);
      else toast.error(data.error);
    } catch (error) {}
    setActionLoading(null);
  };

const handleClaim = async (playerQuestId: number) => {
    if(!user?.steamid) return;
    
    setActionLoading(playerQuestId); 
    
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/quests/claim`, {
        method: 'POST',
        headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeaders() 
      },
        credentials: 'include',
        body: JSON.stringify({ playerQuestId })
      });
      
      const data = await res.json();
      
      if (data.success) {
        toast.success("Prêmio solicitado! Entre no servidor para receber.");
        fetchProgress(user.steamid); 
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      toast.error("Erro ao conectar com o servidor.");
    } finally {
      setActionLoading(null); 
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center text-avalon-cyan relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern pointer-events-none opacity-50" />
        <Loader2 className="w-12 h-12 animate-spin mb-4 relative z-10" />
        <p className="text-sm font-bold uppercase tracking-widest relative z-10">Autenticando Conexão...</p>
      </div>
    );
  }

  if (loading) {
    return <QuestsLoadingScreen />;
  }

  const activeFilterData = FILTER_OPTIONS.find(f => f.id === activeFilter);

  const filteredQuests = activeFilter === 'ALL' 
    ? quests 
    : quests.filter(quest => activeFilterData?.types.includes(quest.type));

    const sortedQuests = [...filteredQuests].sort((a, b) => {
  
    const isAEvent = a.rewardItem !== null ? -1 : 0;
    const isBEvent = b.rewardItem !== null ? -1 : 0;
    
    if (isAEvent !== isBEvent) return isAEvent - isBEvent;

    const timeA = a.expiresAt ? new Date(a.expiresAt).getTime() : Infinity;
    const timeB = b.expiresAt ? new Date(b.expiresAt).getTime() : Infinity;

    return timeA - timeB;
  });

  return (
    <>
    <Nav />
    <div className="relative min-h-screen bg-[#0a0a0a] text-white p-4 md:p-8 font-sans overflow-hidden">
      <div className="absolute inset-0 grid-pattern pointer-events-none opacity-50" />
      <div className="absolute inset-0 noise-overlay pointer-events-none" />
        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8 items-start mt-20">
          
          {/* ========================================== */}
          {/* COLUNA 1: SIDEBAR DE STATS (Esquerda)        */}
          {/* ========================================== */}
          <aside className="space-y-6 sticky top-32">
            <div className="bg-zinc-900/40 border border-zinc-800 p-6 backdrop-blur-md relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                <UserCircle className="w-16 h-16" />
              </div>
              
              <h2 className="text-sm font-black uppercase tracking-widest text-avalon-cyan mb-8 flex items-center gap-2">
                <div className="w-1 h-4 bg-avalon-cyan" /> Suas estatísticas
              </h2>

              <div className="space-y-4">
                <StatRow icon={<Swords className="w-4 h-4" />} label="Dano em Zumbis" value={stats?.zombieDamage} color="text-zinc-100" />
                <StatRow icon={<Target className="w-4 h-4" />} label="Dano em Bosses" value={stats?.bossDamage} color="text-zinc-100" />
                <StatRow icon={<Shield className="w-4 h-4" />} label="Dano Tankado" value={stats?.zombieTankDamage} color="text-zinc-100" />
                <StatRow icon={<Skull className="w-4 h-4" />} label="Infecções" value={stats?.humansInfected} color="text-zinc-100" />
                <StatRow icon={<Heart className="w-4 h-4" />} label="Fugas com Sucesso" value={stats?.roundsSurvived} color="text-zinc-100" />
                <StatRow icon={<Clock className="w-4 h-4" />} label="Tempo de Jogo" value={`${stats?.playtimeMinutes} min`} color="text-zinc-100" />
                 <div className="">
          {isAdmin && (
            <button onClick={() => setIsModalOpen(true)} className="bg-avalon-cyan text-black font-black px-6 py-3 transition-all skew-x-[-10deg] hover:scale-105 flex items-center gap-2 uppercase text-sm shadow-[4px_4px_0px_rgba(255,255,255,0.1)]">
              <Plus className="w-5 h-5 skew-x-[10deg]" /> <span className="skew-x-[10deg]">Nova Missão</span>
            </button>
          )}
        </div>
              </div>
            </div>
          </aside>
          {/* ========================================== */}
          {/* COLUNA 2: FILTROS E MISSÕES (Direita)        */}
          {/* ========================================== */}
          <main className="min-w-0 flex flex-col mt-8">
            
            {/* BARRA DE FILTROS */}
            <div className="overflow-x-auto pb-4 scrollbar-hide">        
              <div className="flex items-center gap-4 w-max">          
                <div className="flex items-center justify-center p-2 bg-zinc-900 border border-zinc-800 text-zinc-500 mr-2">    
                  <Filter className="w-4 h-4" />
                </div>
                {FILTER_OPTIONS.map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all border whitespace-nowrap ${
                      activeFilter === filter.id 
                        ? 'bg-avalon-cyan text-black border-avalon-cyan shadow-[0_0_15px_rgba(91,200,232,0.3)]' 
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-white'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
            {/* LISTA DE MISSÕES EMPILHADAS */}
            {sortedQuests.length === 0 ? (
              <div className="text-center py-20 bg-zinc-900/50 border border-zinc-800 border-dashed">
                <Star className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-zinc-500 uppercase tracking-widest">Nenhuma Missão Encontrada</h3>
                <p className="text-sm text-zinc-600 mt-2">Não há missões ativas para esta categoria no momento.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {sortedQuests.map((quest) => {
                  const timeLeft = getTimeRemaining(quest.expiresAt);
                  const isExpiringSoon = timeLeft.includes('h') && !timeLeft.includes('d');
                  const myProgress = playerProgress.find(p => p.questId === quest.id);
                  const percentage = myProgress 
    ? (myProgress.progress >= quest.targetValue 
        ? 100 
        : Math.floor((myProgress.progress / quest.targetValue) * 100)) 
    : 0;
    const isEvent = quest.rewardItem !== null ;
                  
                  return (
                    <div key={quest.id} className="relative group pt-1 mt-2">
                     {/* TAG DE EVENTO ESTÁTICA */}
                     {isEvent && (
                        <div className="absolute -top-2 left-4 bg-avalon-cyan border border-avalon-glow/50 text-avalon-black text-[10px] font-black tracking-[0.2em] uppercase px-3 py-1 rounded shadow-[0_0_15px_rgba(91,200,232,0.4)] z-10">
                          ★ Evento ★
                        </div>
                      )}

                      {/* CARD PRINCIPAL COM EFEITO FADE AVALON-CYAN NA ESQUERDA */}
                      <div className={`relative z-0 p-5 flex flex-col md:flex-row gap-6 md:items-center transition-all backdrop-blur-sm overflow-hidden rounded border
                        ${isEvent 
                          ? 'bg-zinc-900/60 border-l-4 border-l-avalon-cyan border-avalon-cyan/20 shadow-[0_0_25px_rgba(91,200,232,0.05)] after:absolute after:inset-0 after:w-[80%] after:bg-gradient-to-r after:from-avalon-cyan/10 after:to-transparent after:z-[-1]' 
                          : 'bg-zinc-900/60 border-l-4 border-l-transparent hover:border-l-avalon-cyan border border-zinc-800'
                        }`}
                      >
                        
                        {/* 1. SEÇÃO ESQUERDA: Info da Missão */}
                        <div className="flex items-start gap-4 flex-1 lg:w-1/2 w-full mt-2 md:mt-0 relative z-10">
                          <div className={`p-3 border shrink-0 
                            ${myProgress ? 'bg-avalon-cyan/10 border-avalon-cyan/30 text-avalon-cyan' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}
                            ${isEvent && !myProgress ? 'bg-avalon-cyan/10 border-avalon-cyan/30 text-avalon-cyan shadow-[0_0_10px_rgba(91,200,232,0.2)]' : ''}`
                          }>
                            {getQuestIcon(quest.type)}
                          </div>
                          
                          <div className="flex flex-col w-full">
                            <h3 className={`text-xl font-black uppercase italic tracking-tight 
                              ${isEvent ? 'text-purple pglow-text' : 'text-zinc-100'}`
                            }>
                              {quest.title} 
                            </h3>
                            
                            <p className="text-zinc-400 text-sm mt-1 leading-relaxed">
                              {quest.description
                                  .replace('{TARGET}', quest.targetValue.toLocaleString('pt-BR'))
                                  .replace('{REWARD}', quest.rewardCredits ? `${quest.rewardCredits.toLocaleString('pt-BR')} CR` : '0')
                              }
                            </p>

                            <div className="flex flex-wrap items-center gap-2 mt-3">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-950 border border-zinc-800/80 text-xs font-mono text-zinc-300 shadow-inner">
                                <Target className={`w-3.5 h-3.5 text-avalon-cyan`} />
                                Meta: 
                                {quest.type === 'ZOMBIE_DAMAGE' && ` ${quest.targetValue.toLocaleString('pt-BR')} de Dano`}
                                {quest.type === 'BOSS_DAMAGE' && ` ${quest.targetValue.toLocaleString('pt-BR')} Hits`}
                                {quest.type === 'PLAYTIME' && ` ${quest.targetValue.toLocaleString('pt-BR')} Minutos`}
                                {quest.type === 'ZOMBIE_TANK' && ` ${quest.targetValue.toLocaleString('pt-BR')} Dano Absorvido`}
                                {quest.type === 'ZOMBIE_INFECT' && ` ${quest.targetValue.toLocaleString('pt-BR')} Infecções`}
                                {quest.type === 'ROUNDS_SURVIVED' && ` ${quest.targetValue.toLocaleString('pt-BR')} Rounds Ganhos (CT)`}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* 2. SEÇÃO CENTRAL: Timer e Progresso (Width Reduzido com lg:w-1/4) */}
                        <div className="lg:w-1/4 w-full md:px-6 md:border-x border-zinc-800/50 flex flex-col justify-center py-2 md:py-0 relative z-10 shrink-0">
                          <div className="flex justify-between items-end mb-2">
                            <span className={`text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 
                              ${isEvent ? 'text-avalon-cyan' : (isExpiringSoon ? 'text-red-400' : 'text-zinc-500')}`
                            }>
                              <Clock className="w-3 h-3"/> {timeLeft}
                            </span>
                            {myProgress && (
                              <span className="text-xs font-mono text-avalon-cyan font-bold">
                                {myProgress.progress.toLocaleString('pt-BR')} <span className="text-zinc-600">/ {quest.targetValue.toLocaleString('pt-BR')}</span>
                              </span>
                            )}
                          </div>
                          
                          {myProgress ? (
                            <div className="w-full bg-zinc-950 h-2 border border-zinc-800/50 relative overflow-hidden">
                              <div className={`h-full transition-all duration-700 ${isEvent ? 'bg-gradient-to-r from-avalon-cyan to-avalon-glow shadow-[0_0_15px_rgba(91,200,232,0.4)]' : 'bg-avalon-cyan shadow-[0_0_10px_rgba(91,200,232,0.3)]'}`} style={{ width: `${percentage}%` }} />
                            </div>
                          ) : (
                            <div className="w-full bg-zinc-950/50 h-2 border border-zinc-800 border-dashed" />
                          )}
                        </div>

                        {/* 3. SEÇÃO DIREITA: Recompensa e Ação (Width Fixado e Alinhado) */}
                        <div className="lg:w-1/4 w-full shrink-0 flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-3 relative z-10">
                          <div className="flex flex-col items-end gap-1">
                            <div className={`flex items-center gap-1.5 font-mono font-bold px-3 py-1.5 border text-sm transition-colors duration-300 ${
                              myProgress?.status === 'CLAIMED'
                                ? 'text-zinc-500 bg-zinc-800/40 border-zinc-700/50' 
                                : 'text-green-400 bg-green-500/5 border-green-500/20' 
                            }`}>
                              <Coins className="w-4 h-4" /> {quest.rewardCredits?.toLocaleString('pt-BR')} CR
                            </div>

                            {isEvent && (
                              <div className="text-[9px] font-mono font-bold uppercase text-purple-400 border border-purple-500/30 bg-purple-500/10 px-2 py-0.5 mt-1 rounded">
                                + Item Exclusivo!
                              </div>
                            )}
                          </div>
                          
                          {!myProgress ? (
                            <button 
                              onClick={() => handleStartQuest(quest.id)}
                              disabled={actionLoading === quest.id} 
                              className={`w-full md:w-auto font-bold py-2 px-6 uppercase text-[10px] tracking-[0.2em] border transition-all flex items-center justify-center gap-2 ${
                                actionLoading === quest.id 
                                  ? 'bg-zinc-800 border-zinc-700 text-zinc-500 cursor-not-allowed' 
                                  : 'bg-zinc-800 hover:bg-avalon-cyan hover:text-black hover:border-avalon-cyan text-zinc-300 border-zinc-700'
                              }`}
                            >
                              {actionLoading === quest.id ? (
                                <><Loader2 className="w-3 h-3 animate-spin" /> Processando</>
                              ) : (
                                <><Play className="w-3 h-3" /> Iniciar missão</>
                              )}
                            </button>
                          ) : myProgress.status === 'COMPLETED' ? (
                            <button 
                              onClick={() => handleClaim(myProgress.id)}
                              disabled={actionLoading === quest.id}
                              className={`w-full md:w-auto font-black py-2 px-6 uppercase text-[10px] tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${
                                actionLoading === quest.id
                                  ? 'bg-green-500/50 text-black/50 cursor-not-allowed'
                                  : 'bg-green-500 hover:bg-green-400 text-black shadow-[0_0_15px_rgba(34,197,94,0.3)] animate-pulse'
                              }`}
                            >
                              {actionLoading === quest.id ? (
                                <><Loader2 className="w-3 h-3 animate-spin" /> Processando...</>
                              ) : (
                                'Resgatar Prêmio'
                              )}
                            </button>
                          ) : myProgress.status === 'PENDING_DELIVERY' ? (
                            <span className="w-full md:w-auto text-center md:text-right text-[10px] text-yellow-500 uppercase font-bold py-2 tracking-widest animate-pulse flex items-center justify-center md:justify-end gap-1">
                              <Clock className="w-3 h-3" /> Enviando ao CS:GO...
                            </span>
                          ) : myProgress.status === 'CLAIMED' ? (
                            <span className="w-full md:w-auto text-center md:text-right text-[12px] text-zinc-200 uppercase font-black py-2 tracking-widest flex items-center justify-center md:justify-end gap-1.5 drop-shadow-[0_0_8px_rgba(34,211,238,0.2)]">
                              <LucideCheck className="w-4 h-4 text-avalon-cyan" /> MISSÃO CONCLUÍDA!
                            </span>
                          ) : (
                            <span className="w-full md:w-auto text-center md:text-right text-[12px] text-zinc-500 uppercase font-bold py-2 tracking-widest">
                              Em Progresso ({Math.round(percentage)}%)
                            </span>
                          )}
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main> {/* FECHAMENTO DA TAG MAIN */}
        </div>
        {/* Modal de Criação de Missão */}
      {isModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={(e) => {
      if (e.target === e.currentTarget) {
        setIsModalOpen(false);
      }
    }}>
    <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-[2rem] p-8 relative shadow-2xl overflow-y-auto max-h-[90vh]">
      
      <button 
        onClick={() => setIsModalOpen(false)}
        className="absolute top-6 right-6 text-zinc-500 hover:text-white bg-zinc-800 p-2 rounded-xl transition-colors"
      >
        <X className="w-5 h-5" />
      </button>

      <h2 className="text-2xl font-black uppercase tracking-tight mb-6">Criar Nova Missão</h2>

      <form onSubmit={handleCreateQuest} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">Título da Missão</label>
            <input 
              type="text" required
              value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
              className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:border-avalon-cyan outline-none transition-colors"
              placeholder="Ex: Caçador de Zumbis"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">Tipo da missão</label>
            <select 
              value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}
              className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:border-avalon-cyan outline-none appearance-none"
            >
              <option value="ZOMBIE_DAMAGE">Dano em Zumbis</option>
              <option value="BOSS_DAMAGE">Dano em Boss</option>
              <option value="PLAYTIME">Tempo Jogado</option>
              <option value="ZOMBIE_INFECT">Infecções em Humanos</option>
              <option value="ZOMBIE_TANK">Dano Recebido</option>
              <option value="ROUNDS_SURVIVED">Rounds Ganhos</option>
            </select>
          </div>
        </div>

        {/* --- NOVA SEÇÃO DE DURAÇÃO --- */}
        <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-2xl">
          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-3">Ciclo de Expiração</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {['DAILY', 'WEEKLY', 'MONTHLY', 'CUSTOM'].map(d => (
              <button
                key={d} type="button"
                onClick={() => setFormData({...formData, duration: d})}
                className={`py-3 text-[10px] font-bold border rounded-lg transition-all ${
                  formData.duration === d 
                    ? 'bg-avalon-cyan border-avalon-cyan text-black shadow-[0_0_15px_rgba(34,211,238,0.2)]' 
                    : 'bg-black border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300'
                }`}
              >
                {d === 'CUSTOM' ? 'EVENTO' : d}
              </button>
            ))}
          </div>

          {/* Renderização Condicional do Input de Data/Hora para Eventos */}
          {formData.duration === 'CUSTOM' && (
  <div className="mt-4 pt-4 border-t border-zinc-800/50 animate-in fade-in slide-in-from-top-2">
    <label className="block text-xs font-bold text-avalon-cyan uppercase mb-2">
      Fim do Evento
    </label>
    
    <div className="grid grid-cols-2 gap-3">
      {/* INPUT 1: APENAS DATA */}
      <div className="relative">
        <span className="absolute -top-2 left-3 bg-zinc-950 px-1 text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Data</span>
        <input 
          type="date" 
          lang="pt-BR"
          required={formData.duration === 'CUSTOM'}
          // Pega apenas a parte antes do "T"
          value={formData.customExpiresAt ? formData.customExpiresAt.split('T')[0] : ''} 
          onChange={e => {
            const timePart = formData.customExpiresAt ? formData.customExpiresAt.split('T')[1] : '23:59';
            setFormData({...formData, customExpiresAt: `${e.target.value}T${timePart}`});
          }}
          className="w-full bg-black border border-avalon-cyan/30 text-white px-4 py-3 rounded-xl text-sm focus:border-avalon-cyan outline-none transition-colors [color-scheme:dark]"
        />
      </div>
      <div className="relative">
        <span className="absolute -top-2 left-3 bg-zinc-950 px-1 text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Hora (24h)</span>
        <input 
          type="time" 
          lang="pt-BR"
          required={formData.duration === 'CUSTOM'}
          value={formData.customExpiresAt ? formData.customExpiresAt.split('T')[1] : ''} 
          onChange={e => {
            const datePart = formData.customExpiresAt ? formData.customExpiresAt.split('T')[0] : new Date().toISOString().split('T')[0];
            setFormData({...formData, customExpiresAt: `${datePart}T${e.target.value}`});
          }}
          className="w-full bg-black border border-avalon-cyan/30 text-white px-4 py-3 rounded-xl text-sm font-mono focus:border-avalon-cyan outline-none transition-colors [color-scheme:dark]"
        />
      </div>
    </div>
    
  </div>
)}
        </div>
        {/* ----------------------------- */}

        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">Descrição da missão</label>
          <input 
            type="text" required
            value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
            className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:border-avalon-cyan outline-none"
            placeholder="Ex: Dê um total de 30.000 de dano em zumbis."
          />
        </div>

        <div className="p-4 bg-avalon-cyan/5 border border-avalon-cyan/20 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
    <h4 className="text-avalon-cyan font-bold text-sm uppercase tracking-wider">
      ⚙️ Lógica do Servidor (CS:GO)
    </h4>
    <button 
      type="button" // IMPORTANTE: type="button" para não enviar o form sem querer!
      onClick={() => setShowServerHelp(!showServerHelp)}
      className={`text-[10px] uppercase font-bold tracking-widest px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
        showServerHelp 
          ? 'bg-avalon-cyan text-black' 
          : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white hover:border-zinc-600'
      }`}
    >
      <HelpCircle className="w-3 h-3" />
      {showServerHelp ? 'Fechar Guia' : 'Ver Guia de Eventos'}
    </button>
  </div>

  {/* O GUIA DE PREENCHIMENTO (Renderiza Condicionalmente com Animação) */}
  {showServerHelp && (
    <div className="bg-zinc-950 border border-avalon-cyan/30 rounded-xl p-4 animate-in fade-in slide-in-from-top-2">
      <p className="text-xs text-zinc-400 mb-3 italic">
        Copie e cole os valores exatos abaixo de acordo com o tipo da missão:
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Card 1 */}
        <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg flex flex-col gap-1">
          <span className="text-[10px] text-avalon-cyan font-bold uppercase">Dano em Zumbis / Boss</span>
          <span className="text-xs text-white font-mono">Evento: <span className="text-green-400">player_hurt</span></span>
          <span className="text-xs text-white font-mono">Ganhador: <span className="text-purple-400">attacker</span></span>
        </div>

        {/* Card 2 */}
        <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg flex flex-col gap-1">
          <span className="text-[10px] text-avalon-cyan font-bold uppercase">Infecções (Mother Zombie)</span>
          <span className="text-xs text-white font-mono">Evento: <span className="text-green-400">zr_infect</span></span>
          <span className="text-xs text-white font-mono">Ganhador: <span className="text-purple-400">attacker</span></span>
        </div>

        {/* Card 3 */}
        <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg flex flex-col gap-1">
          <span className="text-[10px] text-avalon-cyan font-bold uppercase">Dano Recebido (Tank)</span>
          <span className="text-xs text-white font-mono">Evento: <span className="text-green-400">player_hurt</span></span>
          <span className="text-xs text-white font-mono">Ganhador: <span className="text-purple-400">userid</span></span>
        </div>

        {/* Card 4 */}
        <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg flex flex-col gap-1">
          <span className="text-[10px] text-avalon-cyan font-bold uppercase">Rounds Ganhos (CT) / Playtime</span>
          <span className="text-xs text-white font-mono">Evento: <span className="text-green-400">round_end</span></span>
          <span className="text-xs text-white font-mono">Ganhador: <span className="text-purple-400">N/A (Time)</span></span>
        </div>
      </div>
    </div>
  )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-2">Evento a Escutar</label>
              <input 
                type="text" required
                value={formData.eventName} onChange={e => setFormData({...formData, eventName: e.target.value})}
                className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl text-sm font-mono focus:border-avalon-cyan outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-2">Campo do Ganhador</label>
              <input 
                type="text" required
                value={formData.useridField} onChange={e => setFormData({...formData, useridField: e.target.value})}
                className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl text-sm font-mono focus:border-avalon-cyan outline-none"
              />
            </div>
            
            <div className="col-span-1 md:col-span-2">
              <label className="block text-xs font-bold text-zinc-400 mb-2">Mapas Restritos (Opcional)</label>
              <input 
                type="text"
                value={formData.restrictedMaps} onChange={e => setFormData({...formData, restrictedMaps: e.target.value})}
                className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl text-sm font-mono placeholder:text-zinc-700 focus:border-avalon-cyan outline-none"
                placeholder="Ex: ze_mako_reactor, ze_fapescape (Separe por vírgulas)"
              />
              <p className="text-[11px] text-zinc-500 mt-2 italic">
                * Deixe vazio para a missão funcionar em todos os mapas do servidor.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">Valor da Meta</label>
            <input 
              type="number" required min="1"
              value={formData.targetValue} onChange={e => setFormData({...formData, targetValue: e.target.value})}
              className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:border-avalon-cyan outline-none font-mono"
              placeholder="Ex: 5000"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-green-400 uppercase mb-2">Recompensa (Créditos)</label>
            <input 
              type="number" required min="0"
              value={formData.rewardCredits} onChange={e => setFormData({...formData, rewardCredits: e.target.value})}
              className="w-full bg-black border border-green-900/50 text-green-400 px-4 py-3 rounded-xl focus:border-green-500 outline-none font-mono"
              placeholder="Ex: 10000"
            />
          </div>
          <div className="col-span-1 md:col-span-2 space-y-2">
            <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest flex items-center gap-2">
              <UserCircle className="w-3 h-3 text-purple-500" /> Recompensa Especial (Opcional)
            </label>
            <input 
              type="text"
              value={formData.rewardItem}
              onChange={(e) => setFormData({...formData, rewardItem: e.target.value})}
              className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-sm text-white focus:border-avalon-cyan outline-none transition-all placeholder:text-zinc-700"
              placeholder="Ex: uid_model_talizorah"
            />
            <p className="text-[13px] text-zinc-500 italic">
              * Para itens temporários, adicione os dias no final. Exemplo: <strong>uid_model_talizorah:14</strong> (para 14 dias).
            </p>
          </div>
        </div>

        <button type="submit" className="w-full bg-white text-black hover:bg-zinc-200 font-black uppercase tracking-wider py-4 rounded-xl transition-colors mt-4">
          Criar Missão
        </button>
      </form>
    </div>
  </div>
)}

      </div>
      <Footer />
    </>
  );
}

function StatRow({ icon, label, value, color }: any) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
        {icon} {label}
      </span>
      <span className={`text-xl font-mono font-black ${color}`}>
        {typeof value === 'number' ? value.toLocaleString('pt-BR') : value || '0'}
      </span>
    </div>
  );
}