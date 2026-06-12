import React from 'react';

const Maintenance: React.FC = () => {
  return (
    <div className="min-h-screen bg-avalon-black flex items-center justify-center p-6 relative overflow-hidden">
      {/* Grade de fundo para manter o estilo */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />
      
      <div className="z-10 w-full max-w-lg bg-avalon-dark/50 border border-avalon-border backdrop-blur-xl p-10 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border-t border-t-avalon-cyan/30 text-center">
        
        <div className="w-20 h-20 mx-auto mb-8 rounded-full bg-avalon-card flex items-center justify-center border border-white/5 animate-pulse">
          <span className="text-4xl">🛠️</span>
        </div>

        <h1 className="text-white font-mono text-3xl uppercase tracking-widest mb-4">
          Em Manutenção
        </h1>
        
        <div className="h-[1px] w-12 bg-avalon-cyan mx-auto mb-6" />

        <p className="text-white/60 text-[14px] font-mono leading-relaxed mb-10">
          Estamos realizando uma migração de servidor e infraestrutura para o <span className="text-avalon-cyan">CS2</span>. 
          <br /><br />
          Por este motivo, a loja e a aquisição de benefícios <span className="text-avalon-cyan font-bold">VIP</span> estão temporariamente desativadas. 
          Para jogadores que já adquiriram um VIP e o mesmo encontra-se ativo, estaremos congelando todas instâncias até que o servidor esteja totalmente operacional no CS2. Os dias de duração do seu VIP não serão contabilizados até o retorno total do servidor e da infraestrutura.
        </p>

        <a 
          href="/" 
          className="inline-block px-8 py-3 bg-avalon-cyan/10 hover:bg-avalon-cyan/20 text-avalon-cyan font-bold uppercase text-[12px] tracking-widest rounded border border-avalon-cyan/30 transition-all"
        >
          Voltar para a Home
        </a>
      </div>
    </div>
  );
};

export default Maintenance;