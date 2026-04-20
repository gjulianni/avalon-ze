// src/components/SteamAuth.tsx
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function SteamAuth() {
  const { user, loading, logout, loginUrl } = useAuth();
  const navigate = useNavigate();

  // Usando diretamente a URL que já vem configurada do seu Contexto!
  const handleLogin = () => {
    window.location.href = loginUrl;
  };

  const handleLogout = async () => {
    navigate('/', { replace: true });
    await logout();
  };

  if (loading) {
    return <div className="h-10 w-40 bg-zinc-800 animate-pulse rounded-md"></div>;
  }

  return (
    <div className="flex items-center">
     {user ? (
        // --- LOGGED IN STATE ---
        <div className="flex items-center gap-4 bg-zinc-900 border border-zinc-700 pl-4 pr-2 py-2 rounded-md">
          <div className="flex items-center gap-3">
            <img 
              src={user.avatar} 
              alt={user.name} 
              className="w-8 h-8 rounded-full border border-zinc-600"
            />
            <div className="flex flex-col">
              <span className="text-white text-sm font-bold leading-tight">{user.name}</span>
              {/* Confirme se a propriedade no seu backend é steamid ou id */}
              <span className="text-zinc-500 text-xs font-mono">ID: {user.steamid?.slice(-4)}</span>
            </div>
          </div>
          
          <div className="w-px h-8 bg-zinc-700"></div>
          
          <button 
            onClick={handleLogout}
            className="text-zinc-400 hover:text-red-400 text-sm font-semibold px-2 transition-colors"
            title="Sair"
          >
            Logout
          </button>
        </div>
      ) : (
        // --- LOGGED OUT STATE ---
        <button 
          onClick={handleLogin}
          className="flex items-center gap-2 px-6 py-2.5 bg-[#171a21] hover:bg-[#2a303c] border border-zinc-700 text-white rounded-md font-semibold transition-all duration-300"
        >
          <img 
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Steam_icon_logo.svg/960px-Steam_icon_logo.svg.png" 
            alt="Steam Logo" 
            className="w-5 h-5" 
          />
          Login com Steam
        </button>
      )}
    </div>
  );
}