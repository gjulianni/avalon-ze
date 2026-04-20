import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, Variants, AnimatePresence } from 'framer-motion';
import { 
  Crown, ArrowRight, Loader2, 
  CheckCircle2, Mail, 
  Copy, Check, X, ShieldCheck, LogIn, Clock, RefreshCw,
  Tag, Zap, ShoppingCart
} from 'lucide-react';
import Nav from '../../components/nav/Nav';
import { getAuthHeaders, useAuth } from '../../contexts/AuthContext';

interface CentralCartPackage {
  id: number;
  name: string;
  description: string;
  pricing: {
    price: number;
  };
}

interface PaymentData {
  pixCode: string;
  qrCode: string;
  checkoutUrl?: string;
  orderId: string;
  price: string;
  expiresAt: number;
};

interface DiscountData {
  type: string;
  value: number;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { 
    opacity: 1, 
    y: 0,
    transition: { type: "spring", stiffness: 100, damping: 15 }
  }
};

const formatDescription = (htmlStr: string) => {
  const cleanStr = htmlStr.replace(/<\/?p>/g, '');
  const items = cleanStr.split(/<br\s*\/?>/i);
  return items.filter(item => item.trim() !== '');
};

const formatTime = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function Store() {
  const [packages, setPackages] = useState<CentralCartPackage[]>([]);
  const [selectedPkgId, setSelectedPkgId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<number | null>(null);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [coupon, setCoupon] = useState('');
  const [gateway, setGateway] = useState('PIX');
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [orderStatus, setOrderStatus] = useState<'PENDING' | 'APPROVED'>('PENDING');
  const [timeLeft, setTimeLeft] = useState(30 * 60);
  const [copied, setCopied] = useState(false);
  
const [discountData, setDiscountData] = useState<DiscountData | null>(null);
const [couponLoading, setCouponLoading] = useState(false);
const [couponMessage, setCouponMessage] = useState({ type: '', text: '' });

  const checkoutRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { user, loginUrl } = useAuth();

  const isValidEmail = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

  const paymentMethods = [
    { 
      id: 'PIX', 
      name: 'Pix Instantâneo', 
      fee: 0.01, 
      badge: 'Mais rápido',
      logo: 'https://baixarfavicon.com.br/wp-content/themes/baixarfavicon/ferramentas/logos-pix-png/logos/logo-pix-520x520.png' 
    },
    { 
      id: 'STRIPE', 
      name: 'Cartão de Crédito', 
      fee: 0.06,
      logo: 'https://freelogopng.com/images/all_img/1685814539stripe-icon-png.png' 
    },
    { 
      id: 'PAYPAL', 
      name: 'PayPal / Internacional', 
      fee: 0.06,
      logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b7/PayPal_Logo_Icon_2014.svg' 
    },
  ];

const totals = useMemo(() => {
  const pkg = packages.find(p => p.id === selectedPkgId);
  if (!pkg) return { subtotal: 0, fee: 0, discount: 0, total: 0 };

  const subtotal = pkg.pricing.price * (quantities[pkg.id] || 1);
  const method = paymentMethods.find(m => m.id === gateway);

  let discount = 0;
  if (discountData) {
    if (discountData.type === 'PERCENTAGE') {
      discount = subtotal * (discountData.value / 100);
    } else {
      discount = discountData.value;
    }
    if (discount > subtotal) discount = subtotal; 
  }

  const discountedSubtotal = subtotal - discount;

  const fee = discountedSubtotal * (method?.fee || 0);

  return {
    subtotal,
    fee,
    discount,
    total: discountedSubtotal + fee
  };
}, [selectedPkgId, packages, quantities, gateway, discountData]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/store/packages`)
      .then(res => res.json())
      .then(json => {
        const pkgs = json.data || [];
        setPackages(pkgs);
        setQuantities(pkgs.reduce((acc: any, p: any) => ({ ...acc, [p.id]: 1 }), {}));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Scroll suave
  useEffect(() => {
    if (selectedPkgId && user && checkoutRef.current) {
      checkoutRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [selectedPkgId, user]);

  useEffect(() => {
    if (!user) return;

    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/store/pending-order`, { credentials: 'include', headers: getAuthHeaders(), })
      .then(r => r.json())
      .then(({ order }) => {
        if (!order) return;

        const expiresAt = new Date(order.createdAt).getTime() + 30 * 60 * 1000;
        if (Date.now() >= expiresAt) return;

        setPaymentData({
          pixCode: order.pixCode,
          qrCode: order.qrCode,
          checkoutUrl: order.checkoutUrl,
          orderId: order.id,
          price: order.price,
          expiresAt,
        });
        setOrderStatus('PENDING');
      })
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!paymentData || orderStatus === 'APPROVED') return;
    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/store/order/${paymentData.orderId}/status`, { credentials: 'include', headers: getAuthHeaders(), });
        const data = await res.json();
        if (data.status === 'APPROVED') {
          setOrderStatus('APPROVED');
          clearInterval(pollRef.current!);
        }
        else if (['CANCELED', 'ABANDONED', 'REJECTED', 'CHARGEDBACK', 'REFUNDED'].includes(data.status)) {
          clearInterval(pollRef.current!);
          handleCloseModal(); 
         
        }
      } catch {}
    }, 5000);
    return () => clearInterval(pollRef.current!);
  }, [paymentData, orderStatus]);

  useEffect(() => {
    if (!paymentData || orderStatus === 'APPROVED') return;
    const remaining = Math.max(0, Math.floor((paymentData.expiresAt - Date.now()) / 1000));
    setTimeLeft(remaining);
    tickRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { 
          clearInterval(tickRef.current!); 
          handleCloseModal();
          return 0; 
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(tickRef.current!);
  }, [paymentData, orderStatus]);

  const handleApplyCoupon = async () => {
  if (!coupon.trim()) {
    setCouponMessage({ type: 'error', text: 'Digite um código.' });
    return;
  }

  setCouponLoading(true);
  setCouponMessage({ type: '', text: '' });

  try {
    const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/store/coupon/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: coupon })
    });
    
    const data = await res.json();

    if (!res.ok) {
      setDiscountData(null);
      setCouponMessage({ type: 'error', text: data.error || 'Cupom inválido.' });
    } else {
      setDiscountData({ type: data.type, value: data.value });
      setCouponMessage({ type: 'success', text: `Desconto aplicado!` });
    }
  } catch (error) {
    setCouponMessage({ type: 'error', text: 'Erro ao conectar.' });
  } finally {
    setCouponLoading(false);
  }
};

  const handleCheckout = async () => {
    if (!selectedPkgId) return;
    if (!user) { window.location.href = loginUrl; return; }
    if (!isValidEmail(email)) {
      setEmailError('Insira um e-mail válido antes de continuar.');
      return;
    }

    setCheckoutLoading(selectedPkgId);
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/store/checkout`, {
        method: 'POST',
          headers: {
    'Content-Type': 'application/json',
    ...getAuthHeaders(),
  },
        credentials: 'include',
        body: JSON.stringify({ packageId: selectedPkgId, gateway, quantity: quantities[selectedPkgId] || 1, email, coupon })
      });
      const data = await res.json();

      if (data.checkoutUrl && (!data.qrCode || data.qrCode === 'null')) {
        window.location.href = data.checkoutUrl;
        return; 
      }
      
      setPaymentData({ 
        pixCode: data.pixCode, 
        qrCode: data.qrCode, 
        checkoutUrl: data.checkoutUrl, 
        orderId: data.orderId, 
        price: data.price, 
        expiresAt: data.expiresAt 
      });
      setOrderStatus('PENDING');
      
    } catch {
    } finally {
      setCheckoutLoading(null);
    }
  };

  const handleCloseModal = () => {
    setPaymentData(null);
    setOrderStatus('PENDING');
    setTimeLeft(30 * 60);
    clearInterval(pollRef.current!);
    clearInterval(tickRef.current!);
  };

  const isPix = paymentData?.qrCode && paymentData.qrCode !== 'null' && paymentData.qrCode !== '';

  return (
    <>
      <Nav />
      <main className="min-h-screen bg-black pt-32 pb-24 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[600px] bg-avalon-cyan/5 blur-[150px] pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <header className="text-center mb-12">
            <h1 className="text-3xl md:text-7xl font-display font-black text-white uppercase tracking-tight">
              Avalon <span className="text-avalon-cyan">Store</span>
            </h1>
            <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-[0.4em] mt-2">Escolha seu plano</p>
          </header>

          {/* Vitrine de Produtos */}
          <section className="mt-12 mb-24">
            {loading ? (
              <div className="py-20 flex flex-col items-center text-avalon-cyan">
                <Loader2 className="w-10 h-10 animate-spin mb-4" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Carregando Vitrine</span>
              </div>
            ) : (
              <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {packages.map((pkg) => (
                  <motion.div 
                    key={pkg.id} 
                    variants={cardVariants} 
                    onClick={() => {
                      if (!user) return;
                      setSelectedPkgId(pkg.id);
                    }}
                    className={`group relative bg-zinc-900/20 border p-8 rounded-[2.5rem] flex flex-col transition-all duration-500 
                      ${selectedPkgId === pkg.id ? 'border-avalon-cyan ring-1 ring-avalon-cyan/20 bg-avalon-cyan/5' : 'border-zinc-800/50 hover:border-zinc-700'}`}
                  >
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-4">
                        <h3 className={`text-xl font-bold transition-colors ${selectedPkgId === pkg.id ? 'text-avalon-cyan' : 'text-white'}`}>{pkg.name}</h3>
                        {selectedPkgId === pkg.id && <CheckCircle2 className="w-6 h-6 text-avalon-cyan" />}
                      </div>
                      <div className="flex items-baseline gap-2 mb-6">
                        <span className="text-4xl font-black text-white">R$ {pkg.pricing.price.toFixed(2)}</span>
                        <span className="text-[10px] font-bold text-zinc-600 uppercase">/ mês</span>
                      </div>
                      <div className="space-y-3 mb-8">
                        {formatDescription(pkg.description).map((item, idx) => (
                          <div key={idx} className="flex gap-3 text-zinc-500 text-xs">
                            <CheckCircle2 className="w-4 h-4 text-avalon-cyan shrink-0" />
                            <span className="group-hover:text-zinc-300 transition-colors">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!user) window.location.href = loginUrl;
                        else setSelectedPkgId(pkg.id);
                      }}
                      className={`w-full py-4 border rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${
                        !user 
                          ? 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700' 
                          : selectedPkgId === pkg.id 
                            ? 'bg-avalon-cyan text-black border-transparent shadow-[0_0_20px_rgba(91,200,232,0.3)]' 
                            : 'bg-white/5 border-zinc-800 text-white hover:bg-avalon-cyan hover:text-black hover:border-transparent'
                      }`}
                    >
                      {!user ? (
                        <><LogIn className="w-3 h-3" /> Fazer Login</>
                      ) : selectedPkgId === pkg.id ? (
                        'Plano Selecionado'
                      ) : (
                        'Selecionar Plano'
                      )}
                    </button>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </section>

          {/* Checkout Form */}
          <AnimatePresence>
            {selectedPkgId && user && (
              <motion.div 
                ref={checkoutRef}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="space-y-12"
              >
                <div className="flex items-center gap-4 mb-10">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent to-zinc-800" />
                  <div className="flex items-center gap-2 px-6 py-2 bg-zinc-900 border border-zinc-800 rounded-full">
                    <ShoppingCart className="w-4 h-4 text-avalon-cyan" />
                    <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Finalizar Pedido</span>
                  </div>
                  <div className="h-px flex-1 bg-gradient-to-l from-transparent to-zinc-800" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-8 space-y-8">
                    <section className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800 p-8 rounded-[2rem] ring-1 ring-inset ring-white/5">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-1.5 h-6 bg-avalon-cyan rounded-full" />
                        <h2 className="text-sm font-black text-white uppercase tracking-widest">Formas de pagamento</h2>
                      </div>
                      <div className="grid grid-cols-1 gap-3">
                        {paymentMethods.map((m) => (
                          <button
                            key={m.id}
                            onClick={() => setGateway(m.id)}
                            className={`group flex items-center gap-4 p-5 rounded-2xl border transition-all duration-300 relative overflow-hidden ${gateway === m.id ? 'bg-avalon-cyan/10 border-avalon-cyan/50 ring-1 ring-avalon-cyan/20' : 'bg-black/40 border-zinc-800 hover:border-zinc-700'
                              }`}
                          >
                            <div className={`p-3 rounded-xl transition-colors ${gateway === m.id ? 'bg-avalon-cyan/20' : 'bg-zinc-900'}`}>
                              <img src={m.logo} alt={m.name} className="w-6 h-6 object-contain" />
                            </div>
                            <div className="text-left">
                              <span className={`block text-xs font-black uppercase tracking-wider ${gateway === m.id ? 'text-white' : 'text-zinc-400'}`}>{m.name}</span>
                              <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-tighter">Aprovação imediata</span>
                            </div>
                            <div className="ml-auto flex items-center gap-2">
                              {m.badge && (
                                <span className="hidden md:flex items-center gap-1 text-[9px] font-black uppercase tracking-tighter bg-green-500/10 text-green-400 px-2 py-1 rounded-lg border border-green-500/20">
                                  <Zap className="w-2.5 h-2.5 fill-current" /> {m.badge}
                                </span>
                              )}
                              <span className={`text-[10px] font-black px-2.5 py-1.5 rounded-xl border ${m.fee < 0 ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                                {m.fee < 0 ? `${m.fee * 100}%` : `+${Number(m.fee * 100).toFixed(0)}%`}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </section>

                    <section className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800 p-8 rounded-[2rem] ring-1 ring-inset ring-white/5">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-1.5 h-6 bg-avalon-cyan rounded-full" />
                        <h2 className="text-sm font-black text-white uppercase tracking-widest">Informações de contato</h2>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">E-mail</label>
                          <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                            <input
                              type="email"
                              value={email}
                              onChange={(e) => {
                                const val = e.target.value;
                                setEmail(val);
                                if (emailError && isValidEmail(val)) {
                                  setEmailError('');
                                }
                              }}
                              onBlur={() => {
                                if (email && !isValidEmail(email)) {
                                  setEmailError('Insira um e-mail válido (ex: seuemail@gmail.com)');
                                }
                              }}
                              placeholder="seu@email.com"
                              className={`w-full bg-black border ${emailError ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-800 focus:border-avalon-cyan/50'} text-white pl-11 pr-4 py-4 rounded-2xl outline-none text-sm transition-all`}
                            />
                          </div>
                          {emailError && (
                            <p className="text-[10px] font-bold text-red-400 ml-2 animate-pulse">{emailError}</p>
                          )}
                        </div>
                      </div>
                    </section>
                  </div>

                  <aside className="lg:col-span-4 sticky top-32 space-y-6">
                    <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-8 rounded-[2.5rem] ring-1 ring-inset ring-white/5 relative overflow-hidden">
                      <div className="flex items-center justify-between mb-8">
                        <h3 className="text-lg font-black text-white uppercase tracking-tight">Resumo</h3>
                      </div>
                      <div className="space-y-4 mb-8">
                        {packages.filter(p => p.id === selectedPkgId).map(pkg => (
                          <div key={pkg.id} className="flex justify-between items-center bg-black/40 p-4 rounded-2xl border border-zinc-800/50">
                            <div className="flex gap-3">
                              <div className="w-10 h-10 rounded-xl bg-avalon-cyan/10 flex items-center justify-center border border-avalon-cyan/20">
                                <Crown className="w-5 h-5 text-avalon-cyan" />
                              </div>
                              <div>
  <p className="text-xs font-bold text-white uppercase">{pkg.name}</p>
  <div className="flex items-center gap-3 mt-1.5">
    <button 
      onClick={() => setQuantities(prev => ({ ...prev, [pkg.id]: Math.max(1, (prev[pkg.id] || 1) - 1) }))}
      className="w-5 h-5 rounded-md bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
    >
      -
    </button>
    <span className="text-[10px] text-avalon-cyan font-black uppercase tracking-widest w-12 text-center">
      {quantities[pkg.id] || 1} {quantities[pkg.id] > 1 ? 'Meses' : 'Mês'}
    </span>
    <button 
      onClick={() => setQuantities(prev => ({ ...prev, [pkg.id]: Math.min(12, (prev[pkg.id] || 1) + 1) }))}
      className="w-5 h-5 rounded-md bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
    >
      +
    </button>
  </div>
</div>
                            </div>
                            <span className="text-xs font-black text-white">R$ {totals.subtotal.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                     <div className="relative mb-8">
  <div className="relative">
    <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
    <input
      type="text" 
      value={coupon}
      onChange={(e) => {
        setCoupon(e.target.value.toUpperCase());
        if (discountData) setDiscountData(null);
        setCouponMessage({ type: '', text: '' });
      }}
      disabled={couponLoading || discountData !== null}
      placeholder="Possui um cupom?"
      className={`w-full bg-black/60 border ${couponMessage.type === 'error' ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-800 focus:border-avalon-cyan/30'} text-white pl-11 pr-24 py-4 rounded-2xl outline-none text-[13px] transition-all`}
    />
    
    {discountData ? (
      <button 
        onClick={() => {
          setDiscountData(null);
          setCoupon('');
          setCouponMessage({ type: '', text: '' });
        }} 
        className="absolute right-2 top-2 bottom-2 px-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all"
      >
        Remover
      </button>
    ) : (
      <button 
        onClick={handleApplyCoupon}
        disabled={couponLoading || !coupon}
        className="absolute right-2 top-2 bottom-2 px-4 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center min-w-[70px]"
      >
        {couponLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Aplicar'}
      </button>
    )}
  </div>
  
  {couponMessage.text && (
    <p className={`text-[10px] mt-2 ml-2 font-bold ${couponMessage.type === 'error' ? 'text-red-400' : 'text-green-400'}`}>
      {couponMessage.text}
    </p>
  )}
</div>

<div className="space-y-3 pt-6 border-t border-zinc-800/60">
  <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest text-zinc-500">
    <span>Subtotal</span>
    <span className="text-zinc-300">R$ {totals.subtotal.toFixed(2)}</span>
  </div>
  <div className={`flex justify-between text-[11px] font-bold uppercase tracking-widest ${totals.fee < 0 ? 'text-green-400' : 'text-red-400'}`}>
    <span>Taxas/Descontos</span>
    <span>{totals.fee < 0 ? `- R$ ${Math.abs(totals.fee).toFixed(2)}` : `+ R$ ${totals.fee.toFixed(2)}`}</span>
  </div>
  {discountData && (
    <div className="flex justify-between text-[11px] font-bold text-green-400 uppercase tracking-widest">
      <span>Desconto Cupom</span>
      <span>- R$ {totals.discount.toFixed(2)}</span>
    </div>
  )}
  <div className="flex justify-between items-center pt-4">
    <span className="text-md font-black text-zinc-400 uppercase tracking-[0.2em]">Total</span>
    <span className="text-3xl font-black text-avalon-cyan shadow-avalon-cyan/20 drop-shadow-2xl">R$ {totals.total.toFixed(2)}</span>
  </div>
</div>
                      <button
                        onClick={handleCheckout}
                        disabled={checkoutLoading !== null || !isValidEmail(email)}
                        className="w-full mt-8 py-5 bg-avalon-cyan hover:bg-avalon-cyan/90 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none disabled:cursor-not-allowed text-black font-black uppercase tracking-[0.2em] text-[10px] rounded-2xl shadow-[0_10px_30px_rgba(91,200,232,0.2)] transition-all flex items-center justify-center gap-3"
                      >
                        {checkoutLoading !== null ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Pagar agora <ArrowRight className="w-4 h-4" /></>}
                      </button>
                    </div>
                    <div className="flex items-center justify-center gap-3 p-4 bg-zinc-900/20 rounded-2xl border border-zinc-800/50">
                      <ShieldCheck className="w-4 h-4 text-zinc-600" />
                      <p className="text-[10px] text-zinc-600 font-bold leading-tight uppercase tracking-tight">Ambiente de pagamento 100% criptografado</p>
                    </div>
                  </aside>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* HÍBRIDO MODAL */}
        <AnimatePresence>
          {paymentData && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 16 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                className="bg-zinc-950 border border-zinc-800 rounded-[2rem] max-w-sm w-full overflow-hidden"
              >
                {orderStatus === 'APPROVED' ? (
                  <div className="flex flex-col items-center gap-4 p-10 text-center">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-20 h-20 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                      <CheckCircle2 className="w-9 h-9 text-green-400" />
                    </motion.div>
                    <div>
                      <p className="text-white font-black text-xl uppercase tracking-tight mb-1">Pagamento confirmado!</p>
                      <p className="text-zinc-500 text-sm leading-relaxed">Seu VIP será ativado automaticamente em instantes.</p>
                    </div>
                    <button onClick={handleCloseModal} className="mt-2 w-full py-3 bg-green-500/10 border border-green-500/20 text-green-400 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-green-500/20 transition-all">Fechar</button>
                  </div>
                ) : (
                  <>
                    {/* Header do Modal */}
                    <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-zinc-800/60">
                      <div>
                        {/* Título Condicional */}
                        <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">
                          {isPix ? 'Pagamento via Pix' : 'Pagamento Externo'}
                        </p>
                        <p className="text-white font-black text-xl mt-0.5">{paymentData.price}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-mono font-bold ${timeLeft < 300 ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-zinc-900 border-zinc-800 text-zinc-400'}`}>
                          <Clock className="w-3 h-3" /> {formatTime(timeLeft)}
                        </div>
                        <button onClick={handleCloseModal} className="text-zinc-600 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
                      </div>
                    </div>

                    {/* Corpo do Modal Condicional */}
                    <div className="flex flex-col items-center px-6 py-6 gap-5">
                      {isPix ? (
                        <>
                          <div className="bg-white p-3.5 rounded-2xl">
                            <img src={`data:image/png;base64,${paymentData.qrCode}`} className="w-44 h-44" alt="QR Code PIX" />
                          </div>
                          <div className="w-full">
                            <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] mb-2">Código Pix Copia e Cola</p>
                            <div className="flex gap-2">
                              <input readOnly value={paymentData.pixCode} className="flex-1 bg-black border border-zinc-800 text-zinc-500 px-3 py-2.5 rounded-xl text-[10px] outline-none font-mono min-w-0" />
                              <button onClick={() => { navigator.clipboard.writeText(paymentData.pixCode); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className={`px-3.5 rounded-xl flex items-center gap-1.5 text-[10px] font-bold transition-all whitespace-nowrap ${copied ? 'bg-green-500/10 border border-green-500/20 text-green-400' : 'bg-avalon-cyan text-black hover:bg-avalon-cyan/90'}`}>
                                {copied ? <><Check className="w-3.5 h-3.5" />Copiado</> : <><Copy className="w-3.5 h-3.5" />Copiar</>}
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-zinc-600">
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            <span className="text-[10px]">Verificando pagamento automaticamente...</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-6 py-4">
                          <div className="w-20 h-20 rounded-full bg-avalon-cyan/10 flex items-center justify-center border border-avalon-cyan/20">
                            <ShoppingCart className="w-10 h-10 text-avalon-cyan" />
                          </div>
                          <div className="text-center">
                            <p className="text-white font-bold text-sm">Concluir Pagamento</p>
                            <p className="text-zinc-500 text-[10px] mt-1 px-6">Clique no botão abaixo para abrir o site do gateway seguro.</p>
                          </div>
                          {paymentData.checkoutUrl && (
                            <button onClick={() => window.location.href = paymentData.checkoutUrl!} className="w-full py-4 bg-avalon-cyan text-black font-black uppercase text-[10px] rounded-2xl shadow-lg hover:scale-105 transition-transform flex items-center justify-center gap-2">
                              Ir para o Pagamento <ArrowRight className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </>
  );
}