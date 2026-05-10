import React, { useState, useEffect } from 'react';
import Nav from '../../components/nav/Nav';
import { useAuth } from '../../contexts/AuthContext';
import { getAuthHeaders } from '../../contexts/AuthContext';


interface Skin {
  id: string;
  name: string;
  paint_index: string;
  image: string;
  weapon: { id: string; name: string; };
  rarity: { color: string; name: string; };
  min_float: number;
  max_float: number;
  stattrak: boolean;
}

interface WeaponBase {
  id: string;
  name: string;
  description: string;
  category: { id: string; name: string; };

  image: string;
}

interface InventoryItem {
  weaponName: string;
  paintKit: number;
  wearFloat: number;
  seed: number;
  isEquipped?: boolean;
}

const Inventory: React.FC = () => {
 
  const [allSkins, setAllSkins] = useState<Skin[]>([]);
  const [baseWeapons, setBaseWeapons] = useState<WeaponBase[]>([]);
  const [userInventory, setUserInventory] = useState<Record<string, InventoryItem>>({});
  
  // Estados de UI
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('Tudo');
  const [selectedWeapon, setSelectedWeapon] = useState<WeaponBase | null>(null);
  const [isEquipping, setIsEquipping] = useState(false);
  const [isQuickEquipping, setIsQuickEquipping] = useState(false);

  // Estados de Customização
  const [selectedSkin, setSelectedSkin] = useState<Skin | null>(null);
  const [tempFloat, setTempFloat] = useState(0.0);
  const [tempSeed, setTempSeed] = useState(0);
  const [tempStatTrak, setTempStatTrak] = useState(false);
  

  const [skinSearchTerm, setSkinSearchTerm] = useState('');
  const { user, loading: authLoading } = useAuth();

  const getWearName = (f: number) => {
    if (f <= 0.07) return { text: 'Nova de Fábrica', color: '#5bc8e8' };
    if (f <= 0.15) return { text: 'Pouco Usada', color: '#a8d4f0' };
    if (f <= 0.38) return { text: 'Testada em Campo', color: '#f0f0f0' };
    if (f <= 0.45) return { text: 'Bem Desgastada', color: '#888' };
    return { text: 'Veterana de Guerra', color: '#555' };
  };

  const handleSelectSkin = (skin: Skin) => {
    setSelectedSkin(skin);
    setTempFloat(skin.min_float); 
    setTempSeed(Math.floor(Math.random() * 1001));
    setTempStatTrak(false);
  };

  // Fecha o modal e limpa tudo
  const closeCustomizer = () => {
    setSelectedWeapon(null);
    setSelectedSkin(null);
    setSkinSearchTerm(''); // Limpa a busca ao sair
  };

  const categories = ['Tudo', 'Rifles', 'Pistols', 'SMGs', 'Heavy', 'Knives', 'Gloves'];

  const filteredWeapons = baseWeapons.filter(w => {
    if (activeCategory === 'Tudo') return true;
    return w.category.name === activeCategory; 
  });

  // Filtra as skins da arma selecionada baseada na busca
  const filteredSkinsForModal = allSkins.filter(skin => {
    if (!selectedWeapon) return false;
    const matchesWeapon = skin.weapon.name === selectedWeapon.name;
    const matchesSearch = skin.name.toLowerCase().includes(skinSearchTerm.toLowerCase());
    return matchesWeapon && matchesSearch;
  });

 useEffect(() => {
  const initArsenal = async () => {
    if (authLoading || !user) return;
    
    try {
      const [skinsRes, weaponsRes, validIdsRes] = await Promise.all([
        fetch('https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/skins.json'),
        fetch('https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/base_weapons.json'),
        fetch(`${import.meta.env.VITE_BACKEND_URL}/api/skins/valid-ids`) 
      ]);

      const skinsData = await skinsRes.json();
      const weaponsData = await weaponsRes.json();
      const validIdsResponse = await validIdsRes.json();

      const validIds = validIdsResponse.success ? validIdsResponse.data : [];

      const csgoOnlySkins = skinsData.filter((skin: any) => {
        return skin.paint_index && validIds.includes(skin.paint_index);
      });

      const invRes = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/skins/inventory`, {
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      const invData = await invRes.json();

      if (invData.success && Array.isArray(invData.inventory)) {
        const invMapped = invData.inventory.reduce((acc: any, item: InventoryItem) => {
          acc[item.weaponName] = item;
          return acc;
        }, {});
        setUserInventory(invMapped);
      }

      setAllSkins(csgoOnlySkins); 
      setBaseWeapons(weaponsData);
      setLoading(false);

    } catch (error) {
      console.error("Erro ao inicializar o arsenal:", error);
      setLoading(false);
    }
  };

  initArsenal();
}, [authLoading, user]);

useEffect(() => {
  const handleVisibilityChange = async () => {
      // document.visibilityState === 'visible' garante que só vai rodar quando a aba estiver na tela
      if (document.visibilityState === 'visible' && user) {
        try {
          const invRes = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/skins/inventory`, {
            headers: getAuthHeaders(),
            credentials: 'include',
          });
          
          const invData = await invRes.json();

          if (invData.success && Array.isArray(invData.inventory)) {
            const invMapped = invData.inventory.reduce((acc: Record<string, InventoryItem>, item: InventoryItem) => {
              acc[item.weaponName] = item;
              return acc;
            }, {});
            
            setUserInventory(invMapped);
          }
        } catch (error) {
          console.error("Erro ao sincronizar inventário em background:", error);
        }
      }
    };

    // Fica 'à escuta' da mudança de visibilidade do documento
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Função de limpeza de memória do React
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user]);

  const handleEquip = async (weaponName: string, paintKit: string, float: number, seed: number, statTrak: boolean, isQuick: boolean = false) => {
    if (isQuick) {
      setIsQuickEquipping(true);
    } else {
      setIsEquipping(true);
    }
    try {
      await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/skins/equip`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          weaponName,
          paintKit: Number(paintKit),
          wearFloat: float,
          seed: Number(seed),
          statTrak
        })
      });
      
      setUserInventory(prev => {
  const newState = { ...prev };
  
  const isKnife = weaponName.startsWith('knife') || weaponName === 'bayonet';

  if (isKnife) {
    Object.keys(newState).forEach(key => {
      if (key.startsWith('knife') || key === 'bayonet') {
        newState[key] = { ...newState[key], isEquipped: false };
      }
    });
  }

  newState[weaponName] = { 
    weaponName, 
    paintKit: Number(paintKit), 
    wearFloat: float, 
    seed: Number(seed),
    isEquipped: isKnife ? true : undefined 
  };

  return newState;
});
      
      closeCustomizer();
    } catch (error) {
      alert("Erro ao sincronizar.");
    } finally {
      setIsEquipping(false);
      setIsQuickEquipping(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-avalon-black grid-pattern noise-overlay flex items-center justify-center">
        <div className="p-20 text-center glow-text animate-pulse font-mono uppercase tracking-[0.5em]">
          {authLoading ? 'Autenticando...' : 'Sincronizando...'}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-avalon-black grid-pattern noise-overlay pb-20">
    <Nav />
<div className="max-w-full mx-auto pt-20 px-8">
  <section className="relative overflow-hidden border-b border-zinc-800 bg-zinc-900/50 py-12 px-6">
   <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-16 lg:flex-row lg:gap-24">

      {/* LEFT — textos */}
      <div className="flex-1 min-w-0 space-y-6 text-center lg:text-left z-20 w-full">
        <div className="flex flex-col items-center gap-5 lg:flex-row lg:justify-start">
          <div className="relative shrink-0">
            <img
              src={user?.avatar}
              alt="Avatar"
              className="h-32 w-32 rounded-full border-2 border-[rgb(38,199,220)] object-cover shadow-[0_0_20px_rgba(38,199,220,0.4)]"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="flex items-baseline gap-x-2 text-4xl font-extrabold tracking-tight text-white whitespace-nowrap">
              Inventário de
              <span className="text-gradient-ice truncate max-w-[280px] sm:max-w-[350px] lg:max-w-[450px]">
                {user?.name || 'Carregando...'}
              </span>
            </h1>
          </div>
        </div>

        <p className="mt-6 max-w-lg mx-auto lg:mx-0 text-lg leading-relaxed text-zinc-400">
          Gerencie seu inventário do servidor de{' '}
          <span className="text-zinc-200 font-medium">Zombie Escape</span>.
          Personalize suas skins e, ao entrar no jogo, sincronize digitando{' '}
          <code className="ml-0.5 rounded-md font-mono text-base font-bold text-[rgb(38,199,220)] shadow-sm">
            !sync
          </code>.
        </p>
      </div>

      {/* RIGHT — imagens */}
      <div className="relative h-[350px] sm:h-[450px] w-full max-w-[600px] flex-shrink-0 lg:flex-1 select-none">
        <img
          src="https://cs.money/assets/rs:fit:0:0:0/q:80/f:webp/dpr:1/plain/https://cs.money/reborn/images/landing/tryOnBanner/ak-47.png"
          className="absolute top-0 right-4 w-[85%] z-10 drop-shadow-[0_20px_50px_rgba(236,72,153,0.2)] transition-transform duration-500 hover:scale-105"
          alt="AK-47"
        />
        <img
          src="https://cs.money/assets/rs:fit:0:0:0/q:80/f:webp/dpr:1/plain/https://cs.money/reborn/images/landing/tryOnBanner/karambit.png"
          className="absolute bottom-0 left-4 w-[55%] z-10 drop-shadow-[0_50px_60px_rgba(168,85,247,0.3)] transition-transform duration-500 hover:scale-110"
          alt="Karambit"
        />
      </div>

    </div>
  </section>

        <header className="mb-10 mt-10 animate-fade-in">
          <div className="flex flex-wrap gap-4 mt-6 border-b items-center justify-center border-white/10 pb-4">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`text-[13px] font-mono tracking-[0.2em] uppercase px-4 py-2 transition-all
                  ${activeCategory === cat ? 'text-avalon-blue border-b-2 border-avalon-blue glow-text' : 'text-white/40 hover:text-white'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </header>

<div className="relative w-full">
        <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 transition-all duration-500 ${isQuickEquipping ? 'opacity-20 blur-md pointer-events-none scale-[0.98]' : 'opacity-100 blur-0 scale-100'}`}>
          {filteredWeapons.map((weapon) => {
            const weaponKey = weapon.id.includes('weapon_') ? weapon.id.split('weapon_')[1] : weapon.id;
            const currentSkin = userInventory[weaponKey];
            const equippedSkinData = currentSkin 
              ? allSkins.find(s => Number(s.paint_index) === currentSkin.paintKit && s.weapon.id.includes(weaponKey))
              : null;

            const isKnife = weaponKey.startsWith('knife') || weaponKey === 'bayonet';
            const isEquippedKnife = isKnife && currentSkin?.isEquipped;

            const hasCustomSkin = !!currentSkin;
            const canQuickEquip = isKnife && hasCustomSkin && !isEquippedKnife;

            return (
              <div 
                key={weapon.id}
                onClick={() => setSelectedWeapon(weapon)}
                className={`card-glass p-6 rounded-lg glow-border-hover cursor-pointer relative group animate-fade-in ${
        isEquippedKnife ? 'border-avalon-blue shadow-[0_0_15px_rgba(91,200,232,0.15)]' : ''
      }`}
              >
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${currentSkin ? 'bg-avalon-blue shadow-[0_0_8px_#5bc8e8]' : 'bg-white/10'}`} />
                  <span className="text-[9px] font-mono uppercase tracking-widest opacity-40">
                    {currentSkin ? 'Custom' : 'Stock'}
                  </span>
                </div>
                {isEquippedKnife && (
        <div className="absolute top-3 right-3 bg-avalon-cyan/20 border border-avalon-cyan/50 text-avalon-cyan text-[14px] font-bold px-3 py-1 rounded tracking-widest shadow-[0_0_10px_rgba(91,200,232,0.3)]">
          EQUIPADA
        </div>
      )}

      {canQuickEquip && (
        <button
          onClick={(e) => {
            e.stopPropagation(); 
            if (currentSkin) {
              handleEquip(
                currentSkin.weaponName, 
                String(currentSkin.paintKit), 
                currentSkin.wearFloat, 
                currentSkin.seed, 
                false,
                true
              );
            }
          }}
          className="absolute -top-3 -right-3 z-20 bg-zinc-900 border border-white/10 hover:border-avalon-blue hover:bg-avalon-blue/20 text-white/50 hover:text-avalon-blue text-[10px] font-bold px-3 py-1.5 rounded-lg tracking-[0.2em] transition-all duration-300 shadow-xl flex items-center gap-1.5 hover:scale-105"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path>
          </svg>
          EQUIPAR
        </button>
      )}

                <div className="h-32 flex items-center justify-center mb-4 transition-transform duration-500 group-hover:scale-110">
                  <img src={equippedSkinData ? equippedSkinData.image : weapon.image} alt={weapon.name} className="max-w-full max-h-full object-contain drop-shadow-2xl" />
                </div>

                <div className="border-t border-white/5 pt-4 text-center">
                  <h3 className="text-xs font-bold tracking-widest uppercase text-white/90">{weapon.name}</h3>
                  <p className="text-[9px] font-mono text-avalon-blue mt-1 truncate">
                    {equippedSkinData ? equippedSkinData.name.split('|')[1] : 'SKIN PADRÃO'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        {isQuickEquipping && (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center pointer-events-none animate-fade-in">
      
      {/* Spinner High-Tech duplo */}
      <div className="relative flex items-center justify-center mb-6">
        {/* Anel Externo Rápido */}
        <div className="w-16 h-16 border-4 border-white/5 border-t-avalon-blue rounded-full animate-spin shadow-[0_0_30px_rgba(91,200,232,0.4)]"></div>
        {/* Anel Interno Lento e Reverso */}
        <div className="w-8 h-8 border-4 border-avalon-blue/10 border-b-avalon-blue rounded-full animate-spin absolute" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
      </div>
      
      {/* Textos de Feedback */}
      <div className="flex flex-col items-center text-center px-6 py-4 bg-avalon-black/40 backdrop-blur-sm rounded-xl border border-white/5">
        <h3 className="text-avalon-blue text-[12px] sm:text-[14px] font-mono tracking-[0.3em] font-extrabold uppercase animate-pulse drop-shadow-[0_0_10px_rgba(91,200,232,0.5)]">
          Sincronizando Arsenal
        </h3>
        <p className="text-white/40 text-[9px] font-mono tracking-[0.2em] mt-2 uppercase">
          Enviando dados para o servidor...
        </p>
      </div>

    </div>
  )}
</div>

        {selectedWeapon && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-fade-in">
            <div className="card-glass w-full max-w-6xl p-8 rounded-xl glow-border max-h-[90vh] overflow-hidden relative flex flex-col">
              
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-3xl text-gradient-ice uppercase tracking-tighter glow-text leading-none">{selectedWeapon.name}</h2>
                  <p className="section-label mt-3">Configuração de Pintura e Desgaste</p>
                </div>
                <button onClick={closeCustomizer} className="btn-secondary py-2 px-6 text-[14px]">FECHAR</button>
              </div>

              <div className="flex flex-col lg:flex-row gap-8 overflow-hidden">
                {/* Lado Esquerdo: Busca e Galeria */}
                <div className="flex-1 flex flex-col min-h-0">
                  <div className="mb-4 relative">
                    <input 
                      type="text" 
                      placeholder="FILTRAR POR NOME (EX: ASIIMOV)..." 
                      value={skinSearchTerm}
                      onChange={(e) => setSkinSearchTerm(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-[10px] font-mono text-avalon-blue focus:outline-none focus:border-avalon-blue/50 transition-all uppercase tracking-widest"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto pr-2 custom-scrollbar pb-4">
                    <div onClick={() => handleEquip(selectedWeapon.id.split('weapon_')[1], "0", 0.0, -1, false)} className="bg-white/5 p-4 rounded border border-white/5 hover:border-white/20 cursor-pointer transition-all flex flex-col items-center group">
                      <img src={selectedWeapon.image} className="h-12 opacity-20 mb-2 group-hover:opacity-40 transition-opacity" />
                      <span className="text-[8px] font-mono opacity-40">REMOVER PINTURA</span>
                    </div>

                    {filteredSkinsForModal.map(skin => (
                      <div 
                        key={skin.id}
                        onClick={() => handleSelectSkin(skin)}
                        className={`bg-white/5 p-3 rounded border-none outline-none transition-all cursor-pointer flex flex-col items-center relative group
                          ${selectedSkin?.id === skin.id ? 'border-avalon-blue bg-avalon-blue/10 shadow-[0_0_20px_rgba(91,200,232,0.1)]' : 'border-white/5 hover:border-white/20'}`}
                      >
                        <div className="absolute bottom-0 right-0 w-full h-0.5 border-none outline-none" style={{ backgroundColor: skin.rarity.color }} />
                        <img src={skin.image} className="h-16 mb-2 drop-shadow-lg group-hover:scale-110 transition-transform" />
                        <p className="text-[11px] font-bold truncate w-full text-center opacity-80 uppercase tracking-tighter">
                          {skin.name.split('|')[1]?.trim()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Lado Direito: Laboratório de Customização */}
                <div className="w-full lg:w-80 flex flex-col justify-center border-l border-white/5 pl-8 shrink-0">
                  {selectedSkin ? (
                    <div className="animate-slide-in">
                      <div className="text-center mb-8 relative">
                        <img src={selectedSkin.image} className="h-40 mx-auto drop-shadow-[0_0_40px_rgba(91,200,232,0.4)]" />
                        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-24 h-0.5 bg-gradient-to-r from-transparent via-avalon-blue to-transparent" />
                      </div>

                      <div className="space-y-6">
                        <div>
                          <div className="flex justify-between text-[9px] mb-2 font-mono tracking-widest uppercase">
                            <span className="opacity-40">Wear Float</span>
                            <span style={{ color: getWearName(tempFloat).color }}>{getWearName(tempFloat).text}</span>
                          </div>
                          <input type="range" min={selectedSkin.min_float} max={selectedSkin.max_float} step="0.0001" value={tempFloat} onChange={(e) => setTempFloat(parseFloat(e.target.value))}
                            className="w-full accent-avalon-blue cursor-pointer h-1 bg-white/10 rounded-lg appearance-none" />
                          <div className="text-center text-[10px] mt-2 font-mono text-avalon-blue/50 tracking-widest">{tempFloat.toFixed(5)}</div>
                        </div>

                        <div>
                          <div className="flex justify-between text-[9px] mb-2 font-mono tracking-widest uppercase">
                            <span className="opacity-40">Paint Seed</span>
                            <span className="text-white/80">{tempSeed}</span>
                          </div>
                          <input type="range" min="0" max="1000" step="1" value={tempSeed} onChange={(e) => setTempSeed(parseInt(e.target.value))}
                            className="w-full accent-avalon-blue cursor-pointer h-1 bg-white/10 rounded-lg appearance-none" />
                        </div>

                        {selectedSkin.stattrak && (
                          <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5">
                            <span className="text-[9px] font-mono opacity-40 uppercase tracking-widest">StatTrak™ Module</span>
                            <button onClick={() => setTempStatTrak(!tempStatTrak)} className={`w-8 h-4 rounded-full relative transition-all ${tempStatTrak ? 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.4)]' : 'bg-white/10'}`}>
                              <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${tempStatTrak ? 'left-4.5' : 'left-0.5'}`} />
                            </button>
                          </div>
                        )}

                        <button 
                          disabled={isEquipping}
                          onClick={() => {
  const safeId = selectedWeapon.id.includes('weapon_') ? selectedWeapon.id.split('weapon_')[1] : selectedWeapon.id;
  handleEquip(safeId, selectedSkin.paint_index, tempFloat, tempSeed, tempStatTrak);
}}
                          className="btn-primary w-full group mt-4"
                        >
                          <span className="group-hover:tracking-[0.2em] transition-all">
                            {isEquipping ? 'SINCRONIZANDO...' : 'EQUIPAR AGORA'}
                          </span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center opacity-20 py-20 flex flex-col items-center">
                      <div className="w-12 h-12 border-2 border-dashed border-white/40 rounded-full mb-4 animate-spin-slow" />
                      <p className="text-[10px] font-mono uppercase tracking-[0.3em]">Aguardando Seleção</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Inventory;