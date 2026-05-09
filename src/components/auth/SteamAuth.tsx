// src/components/SteamAuth.tsx
import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { formatDate, formatDuration } from './helpers';


interface HudInfoRowProps {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  highlight?: boolean;
}

const HudInfoRow: React.FC<HudInfoRowProps> = ({ label, value, mono = false, highlight = false }) => {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">
        {label}
      </span>
      <span
        className={`
          text-xs font-medium
          ${mono ? 'font-mono' : ''}
          ${highlight ? 'text-[#e4ae39]' : 'text-zinc-300'}
          ${!value || value === '--' ? 'text-zinc-600' : ''}
        `}
      >
        {value || '--'}
      </span>
    </div>
  );
};

/**
 * Separador estilo HUD com linha tracejada
 */
const HudDivider: React.FC = () => (
  <div className="relative py-2">
    <div className="border-t border-dashed border-zinc-700/50" />
    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1 bg-zinc-600 rounded-full" />
    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-1 bg-zinc-600 rounded-full" />
  </div>
);

/**
 * Seção do card com título estilo HUD
 */
interface HudSectionProps {
  title: string;
  children: React.ReactNode;
  accentColor?: string;
}

const HudSection: React.FC<HudSectionProps> = ({ title, children, accentColor = '#e4ae39' }) => (
  <div className="space-y-1">
    <div className="flex items-center gap-2 mb-2">
      <div className="w-1.5 h-1.5 rounded-sm" style={{ backgroundColor: accentColor }} />
      <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
        {title}
      </h4>
      <div className="flex-1 h-px bg-gradient-to-r from-zinc-700/50 to-transparent" />
    </div>
    {children}
  </div>
);

export default function SteamAuth() {
  const { user, loading, logout, loginUrl, isVip } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  const navigate = useNavigate();

  // Usando diretamente a URL que já vem configurada do seu Contexto!
  const handleLogin = () => {
    window.location.href = loginUrl;
  };

  const handleLogout = async () => {
    navigate('/', { replace: true });
    await logout();
  };

  const handleStoreClick = () => {
    navigate('/store');
  }

  if (loading) {
    return <div className="h-10 w-40 bg-zinc-800 animate-pulse rounded-md"></div>;
  }

  const isVipActive = isVip !== null && isVip.status === "ACTIVE";

 
  return (
  <div className="flex items-center w-full justify-center">
    {user ? (
      <div className="relative w-full md:w-auto">
        {/* ═══════════════════════════════════════════════════ */}
        {/* BOTÃO DO PERFIL (Gatilho do Dropdown)             */}
        {/* ═══════════════════════════════════════════════════ */}
        <button
          onClick={() => setIsProfileOpen(!isProfileOpen)}
          className={`
            flex items-center justify-center gap-4 
            w-full md:w-auto
            bg-zinc-900/90 
            pl-4 pr-4 py-2 
            rounded-md 
            cursor-pointer 
            transition-all duration-300 
            hover:bg-zinc-800/80 
            border ${isProfileOpen ? 'border-zinc-500' : 'border-transparent'}
            active:scale-[0.98]
            group
          `}
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={user.avatar}
                alt={user.name}
                className={`
                  w-8 h-8 rounded-full object-cover transition-colors
                  ${isVipActive ? 'ring-2 ring-[#5bc8e8] ring-offset-1 ring-offset-zinc-900' : 'border border-zinc-600 group-hover:border-zinc-400'}
                `}
              />
              {isVipActive && (
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#5bc8e8] rounded-full border-2 border-zinc-900 flex items-center justify-center">
                  <svg className="w-1.5 h-1.5 text-zinc-900" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
              )}
            </div>
            <div className="flex flex-col items-start">
              <span className="text-white text-sm font-bold leading-tight max-w-full truncate">
                {user.name}
              </span>
              <span className="text-zinc-500 text-[10px] font-mono tracking-wide">
                ID: {user.steamid?.slice(-4) || '----'}
              </span>
            </div>
          </div>

          {/* Ícone Chevron para indicar menu expansível */}
          <svg 
            className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

          {/* ═══════════════════════════════════════════════════ */}
          {/* DROPDOWN REFATORADO — GLASSMORPHISM HUD           */}
          {/* ═══════════════════════════════════════════════════ */}
          {isProfileOpen && (
            <>
              {/* Overlay para fechar ao clicar fora */}
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsProfileOpen(false)}
              />

              <div
                className="
                  absolute right-0 mt-3 w-80
                  bg-zinc-950/85
                  backdrop-blur-md
                  border border-white/10
                  rounded-lg
                  shadow-[0_8px_32px_rgba(0,0,0,0.6),0_0_1px_rgba(255,255,255,0.1)]
                  z-50
                  overflow-hidden
                  animate-in fade-in zoom-in-95
                  duration-200
                  ease-out
                "
              >
                {/* Glow sutil no topo */}
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#e4ae39]/20 to-transparent" />

                {/* Header do dropdown */}
                <div className="relative p-4 pb-3 ">
                  <button
                    onClick={() => setIsProfileOpen(false)}
                    className="
                    absolute top-3 right-3 
                    w-6 h-6 
                    flex items-center justify-center 
                    rounded-full 
    bg-red-500/10 
    border border-red-500/20 
    text-red-500 
    hover:bg-red-500 
    hover:text-white 
    hover:border-red-500 
    transition-all duration-200 
    group
  "
                    title="Fechar"
                  >
                    <span className="text-[10px] font-black group-hover:scale-110 transition-transform">
                      ✕
                    </span>
                  </button>
                  <div className="flex items-center gap-3">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className={`
                        w-12 h-12 rounded-lg object-cover flex-shrink-0
                        ${isVipActive ? 'ring-2 ring-[#5bc8e8]/40' : 'border border-zinc-600'}
                      `}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white text-sm font-bold truncate">
                        {user.name}
                      </h3>
                      <p className="text-zinc-500 text-[10px] font-mono mt-0.5">
                        STEAM_{user.steamid || '00000000000000000'}
                      </p>
                      
                    </div>
                  </div>
                </div>

                <HudDivider />

                {/* Seção: INFORMAÇÕES DA CONTA */}
                <div className="px-4 py-2">
                  <HudSection title="Conta" accentColor="#71717a">
                    <HudInfoRow
                      label="Steam ID"
                      value={user.steamid || '--'}
                      mono
                    />
                    <HudInfoRow
                      label="Última Sessão"
                      value={formatDate(new Date().toISOString())}
                      mono
                    />
                  </HudSection>
                </div>

                <HudDivider />

                {/* Seção: STATUS VIP — ESTRUTURA PRESERVADA */}
                <div className="px-4 py-2">
  {(() => {
    const isVipActive = isVip?.status === "ACTIVE";
    const statusColor = isVipActive ? "#5bc8e8" : "#e4ae39";
    const statusTextClass = isVipActive ? "text-avalon-cyan" : "text-[#e4ae39]";

    return (
      <HudSection title="Status VIP" accentColor={statusColor}>
        {/* Grid 2x2 para simetria visual */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          {/* Status */}
          <div className="py-1.5">
            <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest block mb-1">
              Status
            </span>
            <span className={`text-xs font-bold ${isVip ? statusTextClass : 'text-zinc-600'}`}>
              {isVip?.status || 'Nenhum'}
            </span>
          </div>

          {/* Grupo */}
          <div className="py-1.5">
            <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest block mb-1">
              Grupo
            </span>
            <span className={`text-xs font-medium ${isVipActive ? 'text-zinc-200' : 'text-zinc-200'}`}>
              {isVip?.group || '--'}
            </span>
          </div>

          {/* Validade */}
          <div className="py-1.5">
            <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest block mb-1">
              Expira Em
            </span>
            <span className={`text-xs font-mono ${isVipActive ? 'text-zinc-200' : 'text-zinc-200'}`}>
              {isVip ? formatDate(isVip.expiresAt) : '--'}
            </span>
          </div>

          {/* Duração */}
          <div className="py-1.5">
            <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest block mb-1">
              Duração
            </span>
            <span className={`text-xs font-mono ${isVipActive ? 'text-zinc-200' : 'text-zinc-200'}`}>
              {formatDuration(isVip?.durationDays)}
            </span>
          </div>
        </div>
      </HudSection>
    );
  })()}
</div>

                <HudDivider />

                {/* Footer com ações */}
                <div className="p-4 pt-2 space-y-2">
  {/* Botão: Área VIP (se não for VIP) ou Renovar VIP */}
 {!isVipActive && (
    <button
      onClick={() => {
        handleStoreClick();
      }}
      className={`
        w-full flex items-center justify-center gap-2
        px-4 py-2.5 rounded-md
        text-xs font-bold uppercase tracking-wider
        transition-all duration-200
        bg-[#e4ae39]/10 border border-[#e4ae39]/30 text-[#e4ae39] hover:bg-[#e4ae39]/20 hover:border-[#e4ae39]/50
        text-zinc-400 hover:bg-zinc-700/60 hover:text-zinc-200
      `}
    >
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
      Adquirir VIP
    </button>
  )}
  
                  <button
                    onClick={handleLogout}
                    className="
                      w-full flex items-center justify-center gap-2
                      px-4 py-2.5 rounded-md
                      bg-transparent border border-red-500/20
                      text-zinc-500 text-xs font-bold uppercase tracking-wider
                      transition-all duration-200
                      hover:bg-red-500/10 hover:border-red-500/40 hover:text-red-400
                    "
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 0 013 3v1" />
                    </svg>
                    Encerrar Sessão
                  </button>
                </div>

                {/* Glow sutil na base */}
                <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-zinc-700/30 to-transparent" />
              </div>
            </>
          )}
        </div>
      ) : (
        /* ═══════════════════════════════════════════════════ */
        /* BOTÃO DE LOGIN COM STEAM                            */
        /* ═══════════════════════════════════════════════════ */
        <button
          onClick={handleLogin}
          className="
            flex items-center justify-center gap-2
            w-full md:w-auto
            px-6 py-2.5 
            bg-[#171a21] hover:bg-[#2a303c] 
            border border-zinc-700 hover:border-zinc-600
            text-white rounded-md 
            font-semibold 
            transition-all duration-200
            hover:shadow-[0_0_16px_rgba(228,174,57,0.08)]
            active:scale-[0.98]
          "
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z"/>
          </svg>
          Login com Steam
        </button>
      )}
    </div>
  );
};