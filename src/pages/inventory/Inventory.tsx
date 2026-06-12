import React, { useState, useEffect } from 'react';
import Nav from '../../components/nav/Nav';
import { useAuth } from '../../contexts/AuthContext';
import { getAuthHeaders } from '../../contexts/AuthContext';
import ctIcon from '../../assets/ct.webp'; 
import trIcon from '../../assets/tr.webp';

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

// Interface atualizada para o formato do CS2 (Adesivos embutidos na arma)
interface InventoryItem {
  weaponName: string;
  paintKit: number;
  wearFloat: number;
  seed: number;
  team: number;
  nameTag?: string | null;
  isEquipped?: boolean;
  sticker_0?: string;
  sticker_1?: string;
  sticker_2?: string;
  sticker_3?: string;
  sticker_4?: string;
}

interface Sticker {
  id: string;
  name: string;
  image: string;
  rarity: { color: string; name: string; };
}

const Inventory: React.FC = () => {
 
  const [allSkins, setAllSkins] = useState<Skin[]>([]);
  const [baseWeapons, setBaseWeapons] = useState<WeaponBase[]>([]);

 const [userInventory, setUserInventory] = useState<Record<2 | 3, Record<string, InventoryItem>>>({ 2: {}, 3: {} });
  const [activeTeam, setActiveTeam] = useState<2 | 3>(3);
  const [userMusic, setUserMusic] = useState<Record<2 | 3, number | null>>({ 2: null, 3: null }); 
  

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
  const [tempNameTag, setTempNameTag] = useState<string>('');

  const [allStickers, setAllStickers] = useState<Sticker[]>([]);
  const [activeTab, setActiveTab] = useState<'skins' | 'stickers'>('skins'); 
  const [stickerSearchTerm, setStickerSearchTerm] = useState('');
  const [visibleStickersCount, setVisibleStickersCount] = useState(50);

  const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: '' });

  const showNotification = (message: string) => {
    setToast({ show: true, message });
    setTimeout(() => setToast({ show: false, message: '' }), 4000);
  };

  // O CS2 suporta no MÁXIMO 5 adesivos por arma (Slots 0 a 4)
  const [tempStickers, setTempStickers] = useState<(Sticker | null)[]>(Array(5).fill(null));
  const [tempStickerWears, setTempStickerWears] = useState<number[]>(Array(5).fill(0.0));
  const [activeStickerSlot, setActiveStickerSlot] = useState<number>(0);
  
  const [skinSearchTerm, setSkinSearchTerm] = useState('');
  const { user, loading: authLoading, isVip } = useAuth();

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
    setTempNameTag('');
  };

  const categories = ['Tudo', 'Rifles', 'Pistols', 'SMGs', 'Heavy', 'Knives', 'Gloves', 'Music Kits'];

  const filteredWeapons = baseWeapons.filter(w => {
    if (activeCategory === 'Tudo') return true;
    return w.category.name === activeCategory; 
  });

  const filteredSkinsForModal = allSkins.filter(skin => {
    if (!selectedWeapon) return false;
    const matchesWeapon = skin.weapon.name === selectedWeapon.name;
    const matchesSearch = skin.name.toLowerCase().includes(skinSearchTerm.toLowerCase());
    return matchesWeapon && matchesSearch;
  });

const parseInventoryData = (invData: any) => {
    if (invData.success) {
      if (Array.isArray(invData.inventory)) {
        const invMapped: Record<2 | 3, Record<string, InventoryItem>> = { 2: {}, 3: {} };
        invData.inventory.forEach((item: InventoryItem) => {
          if (item.team === 2 || item.team === 3) {
            invMapped[item.team as 2 | 3][item.weaponName] = item;
          }
        });
        setUserInventory(invMapped);
      }
      if (invData.activeMusic) {
        setUserMusic({
          2: invData.activeMusic[2] || null,
          3: invData.activeMusic[3] || null
        });
      }
    }
  };

  useEffect(() => {
    const initArsenal = async () => {
      if (authLoading || !user) return;
      try {
        const [skinsRes, weaponsRes, stickersRes, musicRes] = await Promise.all([
          fetch('https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/skins.json'),
          fetch('https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/base_weapons.json'),
          fetch('https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/stickers.json'),
          fetch('https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/music_kits.json')
        ]);

        const skinsData = await skinsRes.json();
        const weaponsData = await weaponsRes.json();
        const stickersData = await stickersRes.json();
        const musicData = await musicRes.json();
        let completeSkinsList = skinsData.filter((skin: any) => skin.paint_index);

        const gloveBasesMap = new Map<string, WeaponBase>();
        completeSkinsList.forEach((skin: any) => {
          if (skin.category?.name === 'Gloves' && skin.weapon) {
            if (!gloveBasesMap.has(skin.weapon.id)) {
              gloveBasesMap.set(skin.weapon.id, {
                id: skin.weapon.id, 
                name: skin.weapon.name,
                description: 'Luvas Customizadas',
                category: { id: 'sfui_invpanel_filter_gloves', name: 'Gloves' },
                image: skin.image 
              });
            }
          }
        });

        const mappedMusicKits = musicData.map((m: any) => ({
          id: m.id,
          name: `Trilha Sonora | ${m.name}`,
          paint_index: m.id.replace(/\D/g, ''), 
          image: m.image,
          weapon: { id: 'weapon_musickit', name: 'Trilhas Sonoras' },
          rarity: { color: '#4b69ff', name: 'High Grade' },
          min_float: 0,
          max_float: 0,
          stattrak: false
        }));

        const musicWeaponBase: WeaponBase = {
          id: 'weapon_musickit',
          name: 'Trilhas Sonoras',
          description: 'Music Kits Globais',
          category: { id: 'music', name: 'Music Kits' },
          image: mappedMusicKits[0]?.image || '' 
        };

       const filteredWeaponsData = weaponsData.filter((w: any) => w.category?.name !== 'Gloves');
        const finalBaseWeapons = [...filteredWeaponsData, ...Array.from(gloveBasesMap.values()), musicWeaponBase];
        
        completeSkinsList = [...completeSkinsList, ...mappedMusicKits];

        const invRes = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/skins/inventory`, { headers: getAuthHeaders(), credentials: 'include' });
        const invData = await invRes.json();

        parseInventoryData(invData);
        setAllSkins(completeSkinsList); 
        setBaseWeapons(finalBaseWeapons);
        setAllStickers(stickersData);
        setLoading(false);
      } catch (error) { console.error("Erro ao inicializar:", error); setLoading(false); }
    };
    initArsenal();
  }, [authLoading, user]);

useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible' && user) {
        try {
          const invRes = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/skins/inventory`, { headers: getAuthHeaders(), credentials: 'include' });
          parseInventoryData(await invRes.json());
        } catch (error) { console.error("Erro bg sync:", error); }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [user]);

const handleEquip = async (
    weaponName: string, 
    paintKit: string, 
    float: number, 
    seed: number, 
    statTrak: boolean, 
    nameTagStr: string | null = null,
    isQuick: boolean = false
  ) => {

    if (weaponName === 'musickit') {
      if (isQuick) setIsQuickEquipping(true); else setIsEquipping(true);
      try {
        await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/skins/equip-music`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
          body: JSON.stringify({ musicId: Number(paintKit), team: activeTeam })
        });
        
        setUserMusic(prev => ({ ...prev, [activeTeam]: Number(paintKit) }));
        closeCustomizer();
        showNotification("Trilha sonora equipada com sucesso!");
      } catch (error) { alert("Erro ao sincronizar Trilha Sonora."); } 
      finally { setIsEquipping(false); setIsQuickEquipping(false); }
      return;
    }

    if (isQuick) setIsQuickEquipping(true); else setIsEquipping(true);
    try {
      await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/skins/equip`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          weaponName, paintKit: Number(paintKit), wearFloat: float, seed: Number(seed), statTrak,
          nameTag: nameTagStr,
          team: activeTeam 
        })
      });
      
   setUserInventory(prev => {
        const newState = { 2: { ...prev[2] }, 3: { ...prev[3] } } as Record<2 | 3, Record<string, InventoryItem>>;
        const isKnife = weaponName.startsWith('knife') || weaponName === 'bayonet';
        const isGlove = weaponName.includes('gloves') || weaponName.includes('handwraps');

        if (isKnife) {
          Object.keys(newState[activeTeam]).forEach(key => {
            if (key.startsWith('knife') || key === 'bayonet') {
              newState[activeTeam][key] = { ...newState[activeTeam][key], isEquipped: false };
            }
          });
        }

        if (isGlove) {
          Object.keys(newState[activeTeam]).forEach(key => {
            if (key.includes('gloves') || key.includes('handwraps')) {
              newState[activeTeam][key] = { ...newState[activeTeam][key], isEquipped: false };
            }
          });
        }

        newState[activeTeam][weaponName] = { 
          ...(newState[activeTeam][weaponName] || {}),
          weaponName, paintKit: Number(paintKit), wearFloat: float, seed: Number(seed), team: activeTeam,
          nameTag: nameTagStr,
          isEquipped: (isKnife || isGlove) ? true : undefined
        };
        return newState;
      });
      closeCustomizer();
    } catch (error) { alert("Erro ao sincronizar."); } finally { setIsEquipping(false); setIsQuickEquipping(false); }
  };

  const filteredStickersForModal = allStickers.filter(s => s.name.toLowerCase().includes(stickerSearchTerm.toLowerCase())).slice(0, 100);
  const visibleStickers = filteredStickersForModal.slice(0, visibleStickersCount);
  const hasMoreStickers = visibleStickersCount < filteredStickersForModal.length;

  const handleEquipStickers = async () => {
    if (!selectedWeapon) return;
    setIsEquipping(true);
    
    try {
      const safeId = selectedWeapon.id.replace('base_weapon-', '').replace('weapon_', '');
      const getStickerId = (sticker: Sticker | null) => sticker ? parseInt(sticker.id.replace(/\D/g, '')) : 0;

      await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/stickers/equip`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          weaponName: safeId,
          team: activeTeam,
          slot0: getStickerId(tempStickers[0]), wear0: tempStickerWears[0],
          slot1: getStickerId(tempStickers[1]), wear1: tempStickerWears[1],
          slot2: getStickerId(tempStickers[2]), wear2: tempStickerWears[2],
          slot3: getStickerId(tempStickers[3]), wear3: tempStickerWears[3],
          slot4: getStickerId(tempStickers[4]), wear4: tempStickerWears[4]
        })
      });

     setUserInventory(prev => {
        const newState = { 2: { ...prev[2] }, 3: { ...prev[3] } } as Record<2 | 3, Record<string, InventoryItem>>;
        const currentData = newState[activeTeam][safeId] || { weaponName: safeId, paintKit: 0, wearFloat: 0.0001, seed: 0, team: activeTeam };
        newState[activeTeam][safeId] = {
          ...currentData,
          sticker_0: `${getStickerId(tempStickers[0])};0;0;0;${tempStickerWears[0]};1;0`,
          sticker_1: `${getStickerId(tempStickers[1])};0;0;0;${tempStickerWears[1]};1;0`,
          sticker_2: `${getStickerId(tempStickers[2])};0;0;0;${tempStickerWears[2]};1;0`,
          sticker_3: `${getStickerId(tempStickers[3])};0;0;0;${tempStickerWears[3]};1;0`,
          sticker_4: `${getStickerId(tempStickers[4])};0;0;0;${tempStickerWears[4]};1;0`,
        };
        return newState;
      });
      closeCustomizer();
    } catch (error) { alert("Erro ao aplicar adesivos."); } finally { setIsEquipping(false); }
  };

  const closeCustomizer = () => {
    setSelectedWeapon(null);
    setSelectedSkin(null);
    setSkinSearchTerm('');
    setStickerSearchTerm('');
    setVisibleStickersCount(50);
    setActiveTab('skins');
    setTempStickers(Array(5).fill(null));
    setTempStickerWears(Array(5).fill(0.0));
    setActiveStickerSlot(0);
    setTempNameTag(''); 
  };

  useEffect(() => {
    if (!isVip || !selectedWeapon || activeTab !== 'stickers') return;
    const weaponKey = selectedWeapon.id.replace('base_weapon-', '').replace('weapon_', '');
    const savedSkin = userInventory[activeTeam][weaponKey]; 

    if (savedSkin) {
      const newTempStickers = [0, 1, 2, 3, 4].map(i => {
        const stickerStr = savedSkin[`sticker_${i}` as keyof InventoryItem] as string;
        if (!stickerStr || stickerStr === "0;0;0;0;0;0;0") return null;
        const [idStr] = stickerStr.split(';');
        const savedId = parseInt(idStr);
        if (!savedId || savedId === 0) return null;
        return allStickers.find(s => s?.id && parseInt(String(s.id).replace(/\D/g, '')) === savedId) || null;
      });
      
      const newTempWears = [0, 1, 2, 3, 4].map(i => {
        const stickerStr = savedSkin[`sticker_${i}` as keyof InventoryItem] as string;
        if (!stickerStr || stickerStr === "0;0;0;0;0;0;0") return 0.0;
        return parseFloat(stickerStr.split(';')[4]) || 0.0;
      });
      
      setTempStickers(newTempStickers); setTempStickerWears(newTempWears);
    } else {
      setTempStickers(Array(5).fill(null)); setTempStickerWears(Array(5).fill(0.0));
    }
  }, [selectedWeapon, activeTab, userInventory, activeTeam, allStickers]);

  if (authLoading || loading) return <div className="min-h-screen bg-avalon-black grid-pattern noise-overlay flex items-center justify-center"><div className="p-20 text-center glow-text animate-pulse font-mono uppercase tracking-[0.5em]">{authLoading ? 'Autenticando...' : 'Sincronizando...'}</div></div>;
   
  return (
    <div className="min-h-screen bg-avalon-black grid-pattern noise-overlay pb-20">
    <Nav />
<div className="max-w-full mx-auto pt-20 px-8">
  <section className="relative overflow-hidden border-b border-zinc-800 bg-zinc-900/50 py-12 px-6">
   <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-16 lg:flex-row lg:gap-24">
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
          <span className="text-zinc-200 font-medium">Zombie Escape CS2</span>.
          Personalize suas skins e, ao entrar no jogo, sincronize digitando{' '}
          <code className="ml-0.5 rounded-md font-mono text-base font-bold text-[rgb(38,199,220)] shadow-sm">
            !wp
          </code>.
        </p>
      </div>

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

<header className="mb-10 mt-10 animate-fade-in flex flex-col xl:flex-row justify-between items-center gap-8 border-b border-white/10 pb-4">
    
    <div className="flex flex-wrap gap-4 items-center justify-center xl:justify-start w-full xl:w-auto">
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

    <div className="bg-zinc-900/80 p-1.5 rounded-xl border border-white/10 flex items-center shadow-lg backdrop-blur-sm relative shrink-0">
      <button
        onClick={() => setActiveTeam(3)}
        className={`flex items-center gap-2.5 px-6 py-2.5 rounded-lg font-mono text-[11px] sm:text-[12px] font-black tracking-widest uppercase transition-all duration-300 relative z-10 
          ${activeTeam === 3 ? 'bg-avalon-blue text-zinc-300 scale-105' : 'text-white/40 hover:text-white/80 hover:bg-white/5'}`}
      >
        <img 
          src={ctIcon} 
          alt="CT" 
          className={`w-5 h-5 transition-all duration-300 ${activeTeam === 3 ? 'opacity-100 drop-shadow-md' : 'opacity-40 grayscale'}`} 
        />
        Contraterrorista
      </button>

      <button
        onClick={() => setActiveTeam(2)}
        className={`flex items-center gap-2.5 px-6 py-2.5 rounded-lg font-mono text-[11px] sm:text-[12px] font-black tracking-widest uppercase transition-all duration-300 relative z-10 
          ${activeTeam === 2 ? 'text-white scale-105' : 'text-white/40 hover:text-white/80 hover:bg-white/5'}`}
      >
        <img 
          src={trIcon} 
          alt="TR" 
          className={`w-5 h-5 transition-all duration-300 ${activeTeam === 2 ? 'opacity-100 drop-shadow-md' : 'opacity-40 grayscale'}`} 
        />
        Terrorista
      </button>
    </div>

  </header>

<div className="relative w-full">
        <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 transition-all duration-500 ${isQuickEquipping ? 'opacity-20 blur-md pointer-events-none scale-[0.98]' : 'opacity-100 blur-0 scale-100'}`}>
          {filteredWeapons.map((weapon) => {
              const weaponKey = weapon.id.includes('weapon_') ? weapon.id.split('weapon_')[1] : weapon.id;
              const isMusic = weapon.category.name === 'Music Kits';
              
              let equippedSkinData = null;
              let isEquippedSpecial = false;
              let hasCustomSkin = false;
              let canQuickEquip = false;
              let displaySkinName = 'PADRÃO';

              if (isMusic) {
                const currentMusicId = userMusic[activeTeam];
                hasCustomSkin = currentMusicId !== null && currentMusicId > 0;
                isEquippedSpecial = hasCustomSkin; // Música equipada sempre fica "highlighted"
                equippedSkinData = hasCustomSkin ? allSkins.find(s => Number(s.paint_index) === currentMusicId && s.weapon.id === weapon.id) : null;
                if (equippedSkinData) displaySkinName = equippedSkinData.name.split('|')[1] || equippedSkinData.name;
              } else {
                const currentSkin = userInventory[activeTeam][weaponKey];
                equippedSkinData = currentSkin ? allSkins.find(s => Number(s.paint_index) === currentSkin.paintKit && s.weapon.id.includes(weaponKey)) : null;
                const isKnife = weaponKey.startsWith('knife') || weaponKey === 'bayonet';
                const isGlove = weapon.category.name === 'Gloves';

                isEquippedSpecial = (isKnife || isGlove) && !!currentSkin?.isEquipped;
                hasCustomSkin = !!currentSkin;
                canQuickEquip = (isKnife || isGlove) && hasCustomSkin && !isEquippedSpecial;
                if (equippedSkinData) displaySkinName = equippedSkinData.name.split('|')[1]?.trim() || equippedSkinData.name;
              }

              return (
               <div 
                  key={weapon.id} 
                  onClick={() => setSelectedWeapon(weapon)} 
                  className={`card-glass p-6 rounded-lg cursor-pointer relative group animate-fade-in 
                    ${!isEquippedSpecial ? 'glow-border-hover' : ''} 
                    ${isEquippedSpecial ? (activeTeam === 3 ? 'border-avalon-blue shadow-[0_0_15px_rgba(91,200,232,0.2)]' : 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)]') : ''}
                  `}
                >
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${hasCustomSkin ? (activeTeam === 3 ? 'bg-avalon-blue shadow-[0_0_8px_#5bc8e8]' : 'bg-red-500 shadow-[0_0_8px_#ef4444]') : 'bg-white/10'}`} />
                    <span className="text-[9px] font-mono uppercase tracking-widest opacity-40">{hasCustomSkin ? 'Custom' : 'Stock'}</span>
                  </div>
                  {isEquippedSpecial && (
                    <div className={`absolute top-3 right-3 text-[14px] font-bold px-3 py-1 rounded tracking-widest ${activeTeam === 3 ? 'bg-avalon-cyan/20 border-avalon-cyan/50 text-avalon-cyan shadow-[0_0_10px_rgba(91,200,232,0.3)]' : 'bg-red-500/20 border-red-500/50 text-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]'}`}>
                      EQUIPADA {activeTeam === 3 ? 'CT' : 'TR'}
                    </div>
                  )}
                  {canQuickEquip && !isMusic && (
                    <button onClick={(e) => { 
                      e.stopPropagation(); 
                      const currentSkin = userInventory[activeTeam][weaponKey];
                      if (currentSkin) handleEquip(currentSkin.weaponName, String(currentSkin.paintKit), currentSkin.wearFloat, currentSkin.seed, false, currentSkin.nameTag || null, true) 
                    }} className="absolute -top-3 -right-3 z-20 bg-zinc-900 border border-white/10 hover:border-avalon-blue hover:bg-avalon-blue/20 text-white/50 hover:text-avalon-blue text-[10px] font-bold px-3 py-1.5 rounded-lg tracking-[0.2em] transition-all duration-300 shadow-xl flex items-center gap-1.5 hover:scale-105">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                      EQUIPAR
                    </button>
                  )}
                  <div className="h-32 flex items-center justify-center mb-4 transition-transform duration-500 group-hover:scale-110">
                    <img src={equippedSkinData ? equippedSkinData.image : weapon.image} alt={weapon.name} className="max-w-full max-h-full object-contain drop-shadow-2xl" />
                  </div>
                  <div className="border-t border-white/5 pt-4 text-center">
                    <h3 className="text-xs font-bold tracking-widest uppercase text-white/90">{weapon.name}</h3>
                    <p className={`text-[9px] font-mono mt-1 truncate ${activeTeam === 3 ? 'text-avalon-cyan' : 'text-red-400'}`}>{displaySkinName}</p>
                  </div>
                </div>
              );
            })}
          </div>
        {isQuickEquipping && (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center pointer-events-none animate-fade-in">
      <div className="relative flex items-center justify-center mb-6">
        <div className={`w-16 h-16 border-4 border-white/5 rounded-full animate-spin ${activeTeam === 3 ? 'border-t-avalon-blue shadow-[0_0_30px_rgba(91,200,232,0.4)]' : 'border-t-red-500 shadow-[0_0_30px_rgba(239,68,68,0.4)]'}`}></div>
        <div className={`w-8 h-8 border-4 rounded-full animate-spin absolute ${activeTeam === 3 ? 'border-avalon-blue/10 border-b-avalon-blue' : 'border-red-500/10 border-b-red-500'}`} style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
      </div>
      <div className="flex flex-col items-center text-center px-6 py-4 bg-avalon-black/40 backdrop-blur-sm rounded-xl border border-white/5">
        <h3 className={`text-[12px] sm:text-[14px] font-mono tracking-[0.3em] font-extrabold uppercase animate-pulse ${activeTeam === 3 ? 'text-avalon-blue drop-shadow-[0_0_10px_rgba(91,200,232,0.5)]' : 'text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]'}`}>Sincronizando Arsenal</h3>
        <p className="text-white/40 text-[9px] font-mono tracking-[0.2em] mt-2 uppercase">Enviando dados para o servidor...</p>
      </div>
    </div>
  )}
</div>

       {selectedWeapon && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-fade-in">
            <div className={`card-glass w-full max-w-6xl p-8 rounded-xl max-h-[90vh] overflow-hidden relative flex flex-col ${activeTeam === 3 ? 'glow-border' : 'border-2 border-red-500/20 shadow-[0_0_40px_rgba(239,68,68,0.05)]'}`}>
              
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className={`text-3xl uppercase tracking-tighter leading-none ${activeTeam === 3 ? 'text-gradient-ice glow-text' : 'text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]'}`}>{selectedWeapon.name} <span className="text-[12px] font-mono text-white/40 ml-2 tracking-widest opacity-60">[{activeTeam === 3 ? 'CT' : 'TR'}]</span></h2>
                  
                  <div className="flex gap-4 mt-4">
  <button 
    onClick={() => setActiveTab('skins')} 
    className={`text-[12px] font-mono tracking-[0.2em] uppercase pb-1 transition-all 
      ${activeTab === 'skins' 
        ? (activeTeam === 3 ? 'text-avalon-blue border-b-2 border-avalon-blue glow-text' : 'text-red-500 border-b-2 border-red-500') 
        : 'text-white/40 hover:text-white'}`}
  >
    Pinturas
  </button>
  
  {!(selectedWeapon.id.startsWith('weapon_knife') || selectedWeapon.id === 'weapon_bayonet' || selectedWeapon.category.name === 'Gloves' || selectedWeapon.category.name === 'Music Kits' || selectedWeapon.category.name === 'Knives') && (
    <button 
      onClick={() => {
        if (isVip) {
          setActiveTab('stickers');
        } else {
          showNotification("ACESSO RESTRITO: APENAS JOGADORES VIP");
        }
      }} 
      className={`text-[12px] font-mono tracking-[0.2em] uppercase pb-1 transition-all flex items-center gap-2
        ${!isVip ? 'opacity-30 cursor-not-allowed' : ''} 
        ${activeTab === 'stickers' 
          ? (activeTeam === 3 ? 'text-avalon-blue border-b-2 border-avalon-blue glow-text' : 'text-red-500 border-b-2 border-red-500') 
          : 'text-white/40 hover:text-white'}`}
    >
      {!isVip && <span>🔒</span>} Adesivos
    </button>
  )}
</div>
                </div>
                <button onClick={closeCustomizer} className="btn-secondary py-2 px-6 text-[14px]">FECHAR</button>
              </div>

              <div className="flex flex-col lg:flex-row gap-8 overflow-hidden">
                {/* ABA DE SKINS */}
                {activeTab === 'skins' && (
                  <>
                    <div className="flex-1 flex flex-col min-h-0">
                      <div className="mb-4 relative">
                        <input type="text" placeholder="FILTRAR POR NOME (EX: ASIIMOV)..." value={skinSearchTerm} onChange={(e) => setSkinSearchTerm(e.target.value)} className={`w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-[10px] font-mono focus:outline-none transition-all uppercase tracking-widest ${activeTeam === 3 ? 'text-avalon-blue focus:border-avalon-blue/50' : 'text-red-400 focus:border-red-500/50'}`} />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto pr-2 custom-scrollbar pb-4">
                        <div onClick={() => handleEquip(selectedWeapon.id.split('weapon_')[1], "0", 0.0, -1, false)} className="bg-white/5 p-4 rounded border border-white/5 hover:border-white/20 cursor-pointer transition-all flex flex-col items-center group">
                          <img src={selectedWeapon.image} className="h-12 opacity-20 mb-2 group-hover:opacity-40 transition-opacity" />
                          <span className="text-[8px] font-mono opacity-40">REMOVER PINTURA</span>
                        </div>

                        {filteredSkinsForModal.map(skin => (
                          <div key={skin.id} onClick={() => handleSelectSkin(skin)} className={`bg-white/5 p-3 rounded border-none outline-none transition-all cursor-pointer flex flex-col items-center relative group ${selectedSkin?.id === skin.id ? (activeTeam === 3 ? 'border-avalon-blue bg-avalon-blue/10 shadow-[0_0_20px_rgba(91,200,232,0.1)]' : 'border-red-500 bg-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.1)]') : 'border-white/5 hover:border-white/20'}`}>
                            <div className="absolute bottom-0 right-0 w-full h-0.5 border-none outline-none" style={{ backgroundColor: skin.rarity.color }} />
                            <img src={skin.image} className="h-16 mb-2 drop-shadow-lg group-hover:scale-110 transition-transform" />
                           <p className="text-[10px] font-bold truncate w-full text-center opacity-80 uppercase tracking-tighter">
  {selectedWeapon.category.name === 'Music Kits' 
    ? skin.name.replace('Trilha Sonora | ', '') 
    : (skin.name.split('|')[1]?.trim() || skin.name)
  }
</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="w-full lg:w-80 flex flex-col justify-center border-l border-white/5 pl-8 shrink-0">
                      {selectedSkin ? (
                        <div className="animate-slide-in">
                          <div className="text-center mb-8 relative">
                            <img src={selectedSkin.image} className={`h-40 mx-auto ${activeTeam === 3 ? 'drop-shadow-[0_0_40px_rgba(91,200,232,0.4)]' : 'drop-shadow-[0_0_40px_rgba(239,68,68,0.4)]'}`} />
                            <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-24 h-0.5 bg-gradient-to-r from-transparent to-transparent ${activeTeam === 3 ? 'via-avalon-blue' : 'via-red-500'}`} />
                          </div>

                         <div className="space-y-6 flex-1">
                            {/* 🚨 Esconde Sliders se for Trilha Sonora */}
                            {selectedWeapon.category.name !== 'Music Kits' && (
                              <>
                                <div>
                                  <div className="flex justify-between text-[9px] mb-2 font-mono tracking-widest uppercase"><span className="opacity-40">Wear Float</span><span style={{ color: getWearName(tempFloat).color }}>{getWearName(tempFloat).text}</span></div>
                                  <input type="range" min={selectedSkin.min_float} max={selectedSkin.max_float} step="0.0001" value={tempFloat} onChange={(e) => setTempFloat(parseFloat(e.target.value))} className={`w-full cursor-pointer h-1 bg-white/10 rounded-lg appearance-none ${activeTeam === 3 ? 'accent-avalon-blue' : 'accent-red-500'}`} />
                                  <div className={`text-center text-[10px] mt-2 font-mono tracking-widest ${activeTeam === 3 ? 'text-avalon-blue/50' : 'text-red-500/50'}`}>{tempFloat.toFixed(5)}</div>
                                </div>
                                <div>
                                  <div className="flex justify-between text-[9px] mb-2 font-mono tracking-widest uppercase"><span className="opacity-40">Paint Seed</span><span className="text-white/80">{tempSeed}</span></div>
                                  <input type="range" min="0" max="1000" step="1" value={tempSeed} onChange={(e) => setTempSeed(parseInt(e.target.value))} className={`w-full cursor-pointer h-1 bg-white/10 rounded-lg appearance-none ${activeTeam === 3 ? 'accent-avalon-blue' : 'accent-red-500'}`} />
                                </div>

                                {selectedSkin.stattrak && (
                                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5">
                                    <span className="text-[9px] font-mono opacity-40 uppercase tracking-widest">StatTrak™ Module</span>
                                    <button onClick={() => setTempStatTrak(!tempStatTrak)} className={`w-8 h-4 rounded-full relative transition-all ${tempStatTrak ? 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.4)]' : 'bg-white/10'}`}>
                                      <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${tempStatTrak ? 'left-4.5' : 'left-0.5'}`} />
                                    </button>
                                  </div>
                                )}

                                <div className="p-3 bg-white/5 rounded-lg border border-white/5 flex flex-col gap-2">
                                  <span className="text-[9px] font-mono opacity-40 uppercase tracking-widest">Etiqueta de Nome (NameTag)</span>
                                  <input 
                                    type="text" 
                                    maxLength={20}
                                    placeholder="Digite o nome da sua skin" 
                                    value={tempNameTag}
                                    onChange={(e) => setTempNameTag(e.target.value)}
                                    className={`w-full bg-black/40 border border-white/10 rounded px-3 py-1.5 text-[11px] font-mono focus:outline-none transition-all uppercase tracking-wider 
                                      ${activeTeam === 3 ? 'text-avalon-blue focus:border-avalon-blue/40' : 'text-red-400 focus:border-red-500/40'}`}
                                  />
                                </div>
                              </>
                            )}

                            <button 
                              disabled={isEquipping} 
                              onClick={() => { 
                                const safeId = selectedWeapon.id.includes('weapon_') ? selectedWeapon.id.split('weapon_')[1] : selectedWeapon.id; 
                                handleEquip(safeId, selectedSkin.paint_index, tempFloat, tempSeed, tempStatTrak, tempNameTag); 
                              }} 
                              className={`w-full group mt-auto font-bold py-3 uppercase text-[12px] tracking-widest rounded-lg transition-all ${activeTeam === 3 ? 'bg-avalon-cyan/80 hover:bg-avalon-cyan text-white shadow-[0_0_15px_rgba(91,200,232,0.3)]' : 'bg-tr-500 hover:bg-tr-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.3)]'}`}
                            >
                              <span className="group-hover:tracking-[0.2em] transition-all">{isEquipping ? 'SINCRONIZANDO...' : 'EQUIPAR AGORA'}</span>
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
                  </>
                )}

                {/* ABA DE STICKERS */}
                {activeTab === 'stickers' && !(selectedWeapon.id.startsWith('weapon_knife') || selectedWeapon.id === 'weapon_bayonet' || selectedWeapon.category.name === 'Gloves') && (
                  <>
                    <div className="flex-1 flex flex-col min-h-0">
                      <div className="mb-4 relative shrink-0">
                        <input type="text" placeholder="FILTRAR ADESIVO (EX: TITAN)..." value={stickerSearchTerm} onChange={(e) => { setStickerSearchTerm(e.target.value); setVisibleStickersCount(50); }} className={`w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-[10px] font-mono focus:outline-none transition-all uppercase tracking-widest ${activeTeam === 3 ? 'text-avalon-blue focus:border-avalon-blue/50' : 'text-red-400 focus:border-red-500/50'}`} />
                      </div>
                      <div className="overflow-y-auto pr-2 custom-scrollbar pb-4 flex-1">
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                          <div onClick={() => { const newSt = [...tempStickers]; newSt[activeStickerSlot] = null; setTempStickers(newSt); }} className="bg-red-500/5 rounded border border-red-500/20 hover:bg-red-500/10 hover:border-red-500/50 cursor-pointer flex flex-col items-center justify-center transition-all h-20 sm:h-24 p-2">
                            <span className="text-[10px] text-red-500/70 font-bold tracking-widest text-center leading-tight">RASPAR<br/>SLOT</span>
                          </div>
                          {visibleStickers.map(sticker => (
                            <div key={sticker.id} onClick={() => { const newSt = [...tempStickers]; newSt[activeStickerSlot] = sticker; setTempStickers(newSt); }} className={`bg-white/5 p-2 rounded cursor-pointer border border-white/5 transition-all flex flex-col items-center justify-center group relative overflow-hidden h-20 sm:h-24 ${activeTeam === 3 ? 'hover:border-avalon-blue/50 hover:bg-avalon-blue/5' : 'hover:border-red-500/50 hover:bg-red-500/5'}`}>
                              <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: sticker.rarity?.color || '#fff' }} />
                              <img src={sticker.image} className="max-w-full max-h-[85%] object-contain drop-shadow-md group-hover:scale-110 transition-transform duration-300 mt-1" />
                            </div>
                          ))}
                        </div>
                        {hasMoreStickers && (
                          <div className="flex justify-center pt-6 pb-2 w-full">
                            <button onClick={() => setVisibleStickersCount(prev => prev + 50)} className={`px-6 py-2.5 border border-white/10 bg-white/5 rounded-lg text-[10px] font-mono uppercase tracking-widest transition-all shadow-lg hover:scale-105 ${activeTeam === 3 ? 'hover:bg-avalon-blue/10 hover:border-avalon-blue/50 hover:text-avalon-blue' : 'hover:bg-red-500/10 hover:border-red-500/50 hover:text-red-500'}`}>Carregar Mais Adesivos (+50)</button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="w-full lg:w-80 flex flex-col justify-start border-l border-white/5 pl-8 shrink-0 overflow-y-auto custom-scrollbar">
                      <h3 className="text-[10px] font-mono tracking-widest uppercase text-white/50 mb-4 text-center">Posições (5 Slots CS2)</h3>
                      <div className="grid grid-cols-5 gap-2 mb-6">
                        {[0, 1, 2, 3, 4].map(slot => (
                          <div key={slot} onClick={() => setActiveStickerSlot(slot)} className={`relative h-14 bg-black/40 rounded-lg border-2 cursor-pointer transition-all flex items-center justify-center ${activeStickerSlot === slot ? (activeTeam === 3 ? 'border-avalon-blue shadow-[0_0_15px_rgba(91,200,232,0.3)]' : 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]') : 'border-white/5 hover:border-white/20'}`}>
                            <span className="absolute top-1 left-1 text-[8px] text-white/20 font-mono">#{slot + 1}</span>
                            {tempStickers[slot] ? ( <img src={tempStickers[slot]!.image} className="h-8 drop-shadow-md" style={{ opacity: 1 - tempStickerWears[slot] }} /> ) : ( <span className="text-white/10 text-xl font-light">+</span> )}
                          </div>
                        ))}
                      </div>

                      <div className={`mb-6 bg-white/5 p-4 rounded-lg border border-white/5 transition-opacity ${tempStickers[activeStickerSlot] ? 'opacity-100' : 'opacity-20 pointer-events-none'}`}>
                        <div className="flex justify-between text-[9px] mb-2 font-mono tracking-widest uppercase"><span className="opacity-40">Nível de Raspagem</span><span className={activeTeam === 3 ? 'text-avalon-blue' : 'text-red-500'}>{(tempStickerWears[activeStickerSlot] * 100).toFixed(0)}%</span></div>
                        <input type="range" min="0" max="1" step="0.01" value={tempStickerWears[activeStickerSlot]} onChange={(e) => { const newW = [...tempStickerWears]; newW[activeStickerSlot] = parseFloat(e.target.value); setTempStickerWears(newW); }} className={`w-full cursor-pointer h-1 bg-white/10 rounded-lg appearance-none ${activeTeam === 3 ? 'accent-avalon-blue' : 'accent-red-500'}`} />
                        <p className="text-[8px] text-center text-white/30 mt-3 uppercase">Passe a faca para raspar</p>
                      </div>

                      <button disabled={isEquipping} onClick={handleEquipStickers} className={`w-full group mt-auto font-bold py-3 uppercase text-[12px] tracking-widest rounded-lg transition-all ${activeTeam === 3 ? 'bg-avalon-cyan/80 hover:bg-avalon-cyan text-white' : 'bg-red-500 hover:bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.3)]'}`}>
                        <span className="group-hover:tracking-[0.2em] transition-all">{isEquipping ? 'COLANDO...' : 'APLICAR ADESIVOS'}</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
{toast.show && (
  <div className="fixed top-0 m-2 right-0 -translate-x-1/2 z-[100] animate-slide-in">
    <div className={`bg-avalon-dark/90 backdrop-blur-md border px-6 py-3 rounded-lg flex items-center gap-4 ${activeTeam === 3 ? 'border-avalon-cyan/50 shadow-[0_0_20px_rgba(91,200,232,0.2)]' : 'border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.2)]'}`}>
      <div className={`w-2 h-2 rounded-full animate-pulse-glow ${activeTeam === 3 ? 'bg-avalon-cyan' : 'bg-red-500'}`} />
      <span className="text-avalon-ice font-mono text-[11px] tracking-[0.1em] uppercase">{toast.message}</span>
    </div>
  </div>
)}
    </div>
  );
};

export default Inventory;