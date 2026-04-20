import { useState, useEffect } from 'react';
import { Copy, Check, Users, Map, Server, Clock, Trophy } from 'lucide-react';
import { useLocation } from 'react-router-dom';

interface Player {
  index: number;
  name: string;
  score: number;
  duration: number;
}

interface ServerInfoData {
  serverInfo: {
    name: string;
    map: string;
    players: number;
    maxPlayers: number;
    playerList: Player[];
    ip: string;
    port: string;
  };
  thumbnailUrl: string | null;
  lastUpdated: string;
}

export default function ServerInfo() {
  const [serverData, setServerData] = useState<ServerInfoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchServerInfo = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/server-info`);
        if (!response.ok) throw new Error('Failed to fetch server info');
        const data: ServerInfoData = await response.json();
        
        // Sort players by score descending
        if (data.serverInfo.playerList) {
          data.serverInfo.playerList.sort((a, b) => b.score - a.score);
        }
        
        setServerData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchServerInfo();
    const interval = setInterval(fetchServerInfo, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleCopy = () => {
    if (serverData) {
      const serverIP = `${serverData.serverInfo.ip}:${serverData.serverInfo.port}`;
      navigator.clipboard.writeText(serverIP);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  const location = useLocation();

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

  if (error || !serverData) return null;

  const { serverInfo, thumbnailUrl, lastUpdated } = serverData;
  const serverIP = `${serverInfo.ip}:${serverInfo.port}`;

  return (
    <section id='tracking' className="py-16 bg-avalon-black border-y border-avalon-border relative z-20 ">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* Section Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-display font-black text-white uppercase tracking-wider mb-1">Server Tracking</h2>
             
          </div>
          <div className="text-zinc-500 text-xs font-mono bg-zinc-900/50 px-3 py-1.5 rounded-md border border-zinc-800">
            Última leitura: {new Date(lastUpdated).toLocaleTimeString()}
          </div>
        </div>

        {/* --- Bento Box Layout (Header) --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          
          {/* Hero Map Card (Takes up 8 columns) */}
          <div className="col-span-1 lg:col-span-8 relative bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 min-h-[250px] lg:min-h-[300px] group flex flex-col justify-end p-8">
            {thumbnailUrl ? (
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-105 opacity-60"
                style={{ backgroundImage: `url(${thumbnailUrl})` }}
              ></div>
            ) : (
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-105 opacity-60"
                style={{ backgroundImage: `url(https://images.steamusercontent.com/ugc/10259342096402400650/8BB4069563CADBA0E4899D51D1485EF9E98DF5C7/?imw=637&imh=358&ima=fit&impolicy=Letterbox&imcolor=%23000000&letterbox=true)` }}
              ></div>
            )}
            
            {/* Smooth Gradient Overlay so text is always readable */}
            <div className="absolute inset-0 bg-gradient-to-t from-avalon-black via-avalon-black/60 to-transparent"></div>
            
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-md border border-zinc-700/50 text-xs font-bold tracking-widest text-zinc-300 mb-4 uppercase">
                <Map className="w-4 h-4" /> Mapa atual
              </div>
              <h3 className="text-4xl md:text-5xl font-black text-white font-mono drop-shadow-lg truncate">
                {serverInfo.map}
              </h3>
            </div>
          </div>

          {/* Side Column for Stats (Takes up 4 columns) */}
          <div className="col-span-1 lg:col-span-4 flex flex-col gap-6">
            
            {/* Players Online */}
            <div className="flex-1 bg-avalon-dark border border-avalon-border rounded-xl p-6 flex flex-col justify-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Users className="w-24 h-24" />
              </div>
              <h3 className="font-semibold uppercase tracking-wider text-sm text-zinc-400 mb-2">Players Online</h3>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black font-display text-white">{serverInfo.players}</span>
                <span className="text-xl text-zinc-500 font-bold">/ {serverInfo.maxPlayers}</span>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-zinc-900 h-2 rounded-full mt-4 overflow-hidden border border-zinc-800">
                <div 
                  className="h-full bg-white transition-all duration-500 ease-out"
                  style={{ width: `${(serverInfo.players / serverInfo.maxPlayers) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Server IP */}
            <div className="bg-avalon-dark border border-avalon-border rounded-xl p-6 flex flex-col justify-center hover:border-zinc-600 transition-colors">
               <div className="flex items-center gap-3 mb-3 text-zinc-400">
                <Server className="w-4 h-4" />
                <h3 className="font-semibold uppercase tracking-wider text-sm">IP do servidor</h3>
              </div>
              <div className="flex items-center justify-between bg-black p-4 rounded-lg border border-zinc-800 group cursor-pointer" onClick={handleCopy}>
                <code className="text-white font-mono text-sm sm:text-base group-hover:text-zinc-300 transition-colors">
                  {serverIP}
                </code>
                <div className="text-zinc-500 group-hover:text-white transition-colors">
                  {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* --- Unified Player Leaderboard Table --- */}
        {serverInfo.playerList && serverInfo.playerList.length > 0 && (
          <div className="bg-avalon-dark border border-avalon-border rounded-xl overflow-hidden shadow-2xl">
            
            <div className="p-6 border-b border-zinc-800 bg-zinc-900/30 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-md text-black">
                  <Trophy className="w-5 h-5" />
                </div>
                <h3 className="font-bold uppercase tracking-wider text-lg text-white">Player List</h3>
              </div>
              <span className="text-sm font-mono text-zinc-400 rounded-full">
                {serverInfo.playerList.length} players online
              </span>
            </div>

            {/* Scrollable Container */}
            <div className="max-h-[400px] overflow-y-auto overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[500px]">
                <thead className="sticky top-0 bg-zinc-950 border-b border-zinc-800 z-10 shadow-sm">
                  <tr>
                    <th className="py-4 px-6 text-xs uppercase tracking-wider font-semibold text-zinc-500 w-16">Rank</th>
                    <th className="py-4 px-6 text-xs uppercase tracking-wider font-semibold text-zinc-500">Nome</th>
                    <th className="py-4 px-6 text-xs uppercase tracking-wider font-semibold text-zinc-500 text-right">Score</th>
                    <th className="py-4 px-6 text-xs uppercase tracking-wider font-semibold text-zinc-500 text-right w-32">Tempo</th>
                  </tr>
                </thead>
               <tbody className="divide-y divide-zinc-800/50">
  {serverInfo.playerList.map((player, index) => {
    // 1. Add the verification right here
    const isConnecting = !player.name || player.name.trim() === "";

    return (
      <tr key={index} className="hover:bg-zinc-800/30 transition-colors group">
        <td className="py-3 px-6 text-sm font-mono text-zinc-500 group-hover:text-white transition-colors">
          #{index + 1}
        </td>
        
        <td className="py-3 px-6 text-sm font-semibold text-white">
          {isConnecting ? (
            <span className="text-zinc-500 italic flex items-center gap-2">
              <span className="w-2 h-2 rounded-full border border-zinc-500 border-t-transparent animate-spin"></span>
              Conectando...
            </span>
          ) : (
            player.name
          )}
        </td>
        <td className="py-3 px-6 text-sm font-mono text-zinc-300 text-right">
          {isConnecting ? "-" : player.score}
        </td>
        <td className="py-3 px-6 text-xs text-zinc-500 text-right flex items-center justify-end gap-2">
          <Clock className="w-3 h-3" />
          {formatDuration(player.duration)}
        </td>
      </tr>
    );
  })}
</tbody>
              </table>
            </div>

          </div>
        )}
      </div>
    </section>
  );
}