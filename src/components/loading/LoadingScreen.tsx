import { Loader2 } from "lucide-react";
import avalon from '../../assets/avalon.png';

export default function QuestsLoadingScreen() {
  return (
  
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950 backdrop-blur-sm">
      <div className="absolute inset-0 grid-pattern pointer-events-none opacity-50" />
      <div className="absolute inset-0 noise-overlay pointer-events-none" />
      <div className="animate-[pulse_2s_ease-in-out_infinite] flex flex-col items-center">
        <img 
          src={avalon}
          alt="Avalon Logo" 
          className="w-32 h-32 md:w-64 md:h-64 object-contain " 
        />
        
      </div>

      <div className="mt-8 flex items-center gap-3 text-white">
        <Loader2 className="w-4 h-4 animate-spin opacity-70" />
        <span className="font-mono text-md tracking-[0.3em] uppercase opacity-80">
          Carregando...
        </span>
      </div>
      
    </div>
  );
}