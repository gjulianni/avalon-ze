import { Crown, Coins, UserSquare2, Sparkles, ArrowRight, ShoppingCart } from 'lucide-react';
import { motion, Variants } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 50 },
  show: { 
    opacity: 1, 
    y: 0,
    transition: {
      type: "spring",
      stiffness: 50,
      damping: 15
    }
  }
};

export default function StorePreview() {

  const navigate = useNavigate();

  const handleStoreClick = () => {
    navigate('/store');
  }

  return (
    <section id="store-preview" className="py-32 bg-black relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[500px] bg-avalon-cyan/5 blur-[120px] pointer-events-none rounded-full"></div>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <motion.div 
            initial={{ opacity: 0, x: -100 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-avalon-cyan/30 bg-avalon-cyan/10 text-avalon-cyan text-xs font-bold tracking-widest uppercase mb-6">
              <ShoppingCart className="w-4 h-4" /> Avalon Store
            </div>
            <h2 className="text-4xl md:text-6xl font-display font-black text-white uppercase tracking-widest leading-none mb-4">
              Eleve sua
              <span className="text-transparent ml-4 tracking-widest bg-clip-text bg-gradient-to-r from-avalon-cyan to-avalon-glow">
                Experiência
              </span>
            </h2>
            <p className="text-zinc-400 text-lg">
              Ajude a manter o servidor online e obtenha benefícios e cosméticos exclusivos.
            </p>
          </motion.div>

          <motion.button 
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
            onClick={handleStoreClick}
            className="group flex items-center gap-3 px-8 py-4 bg-white text-black font-bold uppercase tracking-wider rounded-sm hover:bg-zinc-200 transition-all duration-300"
          >
            Acessar Loja
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </motion.button>
        </div>
        
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[280px]"
        >
          
          <motion.div variants={cardVariants} className="md:col-span-2 relative overflow-hidden rounded-2xl border border-avalon-cyan/20 bg-gradient-to-br from-avalon-cyan/10 via-avalon-black/80 to-avalon-dark p-8 flex flex-col justify-end group cursor-pointer hover:border-avalon-cyan/50 transition-colors duration-500">
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-avalon-cyan/20 blur-[80px] group-hover:bg-avalon-cyan/30 transition-colors duration-500"></div>
            <Crown className="absolute -right-10 -bottom-10 w-64 h-64 text-avalon-cyan/5 group-hover:scale-110 transition-transform duration-700 ease-out rotate-12" />
            
            <div className="relative z-10">
              <div className="w-14 h-14 bg-gradient-to-br from-avalon-cyan to-avalon-glow text-black flex items-center justify-center rounded-xl mb-6 shadow-[0_0_30px_rgba(91,200,232,0.3)]">
                <Crown className="w-7 h-7" />
              </div>
              <h3 className="text-3xl font-display font-bold text-white mb-2">Acesso VIP</h3>
              <p className="text-zinc-400 max-w-md text-lg leading-relaxed">
                Apoie o servidor e garanta vantagens exclusivas, tags personalizadas no chat e prioridade máxima nas filas de conexão.
              </p>
            </div>
          </motion.div>

          <motion.div variants={cardVariants} className="relative overflow-hidden rounded-2xl border border-avalon-cyan/20 bg-gradient-to-br from-avalon-glow/10 to-avalon-black/50 p-8 flex flex-col justify-end group cursor-pointer hover:border-avalon-cyan/40 transition-colors duration-500">
            <div className="absolute inset-0 opacity-[0.02] bg-gradient-to-br from-avalon-cyan to-avalon-glow"></div>
            <Coins className="absolute -right-8 -bottom-8 w-48 h-48 text-avalon-cyan/5 group-hover:scale-110 transition-transform duration-700 ease-out" />
            
            <div className="relative z-10">
              <div className="w-12 h-12 bg-gradient-to-br from-avalon-cyan to-avalon-glow text-black flex items-center justify-center rounded-lg mb-6 group-hover:shadow-[0_0_20px_rgba(91,200,232,0.4)] transition-all">
                <Coins className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Créditos In-game</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Obtenha créditos na loja in-game do servidor. Desbloqueie rastros e cosméticos.
              </p>
            </div>
          </motion.div>

          <motion.div variants={cardVariants} className="relative overflow-hidden rounded-2xl border border-avalon-ice/20 bg-gradient-to-br from-avalon-ice/5 to-avalon-black/50 p-8 flex flex-col justify-end group cursor-pointer hover:border-avalon-ice/40 transition-colors duration-500">
            <div className="absolute inset-0 bg-gradient-to-t from-avalon-black/80 via-avalon-dark/40 to-transparent"></div>
            <UserSquare2 className="absolute -left-8 -bottom-8 w-48 h-48 text-avalon-ice/5 group-hover:scale-110 transition-transform duration-700 ease-out" />
            
            <div className="relative z-10">
              <div className="w-12 h-12 bg-avalon-glow/20 text-avalon-ice flex items-center justify-center rounded-lg mb-6 border border-avalon-cyan/30 group-hover:bg-avalon-glow/30 transition-all">
                <UserSquare2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Player Models</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Adquira skins de personagens customizadas (Humanos e Zumbis).
              </p>
            </div>
          </motion.div>

          <motion.div variants={cardVariants} className="md:col-span-2 relative overflow-hidden rounded-2xl border border-avalon-cyan/20 bg-gradient-to-br from-avalon-black via-avalon-dark to-avalon-glow/5 p-8 flex flex-col justify-end group cursor-pointer hover:border-avalon-cyan/40 transition-colors duration-500">
            <div className="absolute inset-0">
               <div className="absolute top-10 left-20 w-1 h-1 bg-avalon-cyan rounded-full opacity-20 animate-pulse shadow-[0_0_10px_rgba(91,200,232,0.4)]"></div>
               <div className="absolute top-24 left-1/3 w-1.5 h-1.5 bg-avalon-ice rounded-full opacity-30 animate-[pulse_3s_infinite] shadow-[0_0_8px_rgba(168,212,240,0.3)]"></div>
               <div className="absolute top-16 right-32 w-1 h-1 bg-avalon-glow rounded-full opacity-20 animate-[pulse_4s_infinite]"></div>
               
              <motion.div 
  animate={{ y: [-10, 10] }}
  transition={{
    duration: 4,
    repeat: Infinity,
    repeatType: "reverse",
    ease: "easeInOut"
  }}
>
  <Sparkles className="absolute right-10 top-10 w-32 h-32 text-avalon-cyan/10 group-hover:text-avalon-cyan/20 transition-colors duration-700" />
</motion.div>
            </div>

            <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <div className="w-12 h-12 bg-gradient-to-br from-avalon-cyan to-avalon-glow text-black flex items-center justify-center rounded-lg mb-6 shadow-[0_0_25px_rgba(91,200,232,0.3)]">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-display font-bold text-white mb-2">Skins Exclusivas (Privadas)</h3>
                <p className="text-zinc-400 max-w-md text-sm leading-relaxed">
                  Quer algo verdadeiramente único? Encomende um modelo de personagem 100% exclusivo que apenas a sua conta Steam terá permissão para equipar.
                </p>
              </div>
              
              <div className="hidden md:flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-avalon-ice group-hover:text-avalon-cyan transition-colors">
                Ver Opções <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </motion.div>

        </motion.div>
      </div>
    </section>
  );
}