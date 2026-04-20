// src/components/Hero.tsx
import { Gamepad2, MessagesSquare } from 'lucide-react';

export default function Hero() {


  const scrollToHowToPlay = () => {
  const element = document.getElementById('como-jogar');
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

  return (
    <section className="relative pt-32 pb-32 md:pt-48 md:pb-48 overflow-hidden flex items-center justify-center min-h-[100vh]">
      {/* Background image with dark overlay gradient */}
      <div className="absolute inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: 'url(https://i.imgur.com/aJPp6Iy.png)',
            backgroundAttachment: 'fixed',
          }}
        ></div>
        {/* Dark overlay with bottom gradient fade to solid color */}
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-avalon-black/95"></div>
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 text-center flex flex-col items-center">
        <div className="inline-block mb-4 px-3 py-1 rounded-full border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm text-xs font-semibold tracking-wider text-zinc-300">
          ZOMBIE ESCAPE
        </div>
        
        <h1 className="text-6xl md:text-9xl font-display font-black tracking-tighter text-white mb-2 uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
        <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-500 tracking-widest">Avalon</span>
        </h1>
        
        <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mb-10">
          Servidores brasileiros de Counter-Strike
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <button
            onClick={scrollToHowToPlay}
            className="flex items-center justify-center gap-2 px-8 py-4 bg-white text-black font-bold text-lg hover:bg-zinc-300 transition-all duration-300 rounded-sm"
          >
            <Gamepad2 className="w-5 h-5" />
            JOGAR
           
          </button>
          <a  className='flex items-center justify-center gap-2 px-8 py-4 bg-transparent border border-zinc-700 text-white font-bold text-lg hover:bg-zinc-800 hover:border-zinc-500 transition-all duration-300 rounded-sm' href='https://discord.com/invite/84TrbjHQrs' target='_blank'>
            <MessagesSquare className="w-5 h-5" />
            ENTRAR NO DISCORD
          </a>
        </div>
      </div>
    </section>
  );
}