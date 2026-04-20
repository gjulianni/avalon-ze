import DiscordWidget from './DiscordWidget';

export default function Community() {
  return (
   <section className="py-32 bg-avalon-black relative overflow-hidden">
      
  <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-b from-black to-transparent z-10 pointer-events-none"></div>

  {/* 2. Decorative Stripes with Fade Mask */}
  <div 
    className="absolute inset-0 w-full h-full opacity-[0.03] pointer-events-none" 
    style={{ 
      background: 'linear-gradient(45deg, transparent 49%, #ffffff 49%, #ffffff 51%, transparent 51%)', 
      backgroundSize: '100px 100px',
      maskImage: 'linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)',
      WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)'
    }}
  ></div>
      <div className="max-w-6xl mx-auto px-4 relative z-10 my-20">
        <div className="flex flex-col lg:flex-row gap-8 items-center lg:items-stretch">
          {/* Left content */}
          <div className="flex-1 text-center lg:text-left flex items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-display font-bold text-white uppercase mb-6">Fique por dentro das novidades</h2>
              <p className="text-lg md:text-xl text-zinc-400 mb-8">
                Junte-se à <span className="text-white font-bold">270+</span> jogadores em nosso servidor do Discord. Obtenha atualizações, sugira mapas e faça amizades!
              </p>
              <a href='https://discord.com/invite/jH6UCK2T?utm_source=Discord%20Widget&utm_medium=Connect' target='_blank'>
              <button className="px-10 py-4 bg-white text-black font-display font-bold text-lg tracking-widest hover:bg-zinc-200 transition-colors uppercase rounded-sm">
                Entrar no Discord
              </button>
              </a>
            </div>
          </div>

          {/* Right widget */}
          <div className="w-full lg:w-[40%]">
            <div className="w-full h-full bg-avalon-dark border border-avalon-border rounded-xl p-4 shadow-lg shadow-black/30">
              <DiscordWidget serverId="1157764721143984240" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}