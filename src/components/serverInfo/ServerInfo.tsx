import { useState, useEffect, useRef } from 'react';
import { Copy, Check, Users, Map as MapIcon, Server, Clock, Trophy, Skull, Swords } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import trlogo from '../../assets/tr.webp';
import ctlogo from '../../assets/ct.webp';

interface Player {
  index: number;
  name: string;
  score: number;
  duration: number;
  team: number;
  isAlive: boolean;
  isZombie: boolean;
}

interface ServerInfoData {
  serverInfo: {
    name: string;
    map: string;
    mapDisplayName: string;
    currentLevel: string;
    hasItems: string;
    levelsTotal: string;
    scoreCT: number;
    scoreTR: number;
    players: number;
    maxPlayers: number;
    roundTimeLimit: number;
    playerList: Player[];
    ip: string;
    port: string;
  };
  thumbnailUrl: string | null;
  lastUpdated: string;
  roundStartTime: string;
}

interface ActionLog {
  id: string;
  event: 'infection' | 'death';
  victimName: string;
  attackerName: string;
  isMotherZombie?: boolean;
  timestamp: number;
}

/* ============================================================
   SUB-COMPONENTE: ÍCONE BIOHAZARD (SVG inline para precisão)
   ============================================================ */
const BiohazardIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C10.5 2 9.23 2.8 8.5 4C9.5 4.35 10.4 4.9 11.15 5.6C11.4 5.35 11.7 5.15 12 5C12.3 5.15 12.6 5.35 12.85 5.6C13.6 4.9 14.5 4.35 15.5 4C14.77 2.8 13.5 2 12 2ZM6.5 5C5.1 5 3.85 5.7 3.1 6.8C4.15 7.15 5.1 7.75 5.85 8.5C6.1 8.25 6.4 8.05 6.7 7.9C6.85 8.2 7.05 8.5 7.3 8.75C7.15 9.7 7.05 10.7 7.2 11.7C7.5 11.65 7.8 11.6 8.1 11.6C8.25 11.3 8.45 11.05 8.7 10.85C8.95 11.1 9.25 11.3 9.55 11.45C9.4 12.45 9.55 13.45 9.95 14.4C10.2 14.25 10.5 14.15 10.8 14.1C11 13.85 11.25 13.65 11.55 13.5C11.75 13.8 12 14.05 12.3 14.25C12.6 14.05 12.85 13.8 13.05 13.5C13.35 13.65 13.6 13.85 13.8 14.1C14.1 14.15 14.4 14.25 14.65 14.4C15.05 13.45 15.2 12.45 15.05 11.45C15.35 11.3 15.65 11.1 15.9 10.85C16.15 11.05 16.35 11.3 16.5 11.6C16.8 11.6 17.1 11.65 17.4 11.7C17.55 10.7 17.45 9.7 17.3 8.75C17.55 8.5 17.75 8.2 17.9 7.9C18.2 8.05 18.5 8.25 18.75 8.5C19.5 7.75 20.45 7.15 21.5 6.8C20.75 5.7 19.5 5 18.1 5C17.5 5 16.9 5.15 16.35 5.4C16.3 5.75 16.2 6.1 16.05 6.4C15.75 6.3 15.4 6.25 15.05 6.25C14.9 6.55 14.7 6.8 14.45 7C14.2 6.75 13.9 6.55 13.6 6.4C13.75 5.4 13.6 4.4 13.2 3.45C12.95 3.6 12.65 3.7 12.35 3.75C12.15 4 11.9 4.2 11.6 4.35C11.4 4.05 11.15 3.8 10.85 3.6C10.55 3.8 10.3 4.05 10.1 4.35C9.8 4.2 9.55 4 9.35 3.75C9.05 3.7 8.75 3.6 8.5 3.45C8.1 4.4 7.95 5.4 8.1 6.4C7.8 6.55 7.5 6.75 7.25 7C7 6.8 6.8 6.55 6.65 6.25C6.3 6.25 5.95 6.3 5.65 6.4C5.5 6.1 5.4 5.75 5.35 5.4C4.8 5.15 4.2 5 3.6 5H6.5ZM12 8C9.8 8 8 9.8 8 12C8 14.2 9.8 16 12 16C14.2 16 16 14.2 16 12C16 9.8 14.2 8 12 8ZM12 10C13.1 10 14 10.9 14 12C14 13.1 13.1 14 12 14C10.9 14 10 13.1 10 12C10 10.9 10.9 10 12 10ZM5.5 10.5C4.1 10.5 2.85 11.2 2.1 12.3C3.15 12.65 4.1 13.25 4.85 14C5.1 13.75 5.4 13.55 5.7 13.4C5.85 13.7 6.05 14 6.3 14.25C6.15 15.2 6.05 16.2 6.2 17.2C6.5 17.15 6.8 17.1 7.1 17.1C7.25 16.8 7.45 16.55 7.7 16.35C7.95 16.6 8.25 16.8 8.55 16.95C8.4 17.95 8.55 18.95 8.95 19.9C9.2 19.75 9.5 19.65 9.8 19.6C10 19.35 10.25 19.15 10.55 19C10.75 19.3 11 19.55 11.3 19.75C11.6 19.55 11.85 19.3 12.05 19C12.35 19.15 12.6 19.35 12.8 19.6C13.1 19.65 13.4 19.75 13.65 19.9C14.05 18.95 14.2 17.95 14.05 16.95C14.35 16.8 14.65 16.6 14.9 16.35C15.15 16.55 15.35 16.8 15.5 17.1C15.8 17.1 16.1 17.15 16.4 17.2C16.55 16.2 16.45 15.2 16.3 14.25C16.55 14 16.75 13.7 16.9 13.4C17.2 13.55 17.5 13.75 17.75 14C18.5 13.25 19.45 12.65 20.5 12.3C19.75 11.2 18.5 10.5 17.1 10.5C16.5 10.5 15.9 10.65 15.35 10.9C15.3 11.25 15.2 11.6 15.05 11.9C14.75 11.8 14.4 11.75 14.05 11.75C13.9 12.05 13.7 12.3 13.45 12.5C13.2 12.25 12.9 12.05 12.6 11.9C12.75 10.9 12.6 9.9 12.2 8.95C11.95 9.1 11.65 9.2 11.35 9.25C11.15 9.5 10.9 9.7 10.6 9.85C10.4 9.55 10.15 9.3 9.85 9.1C9.55 9.3 9.3 9.55 9.1 9.85C8.8 9.7 8.55 9.5 8.35 9.25C8.05 9.2 7.75 9.1 7.5 8.95C7.1 9.9 6.95 10.9 7.1 11.9C6.8 12.05 6.5 12.25 6.25 12.5C6 12.3 5.8 12.05 5.65 11.75C5.3 11.75 4.95 11.8 4.65 11.9C4.5 11.6 4.4 11.25 4.35 10.9C3.8 10.65 3.2 10.5 2.6 10.5H5.5ZM12 18C10.5 18 9.23 18.8 8.5 20C9.5 20.35 10.4 20.9 11.15 21.6C11.4 21.35 11.7 21.15 12 21C12.3 21.15 12.6 21.35 12.85 21.6C13.6 20.9 14.5 20.35 15.5 20C14.77 18.8 13.5 18 12 18Z"/>
  </svg>
);

/* ============================================================
   SUB-COMPONENTE: KILLFEED HUD (Flutuante & Efêmero)
   ============================================================ */
function KillfeedHUD({ logs }: { logs: ActionLog[] }) {
  return (
    <div className="absolute top-4 right-4 z-50 flex flex-col items-end gap-1.5 pointer-events-none">
      {logs.map((log) => (
        <div
          key={log.id}
          className={`
            flex items-center gap-2 px-3 py-1.5 rounded-md shadow-lg backdrop-blur-md
            border border-white/10 bg-black/60
            animate-in slide-in-from-right fade-in duration-300
            transition-all duration-1000 ease-out
          `}
          style={{
            animation: 'fadeOut 5s forwards 4s',
          }}
        >
          {log.event === 'infection' ? (
            <>
              <BiohazardIcon className={`w-3.5 h-3.5 flex-shrink-0 ${log.isMotherZombie ? 'text-red-500' : 'text-lime-500'}`} />
              <span className="text-[11px] font-bold tracking-wide">
                <span className="text-[#e4ae39]">{log.attackerName}</span>
                <span className="text-zinc-500 mx-1">→</span>
                <span className={`${log.isMotherZombie ? 'text-red-400' : 'text-[#5e98d9]'}`}>
                  {log.victimName}
                </span>
              </span>
              {log.isMotherZombie && (
                <span className="text-[9px] font-black text-red-500 uppercase tracking-wider ml-1">
                  MZ
                </span>
              )}
            </>
          ) : (
            <>
              <Skull className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
              <span className="text-[11px] font-bold tracking-wide text-zinc-300">
                <span className="text-zinc-500">{log.attackerName}</span>
                <span className="text-zinc-600 mx-1">→</span>
                <span className="text-zinc-400">{log.victimName}</span>
              </span>
            </>
          )}
        </div>
      ))}
      <style>{`
        @keyframes fadeOut {
          to { opacity: 0; transform: translateX(10px); }
        }
      `}</style>
    </div>
  );
}

/* ============================================================
   SUB-COMPONENTE: ACTION HISTORY LOG (Bento Box Estático)
   ============================================================ */
function ActionHistoryLog({ logs }: { logs: ActionLog[] }) {

  return (
    <div className="flex flex-col h-full">
      <h3 className="text-zinc-400 text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
        <Clock className="w-3.5 h-3.5" />
        Histórico de Ações
      </h3>
      
      <div className="bg-[#1b1c1e]/60 backdrop-blur-md border border-zinc-800/60 rounded-sm flex flex-col flex-1 min-h-0 shadow-xl overflow-hidden">
        
        <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
          
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-zinc-600 p-6 text-center gap-3 opacity-50">
               <Clock className="w-8 h-8 text-zinc-700" />
               <span className="text-xs font-mono uppercase tracking-widest">Nenhuma ação registrada<br/>neste round ainda.</span>
            </div>
          ) : (
            <div className="flex flex-col-reverse">
              {logs.map((log) => {
                const date = new Date(log.timestamp);
                const timeStr = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`;

                return (
                  <div
                    key={log.id}
                    className="flex items-center gap-3 px-4 py-2 border-b border-white/[0.03] hover:bg-white/[0.03] transition-colors"
                  >
                    <span className="text-zinc-600 text-[10px] font-mono w-14 flex-shrink-0">
                      {timeStr}
                    </span>

                    <div className="w-5 flex justify-center flex-shrink-0">
                      {log.event === 'infection' ? (
                        <BiohazardIcon className="w-3.5 h-3.5 text-zinc-500" />
                      ) : (
                        <Skull className="w-3.5 h-3.5 text-zinc-500" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      {log.event === 'infection' ? (
                        <span className="text-xs font-medium">
                          <span className="text-[#e4ae39] font-bold">{log.attackerName}</span>
                          <span className="text-zinc-600 mx-1.5">infectou</span>
                          <span className={`font-bold ${log.isMotherZombie ? 'text-red-400' : 'text-[#5e98d9]'}`}>
                            {log.victimName}
                          </span>
                          {log.isMotherZombie && (
                            <span className="ml-2 text-[9px] font-black text-red-500 uppercase tracking-wider border border-red-500/30 px-1 py-0.5 rounded">
                              Mother Zombie
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-zinc-400">
                          <span className="text-zinc-500 font-bold">{log.attackerName}</span>
                          <span className="text-zinc-600 mx-1.5">eliminou</span>
                          <span className="text-zinc-300 font-bold">{log.victimName}</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer do Histórico */}
        <div className="px-4 py-1.5 bg-white/[0.02] border-t border-zinc-800/50 flex justify-between items-center mt-auto">
          <span className="text-zinc-600 text-[10px] font-mono">
            {logs.length} evento{logs.length !== 1 ? 's' : ''} registrado{logs.length !== 1 ? 's' : ''}
          </span>
          <span className="text-zinc-700 text-[10px] font-mono uppercase tracking-wider">
            Sessão atual
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   COMPONENTE PRINCIPAL: SERVER INFO
   ============================================================ */
export default function ServerInfo() {
  const [serverData, setServerData] = useState<ServerInfoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState<string>('00:00');

  /* ---- NOVO: Estado para logs de ação ---- */
  const [actionLogs, setActionLogs] = useState<ActionLog[]>([]);
  const [killfeedLogs, setKillfeedLogs] = useState<ActionLog[]>([]);
  const killfeedTimeouts = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const ignoreDeathRef = useRef<Set<number>>(new Set());

  const location = useLocation();

  const addActionLog = (payload: Omit<ActionLog, 'id'>) => {
    const newLog: ActionLog = {
      ...payload,
      id: `${payload.timestamp}-${Math.random().toString(36).slice(2, 9)}`,
    };

    // Histórico persistente (Bento Box)
    setActionLogs((prev) => [newLog, ...prev].slice(0, 200)); 

    // Killfeed efêmero (HUD)
    setKillfeedLogs((prev) => [...prev, newLog]);

    // Remove do killfeed após 5 segundos
    const timeout = setTimeout(() => {
      setKillfeedLogs((prev) => prev.filter((l) => l.id !== newLog.id));
      killfeedTimeouts.current.delete(newLog.id);
    }, 5000);

    killfeedTimeouts.current.set(newLog.id, timeout);
  };

  useEffect(() => {
    let socket: Socket;
    let isMounted = true;

    const connectToServer = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/server-info/live-status`);
        if (!response.ok) throw new Error('Failed to fetch server info');
        const data: ServerInfoData = await response.json();

        if (!isMounted) return;

        if (data.serverInfo?.playerList) {
          data.serverInfo.playerList.sort((a, b) => b.score - a.score);
        }
        setServerData(data);
        setLoading(false);
        socket = io(import.meta.env.VITE_BACKEND_URL);

        socket.on('live_status_snapshot', (newData: ServerInfoData) => {
          if (newData.serverInfo?.playerList) {
            newData.serverInfo.playerList.sort((a, b) => b.score - a.score);
          }
          setServerData(newData);
          setActionLogs([]);
          setKillfeedLogs([]);

          killfeedTimeouts.current.forEach((timeout) => clearTimeout(timeout));
          killfeedTimeouts.current.clear();
        });

        socket.on('live_status_update', (newData: ServerInfoData) => {
          if (newData.serverInfo?.playerList) {
            newData.serverInfo.playerList.sort((a, b) => b.score - a.score);
          }
          setServerData({ ...newData });
        });

        socket.on('live_status_killfeed', (payload: { event: 'infection' | 'death'; data: { victim: number; victimName: string; attacker: number; attackerName: string; isMotherZombie?: boolean }; timestamp: number }) => {
          const { event, data } = payload;

          if (data.attacker === 0) return;

    const victimId = data.victim;
          if (event === 'infection') {
    ignoreDeathRef.current.add(victimId);

    setTimeout(() => {
      ignoreDeathRef.current.delete(victimId);
    }, 500);
  }
  
  if (event === 'death' && ignoreDeathRef.current.has(victimId)) {
    return; 
  }
          addActionLog({
            event: payload.event,
            victimName: payload.data.victimName,
            attackerName: payload.data.attackerName,
            isMotherZombie: payload.data.isMotherZombie,
            timestamp: payload.timestamp,
          });
        });

      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setLoading(false);
      }
    };

    connectToServer();

    return () => {
      isMounted = false;
      if (socket) socket.disconnect();
      // Limpa todos os timeouts pendentes
      killfeedTimeouts.current.forEach((t) => clearTimeout(t));
      killfeedTimeouts.current.clear();
    };
  }, []);

  useEffect(() => {
    if (!serverData?.roundStartTime || !serverData?.serverInfo?.roundTimeLimit) return;

    const updateTimer = () => {
      const start = new Date(serverData.roundStartTime).getTime();
      const now = Date.now();

      const elapsedSeconds = Math.floor((now - start) / 1000);

      const remaining = Math.max(0, serverData.serverInfo.roundTimeLimit - elapsedSeconds);

      const mins = Math.floor(remaining / 60);
      const secs = remaining % 60;
      setTimeLeft(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [serverData?.roundStartTime, serverData?.serverInfo?.roundTimeLimit]);

  const handleCopy = () => {
    if (serverData?.serverInfo) {
      const serverIP = `${serverData.serverInfo.ip}:${serverData.serverInfo.port}`;
      navigator.clipboard.writeText(serverIP);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };


  useEffect(() => {
    if (location.hash === '#tracking') {
      setTimeout(() => {
        const element = document.getElementById('tracking');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  }, [location]);

  if (loading) {
    return (
      <section className="py-16 bg-avalon-black border-y border-avalon-border min-h-[500px] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-zinc-800 border-t-white rounded-full animate-spin"></div>
      </section>
    );
  }

  if (error || !serverData || !serverData.serverInfo) {
    return (
      <section className="py-16 bg-avalon-black border-y border-avalon-border min-h-[500px] flex items-center justify-center">
        <div className="text-zinc-500 font-mono text-sm">
          Aguardando conexão com o servidor do jogo...
        </div>
      </section>
    );
  }

  const { serverInfo, thumbnailUrl } = serverData;
  const serverIP = `131.196.196.196:${serverInfo.port}`;

  const ctPlayers = serverInfo.playerList?.filter(p => p.team === 3) || [];
  const trPlayers = serverInfo.playerList?.filter(p => p.team === 2) || [];
  const specPlayers = serverInfo.playerList?.filter(p => p.team === 1) || [];

  const aliveCT = ctPlayers.filter(p => p.isAlive).length;
  const aliveTR = trPlayers.filter(p => p.isAlive).length;

  const renderPlayerRow = (player: Player, teamType: 'CT' | 'TR') => {
    const isCT = teamType === 'CT';
    const isTR = teamType === 'TR';

    const rowBg = player.isAlive
      ? 'bg-white/[0.03] hover:bg-white/[0.08]'
      : 'bg-black/40 hover:bg-black/20';

    const nameColor = !player.isAlive
      ? 'text-zinc-500'
      : isCT ? 'text-[#5e98d9]' : isTR ? 'text-[#e4ae39]' : 'text-zinc-400';

    const mins = Math.floor(player.duration / 60);
    const secs = Math.floor(player.duration % 60);
    const timeStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

    return (
      <div
        key={player.index}
        className={`flex items-center px-4 py-1 border-b border-white/[0.02] ${rowBg} transition-colors duration-150`}
      >
        <div className="w-8 flex justify-center">
          {!player.isAlive ? (
            <svg className="w-4 h-4 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1.001A3.75 3.75 0 0012 18z" />
            </svg>
          ) : (
            <div className="flex items-end gap-[2px] h-3 opacity-60">
              <div className="w-[3px] h-1 rounded-sm bg-zinc-300" />
              <div className="w-[3px] h-2 rounded-sm bg-zinc-300" />
              <div className="w-[3px] h-3 rounded-sm bg-zinc-300" />
            </div>
          )}
        </div>

        <div className={`flex-1 ml-2 text-sm font-medium truncate ${nameColor}`}>
          {player.name}
          {!player.isAlive && (
            <span className="ml-2 text-[10px] text-zinc-600 font-mono uppercase tracking-wider">
              [Morto]
            </span>
          )}
        </div>

        <div className={`w-16 text-center text-xs font-mono ${!player.isAlive ? 'text-zinc-600' : 'text-zinc-400'}`}>
          {timeStr}
        </div>

        <div className={`w-12 text-center text-sm font-bold font-mono ${!player.isAlive ? 'text-zinc-500' : 'text-zinc-200'}`}>
          {player.score}
        </div>
      </div>
    );
  };

  return (
    <section
      id="tracking"
      className="py-12 bg-avalon-black border-y border-avalon-border min-h-[100vh] relative overflow-hidden"
    >
      {thumbnailUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 transition-all duration-1000"
          style={{ backgroundImage: `url(${thumbnailUrl})` }}
        />
      )}

      {/* O GRADIENTE ESCURO */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0c]/90 via-transparent to-[#0a0a0c]/90 pointer-events-none" />

     <div className="w-full max-w-[1600px] mx-auto px-6 relative z-10">

      <div className="absolute top-0 right-6 z-50 pointer-events-none">
        <KillfeedHUD logs={killfeedLogs} />
      </div>

        {/* Server Header Info */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-zinc-400 text-xs font-mono tracking-wider uppercase">
              <Server className="w-4 h-4" />
              <span>{serverInfo.name}</span>
            </div>
          </div>

          
        </div>

     <div className="flex flex-col lg:flex-row gap-6 items-stretch">
        
       <div className="flex-1 flex flex-col gap-6 min-w-0">
          <div className="flex flex-col bg-[#0a0a0a]/60 backdrop-blur-md border border-zinc-800/60 rounded-sm overflow-hidden shadow-2xl shadow-black/80">

              {/* Scoreboard Header Bar */}
              <div className="bg-white/[0.03] border-b border-zinc-700/50 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-zinc-400 text-sm font-semibold tracking-wider flex items-center gap-2">
                    <Swords className="w-4.5 h-4.5 text-zinc-400" />
                    Casual | {serverInfo.map}
                  </span>
                </div>
                <span className="text-zinc-300 text-sm font-bold font-mono tracking-widest drop-shadow-md">
                  {timeLeft}
                </span>
              </div>

              {/* Main Scoreboard Content */}
              <div className="flex min-h-[500px]">

                {/* LEFT SIDE - Team Emblems */}
                <div className="w-40 flex-shrink-0 flex flex-col justify-between py-8 px-4 border-r border-zinc-700/50 bg-black/20">
                  {/* CT / HUMANS Emblem */}
                  <div className="flex flex-col items-center">
                    <div className="w-24 h-24 rounded-full bg-black/40 flex items-center justify-center relative overflow-hidden shadow-[0_0_20px_rgba(94,152,217,0.15)]">
                      <img src={ctlogo} alt="CT" className="absolute inset-0 w-full h-full object-cover opacity-20" />
                      <span className="text-[#b5d4ee] text-6xl font-black font-mono relative z-10 drop-shadow-lg">
                        {serverInfo.scoreCT}
                      </span>
                    </div>
                    <span className="text-[#5e98d9] text-[11px] font-bold tracking-widest uppercase mt-3 text-center leading-tight">
                      Humanos
                    </span>
                    <span className="text-[#b5d4ee]/[0.5] text-[10px] font-mono mt-1">
                      Vivos: {aliveCT}/{ctPlayers.length}
                    </span>
                  </div>

                  {/* TR / ZOMBIES Emblem */}
                  <div className="flex flex-col items-center mt-8">
                    <div className="w-24 h-24 rounded-full bg-black/40 flex items-center justify-center relative overflow-hidden shadow-[0_0_20px_rgba(228,174,57,0.15)]">
                      <img src={trlogo} alt="TR" className="absolute inset-0 w-full h-full object-cover opacity-20" />
                      <span className="text-[#e7cf88] text-6xl font-black font-mono relative z-10 drop-shadow-lg">
                        {serverInfo.scoreTR}
                      </span>
                    </div>
                    <span className="text-[#e4ae39] text-[11px] font-bold tracking-widest uppercase mt-3 text-center leading-tight">
                      Zombies
                    </span>
                    <span className="text-[#e7cf88]/[0.5] text-[10px] font-mono mt-1">
                      Vivos: {aliveTR}/{trPlayers.length}
                    </span>
                  </div>
                </div>

                {/* RIGHT SIDE - Players Table */}
                <div className="flex-1 flex flex-col bg-black/40 min-w-0">

                <div className="flex-1 overflow-x-auto scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
                  
                  {/* === O "INNER WRAPPER" === */}
                  {/* Este cara diz: "Nunca me esprema menos que 450px!" (Ajuste esse valor se precisar de mais espaço) */}
                  <div className="min-w-[450px] flex flex-col h-full">

                  {/* Table Header */}
                  <div className="flex items-center px-4 py-1.5 border-b border-zinc-700/50 text-zinc-500 text-[10px] font-bold tracking-wider uppercase bg-[white]/[0.02]">
                    <div className="w-8 flex justify-center">
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                    </div>
                    <div className="flex-1 ml-2">Nome</div>
                    <div className="w-16 text-center">Tempo</div>
                    <div className="w-12 text-center flex items-center justify-center gap-1">
                      <Trophy className="w-3 h-3" />
                    </div>
                  </div>

                  {/* Table Body */}
                  <div className="flex-1 overflow-y-auto max-h-[420px] scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
                    {ctPlayers.length > 0 && (
                      <div className="mb-2 bg-[#2b4055]">
                        {ctPlayers.map(player => renderPlayerRow(player, 'CT'))}
                      </div>
                    )}

                    {trPlayers.length > 0 && (
                      <div className={ctPlayers.length > 0 ? "border-t border-white/5 pt-2" : ""}>
                        {trPlayers.map(player => renderPlayerRow(player, 'TR'))}
                      </div>
                    )}

                    {serverInfo.playerList?.length === 0 && (
                      <div className="flex items-center justify-center h-32 text-zinc-600 text-sm font-mono">
                        Nenhum jogador conectado no momento.
                      </div>
                    )}
                  </div>

                  {specPlayers.length > 0 && (
                    <div className="flex items-center justify-center px-2 py-1.5 ">
                      <span className="text-zinc-500 text-[10px] font-bold tracking-widest uppercase mr-4 flex-shrink-0">
                        Espectador
                      </span>
                      <div className="flex-1 text-xs text-zinc-400 font-medium truncate">
                        {specPlayers.map(p => p.name).join(', ')}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              </div>
              </div>

            {/* Scoreboard Footer */}
            <div className="bg-transparent border-t border-zinc-700/50 px-6 py-2.5 flex items-center justify-between">
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 text-zinc-500 hover:text-white text-xs font-mono transition-colors group"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">IP Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                    <span>{serverIP}</span>
                  </>
                )}
              </button>

              <div className="text-zinc-600 text-[10px] font-mono hidden lg:block">
                [MOUSE2] Ativar cursor
              </div>
            </div>
          </div>
        </div>

       <div className="w-full lg:w-[350px] xl:w-[400px] flex-shrink-0 flex flex-col h-[500px] md:h-auto md:max-h-[700px]">
          <ActionHistoryLog logs={actionLogs} />
        </div>

        </div>

        {/* Server Details Cards */}
         <div className="mt-8 flex items-center bg-zinc-900/60 backdrop-blur-md border border-zinc-800/50 rounded-sm overflow-hidden relative shadow-xl flex flex-col md:flex-row">
           
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/40" />
            
            {/* Info do Mapa (Esquerda do Card) */}
           <div className="relative p-6 flex-1 flex flex-col justify-between border-b md:border-b-0 md:border-r border-white/5">
                <div>
                  <div className="flex items-center gap-2 text-[#5e98d9] mb-1">
                    <MapIcon className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Informações do Mapa</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">{serverInfo.mapDisplayName}</h3>
                  
                  <div className="flex flex-wrap gap-4 mt-4">
                    <div className="bg-white/5 border border-white/10 px-3 py-1.5 rounded flex items-center gap-2">
                      <span className="text-zinc-500 text-[10px] font-bold uppercase">Level Atual</span>
                      <span className="text-zinc-200 text-xs font-mono">{serverInfo.currentLevel}</span>
                    </div>
                    {serverInfo.hasItems && (
                      <div className="bg-white/5 border border-white/10 px-3 py-1.5 rounded flex items-center gap-2">
                        <span className="text-zinc-500 text-[10px] font-bold uppercase">Mapa Possui Matérias?</span>
                        <span className="text-[#e4ae39] text-xs font-mono">{serverInfo.hasItems}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Botão de Conectar Compacto */}
                
            </div>

            {/* Info de População (Direita do Card) */}
           <div className="relative p-6 w-full md:w-[300px] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-zinc-500 mb-6">
                  <Users className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Players Online</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-black font-mono text-white leading-none">{serverInfo.players}</span>
                  <span className="text-xl font-bold text-zinc-600">/ {serverInfo.maxPlayers}</span>
                </div>
                <p className="text-zinc-500 text-[10px] mt-2 uppercase font-bold tracking-widest">Jogadores Online</p>
              </div>
            </div>
          </div>
      </div>
    </section>
  );
}