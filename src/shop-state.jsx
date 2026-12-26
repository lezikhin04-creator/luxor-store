import { createContext, useContext, useEffect, useState } from 'react';
import { products } from './products.js';
import { demoBonusBalance } from './checkout.js';

const ShopContext = createContext(null);
export const maxCartQuantity = 99;
const purchasesKey = 'luxor-purchases';

function useLocalList(key, restore) {
  const [list, setList] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? restore(value) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {
      // The current page still works when storage is unavailable.
    }
  }, [key, list]);

  return [list, setList];
}

const sameLine = (item, slug, size) => item.slug === slug && item.size === size;

function restoreCart(entries) {
  const restored = [];
  for (const entry of entries) {
    if (!entry || !Number.isSafeInteger(entry.quantity) || entry.quantity < 1) continue;
    const product = products.find(({ slug }) => slug === entry.slug);
    if (!product?.sizes.includes(entry.size) || !product.inStock) continue;

    const existing = restored.find((item) => sameLine(item, entry.slug, entry.size));
    if (existing) existing.quantity = Math.min(maxCartQuantity, existing.quantity + entry.quantity);
    else restored.push({ slug: entry.slug, size: entry.size, quantity: Math.min(maxCartQuantity, entry.quantity) });
  }
  return restored;
}

function restorePurchases() {
  try {
    const saved = JSON.parse(localStorage.getItem(purchasesKey));
    const cart = saved?.cart ?? JSON.parse(localStorage.getItem('luxor-cart'));
    const orders = Array.isArray(saved?.orders) ? saved.orders.filter((order) =>
      order && typeof order.number === 'string'
      && Number.isFinite(Date.parse(order.createdAt))
      && Number.isSafeInteger(order.total) && order.total >= 0
      && Array.isArray(order.lines) && order.lines.length > 0,
    ) : [];
    return { cart: restoreCart(Array.isArray(cart) ? cart : []), orders };
  } catch {
    return { cart: [], orders: [] };
  }
}

export function ShopProvider({ children }) {
  const [favorites, setFavorites] = useLocalList('luxor-favorites', (items) => items.filter((item) => typeof item === 'string'));
  const [purchases, setPurchases] = useState(restorePurchases);
  const { cart, orders } = purchases;
  const bonusesRemaining = Math.max(0, demoBonusBalance - orders.reduce((sum, order) => sum + (Number.isSafeInteger(order.bonuses) && order.bonuses > 0 ? order.bonuses : 0), 0));

  useEffect(() => {
    try {
      localStorage.setItem(purchasesKey, JSON.stringify(purchases));
    } catch {
      // The cart and order history still work in memory.
    }
  }, [purchases]);

  function setCart(update) {
    setPurchases((current) => ({ ...current, cart: update(current.cart) }));
  }

  function toggleFavorite(slug) {
    setFavorites((items) => items.includes(slug) ? items.filter((item) => item !== slug) : [...items, slug]);
  }

  function addToCart(slug, size) {
    const product = products.find((item) => item.slug === slug);
    if (!product?.inStock || !product.sizes.includes(size)) return;

    setCart((items) => {
      if (!items.some((item) => sameLine(item, slug, size))) return [...items, { slug, size, quantity: 1 }];
      return items.map((item) => sameLine(item, slug, size)
        ? { ...item, quantity: Math.min(maxCartQuantity, item.quantity + 1) }
        : item);
    });
  }

  function changeCartQuantity(slug, size, delta) {
    if (delta !== -1 && delta !== 1) return;
    setCart((items) => items.map((item) => sameLine(item, slug, size)
      ? { ...item, quantity: Math.max(1, Math.min(maxCartQuantity, item.quantity + delta)) }
      : item));
  }

  function removeCartItem(slug, size) {
    setCart((items) => items.filter((item) => !sameLine(item, slug, size)));
  }

  function recordOrder(order) {
    setPurchases((current) => current.orders.some(({ number }) => number === order.number)
      ? current
      : { cart: [], orders: [order, ...current.orders] });
  }

  return (
    <ShopContext.Provider value={{ favorites, cart, orders, bonusesRemaining, toggleFavorite, addToCart, changeCartQuantity, removeCartItem, recordOrder }}>
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  return useContext(ShopContext);
}
