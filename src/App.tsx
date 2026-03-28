import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart, Plus, Minus, X, Trash2,
  MapPin, Store, Check, ChevronDown, User, FileText
} from 'lucide-react';

/* ═══════════════════ TYPES ═══════════════════ */
interface MenuItemData {
  id: string;
  category: string;
  name: string;
  shortName: string;
  ingredients: string;
  emoji: string;
  price?: number;
  priceCompleto?: number;
  priceMedio?: number;
}

interface CartItem {
  cartId: string;
  item: MenuItemData;
  quantity: number;
  size?: 'completo' | 'medio';
  sauces: string[];
  extras: string[];
  drink?: string;
  notes: string;
}

interface OrderInfo {
  name: string;
  deliveryType: 'delivery' | 'pickup';
  address: string;
  payMethod: string;
}

/* ═══════════════════ DATA ═══════════════════ */
const menuItems: MenuItemData[] = [
  { id: 'h1', category: 'hamburguesas', shortName: 'NORMAL', name: 'Hamburguesa Normal', emoji: '🍔', price: 10, ingredients: 'Carne artesanal, tomate, lechuga, ensalada, papas al hilo.' },
  { id: 'h2', category: 'hamburguesas', shortName: 'ESPECIAL', name: 'Hamburguesa Especial', emoji: '🍔', price: 12, ingredients: 'Carne artesanal, tomate, lechuga, ensalada, papas al hilo, tocineta, queso cheddar.' },
  { id: 'h3', category: 'hamburguesas', shortName: 'POLLO', name: 'Hamburguesa de Pollo', emoji: '🍗', price: 13, ingredients: 'Milanesa de pollo, tomate, lechuga, ensalada, papas al hilo.' },
  { id: 'h4', category: 'hamburguesas', shortName: 'POLLO ESPECIAL', name: 'Hamburguesa Pollo Especial', emoji: '🍗', price: 15, ingredients: 'Milanesa de pollo, tomate, lechuga, ensalada, papas al hilo, tocineta y queso cheddar.' },
  { id: 'h5', category: 'hamburguesas', shortName: 'MIXTA', name: 'Hamburguesa Mixta', emoji: '🍔', price: 17, ingredients: 'Carne artesanal, milanesa de pollo, tomate, lechuga, ensalada, papas al hilo, tocineta y queso cheddar.' },
  { id: 'h6', category: 'hamburguesas', shortName: 'DOBLE', name: 'Hamburguesa Doble', emoji: '🍔', price: 17, ingredients: 'Dos carnes artesanales, dos tocineta, dos quesos cheddar, papas al hilo, tomate, lechuga, ensalada.' },

  { id: 'pc1', category: 'perros', shortName: 'NORMAL', name: 'Perro Caliente Normal', emoji: '🌭', price: 6, ingredients: 'Salchicha, ensalada, cebolla, papas al hilo y cremas.' },
  { id: 'pc2', category: 'perros', shortName: 'ESPECIAL', name: 'Perro Caliente Especial', emoji: '🌭', price: 8, ingredients: 'Salchicha, ensalada, cebolla, papas al hilo, tocineta, queso cheddar y cremas.' },

  { id: 'p1', category: 'pepitos', shortName: 'MIXTO', name: 'Pepito Mixto', emoji: '🥖', priceCompleto: 32, priceMedio: 18, ingredients: 'Carne, pollo, ensalada, papa al hilo, tocineta, queso cheddar y cremas.' },
  { id: 'p2', category: 'pepitos', shortName: 'CARNE', name: 'Pepito de Carne', emoji: '🥖', priceCompleto: 28, priceMedio: 17, ingredients: 'Carne, ensalada, papa al hilo, tocineta, queso cheddar y cremas.' },
  { id: 'p3', category: 'pepitos', shortName: 'POLLO', name: 'Pepito de Pollo', emoji: '🥖', priceCompleto: 26, priceMedio: 16, ingredients: 'Pollo, ensalada, papa al hilo, tocineta, queso cheddar y cremas.' },

  { id: 'g1', category: 'gaseosas', shortName: 'PEPSI / 7UP', name: 'Pepsi / 7UP', emoji: '🥤', price: 2, ingredients: 'Tamaño personal' },
  { id: 'g2', category: 'gaseosas', shortName: 'KR (KOLITA-UVA)', name: 'KR (Kolita - Uva)', emoji: '🧃', price: 2, ingredients: '' },
  { id: 'g3', category: 'gaseosas', shortName: 'INKA COLA / COCA', name: 'Inka Cola o Coca Cola', emoji: '🥤', price: 3.5, ingredients: '500 ml' },
];

const sauceOptions = ['Ketchup', 'Mayonesa', 'Mostaza', 'BBQ', 'Ají', 'Tártara', 'Salsa de ajo'];
const extraOptions = ['Extra queso cheddar', 'Extra tocineta', 'Extra carne'];
const drinkOptions = [
  { id: '', name: 'Sin bebida', price: 0 },
  { id: 'g1', name: 'Pepsi / 7UP', price: 2 },
  { id: 'g2', name: 'KR (Kolita - Uva)', price: 2 },
  { id: 'g3', name: 'Inka Cola o Coca 500ml', price: 3.5 },
];

/* ═══════════════════ HELPERS ═══════════════════ */
function getPrice(item: MenuItemData, size?: 'completo' | 'medio'): number {
  if (item.priceCompleto !== undefined && item.priceMedio !== undefined) {
    return size === 'medio' ? item.priceMedio : item.priceCompleto;
  }
  return item.price ?? 0;
}

function getCartItemTotal(ci: CartItem): number {
  let total = getPrice(ci.item, ci.size) * ci.quantity;
  if (ci.drink) {
    const d = drinkOptions.find(o => o.id === ci.drink);
    if (d) total += d.price * ci.quantity;
  }
  return total;
}

let cartIdCounter = 0;
function nextCartId() {
  return `cart-${++cartIdCounter}-${Date.now()}`;
}

/* ═══════════════════ COMPONENTS ═══════════════════ */

/* ---- WhatsApp Icon ---- */
const WhatsAppIcon = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

/* ---- Section Header ---- */
const SectionHeader = ({ title, id }: { title: string; id: string }) => (
  <div id={id} className="relative mb-6 scroll-mt-20">
    <div className="bg-gradient-to-r from-red-700 to-red-600 text-white py-3 px-8 inline-block transform -skew-x-6 rounded-r-lg shadow-lg">
      <h2 className="text-2xl md:text-3xl font-black italic uppercase tracking-tight skew-x-6">{title}</h2>
    </div>
    <div className="absolute -bottom-1 left-4 w-20 h-1 bg-yellow-400 rounded-full"></div>
  </div>
);

/* ── Product Card ── */
function ProductCard({ item, onAdd }: { item: MenuItemData; onAdd: (item: MenuItemData) => void }) {
  const isPepito = item.priceCompleto !== undefined;
  const isDrink = item.category === 'gaseosas';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.3 }}
      className="group relative bg-neutral-800/80 backdrop-blur-sm rounded-xl p-4 border border-neutral-700/50 hover:border-yellow-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-400/5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">{item.emoji}</span>
            <h3 className="font-bold text-white text-sm md:text-base leading-tight">{item.shortName}</h3>
          </div>
          {item.ingredients && (
            <p className="text-[11px] text-gray-400 leading-snug mt-1 line-clamp-2">{item.ingredients}</p>
          )}
        </div>

        <div className="text-right shrink-0">
          {isPepito ? (
            <div className="space-y-0.5">
              <div className="text-yellow-400 font-black text-sm">S/{item.priceCompleto}</div>
              <div className="text-gray-400 text-xs font-semibold">Medio: S/{item.priceMedio}</div>
            </div>
          ) : (
            <div className="text-yellow-400 font-black text-lg">S/{item.price}</div>
          )}
        </div>
      </div>

      <button
        onClick={() => onAdd(item)}
        className={`mt-3 w-full py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 ${
          isDrink
            ? 'bg-blue-600 hover:bg-blue-500 text-white'
            : 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white'
        }`}
      >
        <Plus size={16} />
        AGREGAR
      </button>
    </motion.div>
  );
}

/* ── Customization Modal ── */
function CustomizeModal({
  item,
  onClose,
  onConfirm,
}: {
  item: MenuItemData;
  onClose: () => void;
  onConfirm: (cartItem: CartItem) => void;
}) {
  const isPepitoItem = item.priceCompleto !== undefined;
  const isDrink = item.category === 'gaseosas';

  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState<'completo' | 'medio'>('completo');
  const [selectedSauces, setSelectedSauces] = useState<string[]>([]);
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [selectedDrink, setSelectedDrink] = useState('');
  const [notes, setNotes] = useState('');

  const toggleSauce = (s: string) => {
    setSelectedSauces(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };
  const toggleExtra = (e: string) => {
    setSelectedExtras(prev => prev.includes(e) ? prev.filter(x => x !== e) : [...prev, e]);
  };

  const unitPrice = getPrice(item, isPepitoItem ? size : undefined);
  const drinkPrice = selectedDrink ? (drinkOptions.find(d => d.id === selectedDrink)?.price ?? 0) : 0;
  const totalPrice = (unitPrice + drinkPrice) * quantity;

  const handleConfirm = () => {
    const ci: CartItem = {
      cartId: nextCartId(),
      item,
      quantity,
      size: isPepitoItem ? size : undefined,
      sauces: selectedSauces,
      extras: selectedExtras,
      drink: selectedDrink || undefined,
      notes,
    };
    onConfirm(ci);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-end md:items-center justify-center p-0 md:p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <motion.div
        initial={{ y: 300, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 300, opacity: 0 }}
        transition={{ type: 'spring', damping: 30, stiffness: 400 }}
        onClick={e => e.stopPropagation()}
        className="relative bg-neutral-900 w-full md:max-w-lg md:rounded-2xl rounded-t-3xl max-h-[90vh] overflow-hidden flex flex-col border border-neutral-700"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-red-700 to-red-600 px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{item.emoji}</span>
            <div>
              <h3 className="text-white font-black text-lg leading-tight">{item.name}</h3>
              <p className="text-red-200 text-xs mt-0.5">{item.ingredients}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white p-1">
            <X size={24} />
          </button>
        </div>

        {/* Body – scrollable */}
        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-5 custom-scrollbar">

          {/* Pepito size */}
          {isPepitoItem && (
            <div>
              <label className="text-yellow-400 font-bold text-sm mb-2 block">📏 Tamaño</label>
              <div className="grid grid-cols-2 gap-3">
                {(['completo', 'medio'] as const).map(s => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`py-3 rounded-xl font-bold text-sm border-2 transition-all ${
                      size === s
                        ? 'border-yellow-400 bg-yellow-400/10 text-yellow-400'
                        : 'border-neutral-700 text-gray-400 hover:border-neutral-500'
                    }`}
                  >
                    {s === 'completo' ? '🥖 Completo' : '🥖 Medio'}
                    <div className="text-xs mt-1 opacity-75">
                      S/{s === 'completo' ? item.priceCompleto : item.priceMedio}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div>
            <label className="text-yellow-400 font-bold text-sm mb-2 block">🔢 Cantidad</label>
            <div className="flex items-center gap-4 bg-neutral-800 rounded-xl px-4 py-2 w-fit">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-full bg-neutral-700 text-white flex items-center justify-center hover:bg-red-600 transition-colors active:scale-90"
              >
                <Minus size={18} />
              </button>
              <span className="text-white font-black text-2xl w-8 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 rounded-full bg-neutral-700 text-white flex items-center justify-center hover:bg-green-600 transition-colors active:scale-90"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          {/* Sauces – only for food items */}
          {!isDrink && (
            <div>
              <label className="text-yellow-400 font-bold text-sm mb-2 block">🥫 Cremas / Salsas</label>
              <div className="flex flex-wrap gap-2">
                {sauceOptions.map(sauce => {
                  const sel = selectedSauces.includes(sauce);
                  return (
                    <button
                      key={sauce}
                      onClick={() => toggleSauce(sauce)}
                      className={`px-3 py-2 rounded-full text-xs font-bold border transition-all active:scale-95 ${
                        sel
                          ? 'bg-yellow-400 text-black border-yellow-400'
                          : 'bg-neutral-800 text-gray-300 border-neutral-700 hover:border-yellow-400/50'
                      }`}
                    >
                      {sel && <Check size={12} className="inline mr-1 -mt-0.5" />}
                      {sauce}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Extras – only for burgers and hot dogs */}
          {(item.category === 'hamburguesas' || item.category === 'perros') && (
            <div>
              <label className="text-yellow-400 font-bold text-sm mb-2 block">⭐ Extras</label>
              <div className="space-y-2">
                {extraOptions.map(extra => {
                  const sel = selectedExtras.includes(extra);
                  return (
                    <button
                      key={extra}
                      onClick={() => toggleExtra(extra)}
                      className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold border transition-all flex items-center gap-3 ${
                        sel
                          ? 'bg-red-600/20 text-red-400 border-red-500/50'
                          : 'bg-neutral-800 text-gray-300 border-neutral-700 hover:border-neutral-500'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${sel ? 'bg-red-600 border-red-600' : 'border-neutral-600'}`}>
                        {sel && <Check size={12} className="text-white" />}
                      </div>
                      {extra}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Add drink – only for food items */}
          {!isDrink && (
            <div>
              <label className="text-yellow-400 font-bold text-sm mb-2 block">🥤 ¿Agregar bebida?</label>
              <div className="space-y-2">
                {drinkOptions.map(d => {
                  const sel = selectedDrink === d.id;
                  return (
                    <button
                      key={d.id}
                      onClick={() => setSelectedDrink(sel ? '' : d.id)}
                      className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold border transition-all flex items-center justify-between ${
                        sel
                          ? 'bg-blue-600/20 text-blue-400 border-blue-500/50'
                          : 'bg-neutral-800 text-gray-300 border-neutral-700 hover:border-neutral-500'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${sel ? 'bg-blue-500 border-blue-500' : 'border-neutral-600'}`}>
                          {sel && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                        {d.name}
                      </div>
                      {d.price > 0 && <span className="text-xs opacity-75">+S/{d.price}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="text-yellow-400 font-bold text-sm mb-2 block">📝 Notas adicionales</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Ej: Sin cebolla, extra picante..."
              className="w-full bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-white text-sm placeholder:text-gray-500 focus:outline-none focus:border-yellow-400/50 resize-none h-20"
            />
          </div>
        </div>

        {/* Footer – Add to cart button */}
        <div className="px-5 py-4 border-t border-neutral-700 bg-neutral-900/95 backdrop-blur shrink-0">
          <button
            onClick={handleConfirm}
            className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 text-black font-black text-base py-4 rounded-xl flex items-center justify-center gap-3 hover:from-yellow-300 hover:to-yellow-400 transition-all active:scale-[0.98] shadow-lg shadow-yellow-400/20"
          >
            <ShoppingCart size={20} />
            AGREGAR AL CARRITO — S/{totalPrice.toFixed(1)}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Cart Drawer ── */
function CartDrawer({
  cart,
  onClose,
  onRemove,
  onUpdateQty,
  orderInfo,
  setOrderInfo,
  onSendWhatsApp,
}: {
  cart: CartItem[];
  onClose: () => void;
  onRemove: (cartId: string) => void;
  onUpdateQty: (cartId: string, delta: number) => void;
  orderInfo: OrderInfo;
  setOrderInfo: (info: OrderInfo) => void;
  onSendWhatsApp: () => void;
}) {
  const total = cart.reduce((acc, ci) => acc + getCartItemTotal(ci), 0);
  const canSend = cart.length > 0 && orderInfo.name.trim() !== '' && (orderInfo.deliveryType === 'pickup' || orderInfo.address.trim() !== '');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex justify-end"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div
        initial={{ x: 400 }}
        animate={{ x: 0 }}
        exit={{ x: 400 }}
        transition={{ type: 'spring', damping: 30, stiffness: 350 }}
        onClick={e => e.stopPropagation()}
        className="relative bg-neutral-900 w-full max-w-md h-full flex flex-col overflow-hidden border-l border-neutral-700"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-red-700 to-red-600 px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingCart size={22} className="text-white" />
            <h2 className="text-white font-black text-lg">TU PEDIDO</h2>
            <span className="bg-yellow-400 text-black text-xs font-black px-2 py-0.5 rounded-full ml-1">{cart.length}</span>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white"><X size={24} /></button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 px-8">
              <ShoppingCart size={64} className="mb-4 opacity-30" />
              <p className="text-lg font-bold">Tu carrito está vacío</p>
              <p className="text-sm mt-1 text-center">Agrega productos del menú para empezar tu pedido</p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {/* Cart items */}
              {cart.map(ci => {
                const price = getCartItemTotal(ci);
                const drinkName = ci.drink ? drinkOptions.find(d => d.id === ci.drink)?.name : null;
                return (
                  <motion.div
                    key={ci.cartId}
                    layout
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="bg-neutral-800 rounded-xl p-3 border border-neutral-700"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{ci.item.emoji}</span>
                          <h4 className="text-white font-bold text-sm leading-tight truncate">{ci.item.name}</h4>
                        </div>
                        {ci.size && (
                          <span className="text-xs bg-yellow-400/20 text-yellow-400 px-2 py-0.5 rounded-full font-bold mt-1 inline-block capitalize">
                            {ci.size}
                          </span>
                        )}
                        {ci.sauces.length > 0 && (
                          <p className="text-[10px] text-gray-500 mt-1">🥫 {ci.sauces.join(', ')}</p>
                        )}
                        {ci.extras.length > 0 && (
                          <p className="text-[10px] text-gray-500">⭐ {ci.extras.join(', ')}</p>
                        )}
                        {drinkName && (
                          <p className="text-[10px] text-blue-400">🥤 {drinkName}</p>
                        )}
                        {ci.notes && (
                          <p className="text-[10px] text-gray-500 italic">📝 {ci.notes}</p>
                        )}
                      </div>
                      <button onClick={() => onRemove(ci.cartId)} className="text-red-500/60 hover:text-red-500 p-1">
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-neutral-700">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onUpdateQty(ci.cartId, -1)}
                          className="w-7 h-7 rounded-full bg-neutral-700 text-white flex items-center justify-center hover:bg-red-600 text-xs"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="text-white font-bold text-sm w-5 text-center">{ci.quantity}</span>
                        <button
                          onClick={() => onUpdateQty(ci.cartId, 1)}
                          className="w-7 h-7 rounded-full bg-neutral-700 text-white flex items-center justify-center hover:bg-green-600 text-xs"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <span className="text-yellow-400 font-black text-sm">S/{price.toFixed(1)}</span>
                    </div>
                  </motion.div>
                );
              })}

              {/* Order info section */}
              <div className="mt-6 space-y-4">
                <h3 className="text-yellow-400 font-black text-sm flex items-center gap-2">
                  <FileText size={16} /> DATOS DEL PEDIDO
                </h3>

                {/* Name */}
                <div>
                  <label className="text-gray-400 text-xs font-bold mb-1 block">👤 Tu nombre</label>
                  <div className="relative">
                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="text"
                      value={orderInfo.name}
                      onChange={e => setOrderInfo({ ...orderInfo, name: e.target.value })}
                      placeholder="Escribe tu nombre"
                      className="w-full bg-neutral-800 border border-neutral-700 rounded-xl pl-10 pr-4 py-3 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-yellow-400/50"
                    />
                  </div>
                </div>

                {/* Delivery type */}
                <div>
                  <label className="text-gray-400 text-xs font-bold mb-2 block">🚚 Tipo de entrega</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setOrderInfo({ ...orderInfo, deliveryType: 'delivery' })}
                      className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all text-sm font-bold ${
                        orderInfo.deliveryType === 'delivery'
                          ? 'border-yellow-400 bg-yellow-400/10 text-yellow-400'
                          : 'border-neutral-700 text-gray-400 hover:border-neutral-500'
                      }`}
                    >
                      <MapPin size={20} />
                      Delivery
                    </button>
                    <button
                      onClick={() => setOrderInfo({ ...orderInfo, deliveryType: 'pickup' })}
                      className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all text-sm font-bold ${
                        orderInfo.deliveryType === 'pickup'
                          ? 'border-yellow-400 bg-yellow-400/10 text-yellow-400'
                          : 'border-neutral-700 text-gray-400 hover:border-neutral-500'
                      }`}
                    >
                      <Store size={20} />
                      Recojo en tienda
                    </button>
                  </div>
                </div>

                {/* Address – only for delivery */}
                {orderInfo.deliveryType === 'delivery' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <label className="text-gray-400 text-xs font-bold mb-1 block">📍 Dirección de entrega</label>
                    <div className="relative">
                      <MapPin size={16} className="absolute left-3 top-3 text-gray-500" />
                      <textarea
                        value={orderInfo.address}
                        onChange={e => setOrderInfo({ ...orderInfo, address: e.target.value })}
                        placeholder="Escribe tu dirección completa"
                        className="w-full bg-neutral-800 border border-neutral-700 rounded-xl pl-10 pr-4 py-3 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-yellow-400/50 resize-none h-20"
                      />
                    </div>
                  </motion.div>
                )}

                {/* Pay method */}
                <div>
                  <label className="text-gray-400 text-xs font-bold mb-2 block">💳 Método de pago</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Efectivo', 'Yape', 'Plin'].map(m => (
                      <button
                        key={m}
                        onClick={() => setOrderInfo({ ...orderInfo, payMethod: m })}
                        className={`py-2.5 rounded-xl text-xs font-bold border-2 transition-all ${
                          orderInfo.payMethod === m
                            ? 'border-yellow-400 bg-yellow-400/10 text-yellow-400'
                            : 'border-neutral-700 text-gray-400 hover:border-neutral-500'
                        }`}
                      >
                        {m === 'Efectivo' ? '💵' : m === 'Yape' ? '📱' : '📲'} {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="px-5 py-4 border-t border-neutral-700 bg-neutral-900/95 backdrop-blur shrink-0 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-400 font-bold">TOTAL:</span>
              <span className="text-yellow-400 font-black text-2xl">S/{total.toFixed(1)}</span>
            </div>
            <button
              disabled={!canSend}
              onClick={onSendWhatsApp}
              className={`w-full py-4 rounded-xl font-black text-base flex items-center justify-center gap-3 transition-all active:scale-[0.98] ${
                canSend
                  ? 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-600/20'
                  : 'bg-neutral-700 text-gray-500 cursor-not-allowed'
              }`}
            >
              <WhatsAppIcon size={22} />
              ENVIAR PEDIDO POR WHATSAPP
            </button>
            {!canSend && cart.length > 0 && (
              <p className="text-xs text-red-400 text-center">
                {orderInfo.name.trim() === '' ? '⚠️ Escribe tu nombre' : orderInfo.deliveryType === 'delivery' && orderInfo.address.trim() === '' ? '⚠️ Escribe tu dirección' : ''}
              </p>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

/* ── Toast / Notification ── */
function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2500);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <motion.div
      initial={{ y: 80, opacity: 0, scale: 0.9 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: 80, opacity: 0, scale: 0.9 }}
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[80] bg-green-600 text-white px-6 py-3 rounded-full shadow-2xl font-bold text-sm flex items-center gap-2 whitespace-nowrap"
    >
      <Check size={18} />
      {message}
    </motion.div>
  );
}

/* ── Navigation Bar ── */
function NavBar({ activeSection, cartCount, onOpenCart }: { activeSection: string; cartCount: number; onOpenCart: () => void }) {
  const sections = [
    { id: 'hamburguesas', label: '🍔 Burgers', emoji: '🍔' },
    { id: 'perros', label: '🌭 Perros', emoji: '🌭' },
    { id: 'pepitos', label: '🥖 Pepitos', emoji: '🥖' },
    { id: 'gaseosas', label: '🥤 Bebidas', emoji: '🥤' },
  ];

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav className="sticky top-0 z-50 bg-neutral-900/95 backdrop-blur-md border-b border-neutral-800">
      <div className="max-w-4xl mx-auto flex items-center justify-between px-2">
        <div className="flex overflow-x-auto scrollbar-none gap-1 py-2 flex-1">
          {sections.map(s => (
            <button
              key={s.id}
              onClick={() => scrollTo(s.id)}
              className={`px-3 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                activeSection === s.id
                  ? 'bg-red-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <button
          onClick={onOpenCart}
          className="relative ml-2 p-2.5 bg-yellow-400 text-black rounded-full hover:bg-yellow-300 transition-colors shrink-0 active:scale-90"
        >
          <ShoppingCart size={20} />
          {cartCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center"
            >
              {cartCount}
            </motion.span>
          )}
        </button>
      </div>
    </nav>
  );
}

/* ═══════════════════ MAIN APP ═══════════════════ */
export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customizingItem, setCustomizingItem] = useState<MenuItemData | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState('hamburguesas');
  const [orderInfo, setOrderInfo] = useState<OrderInfo>({
    name: '',
    deliveryType: 'delivery',
    address: '',
    payMethod: 'Efectivo',
  });

  // Track active section on scroll
  useEffect(() => {
    const handler = () => {
      const ids = ['hamburguesas', 'perros', 'pepitos', 'gaseosas'];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 120 && rect.bottom > 120) {
            setActiveSection(id);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const addToCart = (ci: CartItem) => {
    setCart(prev => [...prev, ci]);
    setCustomizingItem(null);
    setToast(`✅ ${ci.item.name} agregado`);
  };

  const removeFromCart = (cartId: string) => {
    setCart(prev => prev.filter(c => c.cartId !== cartId));
  };

  const updateQty = (cartId: string, delta: number) => {
    setCart(prev =>
      prev.map(c => {
        if (c.cartId === cartId) {
          const newQ = c.quantity + delta;
          return newQ < 1 ? c : { ...c, quantity: newQ };
        }
        return c;
      })
    );
  };

  const sendWhatsApp = () => {
    const total = cart.reduce((a, c) => a + getCartItemTotal(c), 0);
    let msg = `🍔 *PEDIDO IVAN BURGUER* 🍔\n\n`;
    msg += `👤 *Cliente:* ${orderInfo.name}\n`;
    msg += `📦 *Entrega:* ${orderInfo.deliveryType === 'delivery' ? '🚚 Delivery' : '🏪 Recojo en tienda'}\n`;
    if (orderInfo.deliveryType === 'delivery') {
      msg += `📍 *Dirección:* ${orderInfo.address}\n`;
    }
    msg += `💳 *Pago:* ${orderInfo.payMethod}\n`;
    msg += `\n────────────────\n`;
    msg += `📋 *DETALLE DEL PEDIDO:*\n\n`;

    cart.forEach((ci, i) => {
      const price = getCartItemTotal(ci);
      msg += `*${i + 1}. ${ci.item.emoji} ${ci.item.name}*`;
      if (ci.size) msg += ` (${ci.size})`;
      msg += `\n`;
      msg += `   Cantidad: ${ci.quantity} → S/${price.toFixed(1)}\n`;
      if (ci.sauces.length > 0) msg += `   🥫 Salsas: ${ci.sauces.join(', ')}\n`;
      if (ci.extras.length > 0) msg += `   ⭐ Extras: ${ci.extras.join(', ')}\n`;
      if (ci.drink) {
        const dName = drinkOptions.find(d => d.id === ci.drink)?.name;
        if (dName) msg += `   🥤 Bebida: ${dName}\n`;
      }
      if (ci.notes) msg += `   📝 Nota: ${ci.notes}\n`;
      msg += `\n`;
    });

    msg += `────────────────\n`;
    msg += `💰 *TOTAL: S/${total.toFixed(1)}*\n\n`;
    msg += `¡Gracias por su pedido! 🙏`;

    const encoded = encodeURIComponent(msg);
    window.open(`https://wa.me/51981158979?text=${encoded}`, '_blank');
  };

  const hamburguesas = menuItems.filter(i => i.category === 'hamburguesas');
  const perros = menuItems.filter(i => i.category === 'perros');
  const pepitos = menuItems.filter(i => i.category === 'pepitos');
  const gaseosas = menuItems.filter(i => i.category === 'gaseosas');
  const cartCount = cart.reduce((a, c) => a + c.quantity, 0);

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      {/* ── HEADER ── */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1571091718767-18b5b1457add?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-neutral-950" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 py-10 md:py-16 flex flex-col items-center text-center">
          {/* Logo */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 15 }}
            className="mb-4"
          >
            <div className="inline-block border-4 border-white px-6 py-3 bg-black/60 backdrop-blur-sm rounded-lg">
              <h1 className="text-5xl md:text-6xl font-black italic tracking-tighter leading-none">
                IVAN
              </h1>
              <h1 className="text-4xl md:text-5xl font-black italic tracking-tighter leading-none text-yellow-400">
                BURGUER
              </h1>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-gray-300 text-sm mb-5 max-w-xs"
          >
            Las mejores hamburguesas artesanales 🔥<br/>¡Haz tu pedido online!
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <a
              href="https://wa.me/51981158979"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-600 hover:bg-green-500 text-white px-6 py-3 rounded-full font-bold text-sm flex items-center gap-2 transition-colors"
            >
              <WhatsAppIcon size={18} />
              DELIVERY: 981 158 979
            </a>
            <button
              onClick={() => document.getElementById('hamburguesas')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-yellow-400 hover:bg-yellow-300 text-black px-6 py-3 rounded-full font-bold text-sm flex items-center gap-2 transition-colors"
            >
              VER CARTA
              <ChevronDown size={18} />
            </button>
          </motion.div>
        </div>
      </header>

      {/* ── STICKY NAV ── */}
      <NavBar activeSection={activeSection} cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

      {/* ── MENU CONTENT ── */}
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-12">

        {/* Hamburguesas */}
        <section>
          <SectionHeader title="HAMBURGUESAS" id="hamburguesas" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {hamburguesas.map(item => (
              <ProductCard key={item.id} item={item} onAdd={setCustomizingItem} />
            ))}
          </div>
        </section>

        {/* Perros Calientes */}
        <section>
          <SectionHeader title="PERROS CALIENTES" id="perros" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {perros.map(item => (
              <ProductCard key={item.id} item={item} onAdd={setCustomizingItem} />
            ))}
          </div>
        </section>

        {/* Pepitos */}
        <section>
          <SectionHeader title="PEPITOS" id="pepitos" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {pepitos.map(item => (
              <ProductCard key={item.id} item={item} onAdd={setCustomizingItem} />
            ))}
          </div>
        </section>

        {/* Gaseosas */}
        <section>
          <SectionHeader title="GASEOSAS" id="gaseosas" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {gaseosas.map(item => (
              <ProductCard key={item.id} item={item} onAdd={setCustomizingItem} />
            ))}
          </div>
        </section>
      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-neutral-900 border-t border-neutral-800 py-8 px-4 mt-12">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-block border-2 border-white/20 px-4 py-2 rounded-lg mb-4">
            <h2 className="text-2xl font-black italic tracking-tighter">IVAN <span className="text-yellow-400">BURGUER</span></h2>
          </div>
          <p className="text-gray-500 text-sm mb-4">Las mejores hamburguesas artesanales de la zona</p>
          <a
            href="https://wa.me/51981158979"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-green-500 font-bold text-sm hover:text-green-400"
          >
            <WhatsAppIcon size={16} />
            +51 981 158 979
          </a>
          <div className="mt-6 text-gray-600 text-xs">
            &copy; {new Date().getFullYear()} Ivan Burguer. Todos los derechos reservados.
          </div>
        </div>
      </footer>

      {/* ── Floating Cart Button (mobile) ── */}
      {cartCount > 0 && (
        <motion.button
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          onClick={() => setCartOpen(true)}
          className="fixed bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-auto z-50 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black py-4 px-6 rounded-2xl shadow-2xl shadow-yellow-400/30 font-black text-sm flex items-center justify-between md:justify-center gap-3 active:scale-95 transition-transform"
        >
          <div className="flex items-center gap-2">
            <ShoppingCart size={20} />
            <span>VER CARRITO ({cartCount})</span>
          </div>
          <span className="bg-black/20 px-3 py-1 rounded-full">
            S/{cart.reduce((a, c) => a + getCartItemTotal(c), 0).toFixed(1)}
          </span>
        </motion.button>
      )}

      {/* ── MODALS ── */}
      <AnimatePresence>
        {customizingItem && (
          <CustomizeModal
            key="customize"
            item={customizingItem}
            onClose={() => setCustomizingItem(null)}
            onConfirm={addToCart}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cartOpen && (
          <CartDrawer
            key="cart"
            cart={cart}
            onClose={() => setCartOpen(false)}
            onRemove={removeFromCart}
            onUpdateQty={updateQty}
            orderInfo={orderInfo}
            setOrderInfo={setOrderInfo}
            onSendWhatsApp={sendWhatsApp}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <Toast key="toast" message={toast} onDone={() => setToast(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
