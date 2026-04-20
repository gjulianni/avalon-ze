import { useState } from "react";
import SteamAuth from "../auth/SteamAuth";
import avalonIcon from '../../assets/avalon.png';
import { Menu, X } from "lucide-react";
import { useNavigate, useLocation } from 'react-router-dom';

  
  export default function Nav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const location = useLocation(); 

  const handleTrackingClick = (e: React.MouseEvent) => {
    e.preventDefault();

    if (location.pathname === '/home') {
      document.getElementById('tracking')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/home#tracking');
    }
  };

  const handleLogoClick = () => {
    navigate('/home');
  };

  const handleQuestsClick = () => {
    navigate('/quests');
  };

  const handleStoreClick = () => {
    navigate('/store')
  }

  const handleInventoryClick = () => {
    navigate('/inventory');
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleMobileNavigation = (path: string) => {
  setMobileMenuOpen(false); // 1. Fecha o menu
  navigate(path);           // 2. Redireciona o usuário
};

  return (
  <div className="bg-avalon-black text-avalon-text font-sans selection:bg-white selection:text-black">
    <nav className="fixed w-full z-50 border-b border-avalon-border/50 bg-gradient-to-b from-avalon-black/90 via-avalon-black/80 to-avalon-black/60 backdrop-blur-lg shadow-lg shadow-black/20">
      <div className="px-3 sm:px-4 h-16 sm:h-20 flex items-center justify-between gap-4">
        
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0 min-w-fit">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/90 flex items-center justify-center overflow-hidden shadow-lg">
            <img src={avalonIcon} onClick={handleLogoClick} alt="Avalon Logo" className="w-full h-full object-cover cursor-pointer" />
          </div>
          <span onClick={handleLogoClick} className="font-display cursor-pointer font-bold text-lg sm:text-2xl tracking-widest text-white drop-shadow-sm">AVALON</span>
        </div>

        <div className="hidden lg:flex gap-2 xl:gap-4 flex-1 justify-center items-center">
          <a onClick={handleLogoClick} className="px-4 py-2 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-[0.2em] text-zinc-200 hover:text-avalon-cyan hover:bg-avalon-cyan/10 transition-all duration-300 cursor-pointer">
            Home
          </a>
          <a href="#tracking" onClick={handleTrackingClick} className="px-4 py-2 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-[0.2em] text-zinc-200 hover:text-avalon-cyan hover:bg-avalon-cyan/10 transition-all duration-300 cursor-pointer">
            Tracking
          </a>
          <a onClick={handleQuestsClick} className="px-4 py-2 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-[0.2em] text-zinc-200 hover:text-avalon-cyan hover:bg-avalon-cyan/10 transition-all duration-300 cursor-pointer">
            Missões
          </a>
          <a onClick={handleInventoryClick} className="px-4 py-2 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-[0.2em] text-zinc-200 hover:text-avalon-cyan hover:bg-avalon-cyan/10 transition-all duration-300 cursor-pointer">
            Inventário
          </a>
        </div>

        <div className="flex items-center gap-2 md:gap-3 flex-shrink-0 min-w-fit">
          <div className="hidden lg:flex items-center gap-2 md:gap-3">
            <button onClick={handleStoreClick} className="px-3 md:px-6 py-2 bg-gradient-to-r from-avalon-cyan to-avalon-glow text-black font-bold text-xs md:text-sm hover:from-avalon-glow hover:to-avalon-cyan transition-all duration-300 rounded-sm shadow-lg hover:shadow-avalon-cyan/25 hover:scale-105">
              STORE
            </button>
            <SteamAuth />
          </div>

          <button
            onClick={toggleMobileMenu}
            className="lg:hidden p-2 text-white hover:bg-avalon-dark/50 rounded transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-avalon-border/50 bg-avalon-black/95 backdrop-blur-lg">
          <div className="px-4 py-4 space-y-4">
            <div className="space-y-1 mb-4 flex flex-col">
              <a
                onClick={() => handleMobileNavigation('/')}
                className="px-4 py-3 rounded-lg text-xs font-black uppercase tracking-[0.2em] text-zinc-400 hover:text-avalon-cyan hover:bg-avalon-cyan/10 transition-all duration-300 cursor-pointer"
              >
                Home
              </a>
              <a
                onClick={() => handleMobileNavigation('/tracking')}
                className="px-4 py-3 rounded-lg text-xs font-black uppercase tracking-[0.2em] text-zinc-400 hover:text-avalon-cyan hover:bg-avalon-cyan/10 transition-all duration-300 cursor-pointer"
              >
                Tracking
              </a>
              <a
                onClick={() => handleMobileNavigation('/quests')}
                className="px-4 py-3 rounded-lg text-xs font-black uppercase tracking-[0.2em] text-zinc-400 hover:text-avalon-cyan hover:bg-avalon-cyan/10 transition-all duration-300 cursor-pointer"
              >
                Missões
              </a>
              <a
                onClick={() => handleMobileNavigation('/inventory')}
                className="px-4 py-3 rounded-lg text-xs font-black uppercase tracking-[0.2em] text-zinc-400 hover:text-avalon-cyan hover:bg-avalon-cyan/10 transition-all duration-300 cursor-pointer"
              >
                Inventário
              </a>
            </div>

            <div className="flex flex-col gap-3 pt-4 border-t border-avalon-border/30">
              <button 
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleStoreClick();
                }} 
                className="w-full px-4 py-3 bg-gradient-to-r from-avalon-cyan to-avalon-glow text-black font-bold text-sm hover:from-avalon-glow hover:to-avalon-cyan transition-all duration-300 rounded-sm shadow-lg"
              >
                STORE
              </button>
              <div className="w-full" onClick={() => setMobileMenuOpen(false)}>
                <SteamAuth />
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  </div>
)
}