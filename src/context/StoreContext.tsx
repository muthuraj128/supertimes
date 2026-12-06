"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { BagLineItem } from "@/lib/whatsapp";
import type { StoreSettings, Watch } from "@/types/watch";

interface StoreContextValue {
  settings: StoreSettings;
  setSettings: React.Dispatch<React.SetStateAction<StoreSettings>>;
  bag: BagLineItem[];
  wishlist: Watch[];
  addToBag: (watch: Watch, selectedColor?: string) => void;
  removeFromBag: (watchId: string, selectedColor?: string) => void;
  updateBagQuantity: (
    watchId: string,
    quantity: number,
    selectedColor?: string
  ) => void;
  clearBag: () => void;
  toggleWishlist: (watch: Watch) => void;
  isWishlisted: (watchId: string) => boolean;
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  wishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  toast: string | null;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const BAG_KEY = "supertimes_bag_v1";
const WISHLIST_KEY = "supertimes_wishlist_v1";

export function StoreProvider({
  children,
  initialSettings,
}: {
  children: React.ReactNode;
  initialSettings: StoreSettings;
}) {
  const [settings, setSettings] = useState<StoreSettings>(initialSettings);
  const [bag, setBag] = useState<BagLineItem[]>([]);
  const [wishlist, setWishlist] = useState<Watch[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [bagOpen, setBagOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedBag = localStorage.getItem(BAG_KEY);
        if (savedBag) setBag(JSON.parse(savedBag) as BagLineItem[]);
        const savedWish = localStorage.getItem(WISHLIST_KEY);
        if (savedWish) setWishlist(JSON.parse(savedWish) as Watch[]);
      } catch {
        // ignore storage errors
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(bag));
    } catch {
      // ignore
    }
  }, [bag, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const addToBag = useCallback(
    (watch: Watch, selectedColor?: string) => {
      const color = selectedColor || watch.colors?.[0]?.name || watch.dial_color;
      setBag((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.watch.id === watch.id &&
            (item.selectedColor || "") === (color || "")
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          return next;
        }
        return [...prev, { watch, quantity: 1, selectedColor: color }];
      });
      showToast(`Added "${watch.brand} ${watch.sku}" to Watch Bag`);
    },
    [showToast]
  );

  const removeFromBag = useCallback(
    (watchId: string, selectedColor?: string) => {
      setBag((prev) =>
        prev.filter(
          (item) =>
            !(
              item.watch.id === watchId &&
              (selectedColor === undefined ||
                (item.selectedColor || "") === selectedColor)
            )
        )
      );
    },
    []
  );

  const updateBagQuantity = useCallback(
    (watchId: string, quantity: number, selectedColor?: string) => {
      if (quantity <= 0) {
        removeFromBag(watchId, selectedColor);
        return;
      }
      setBag((prev) =>
        prev.map((item) =>
          item.watch.id === watchId &&
          (selectedColor === undefined ||
            (item.selectedColor || "") === selectedColor)
            ? { ...item, quantity }
            : item
        )
      );
    },
    [removeFromBag]
  );

  const clearBag = useCallback(() => {
    setBag([]);
  }, []);

  const toggleWishlist = useCallback(
    (watch: Watch) => {
      setWishlist((prev) => {
        const exists = prev.some((w) => w.id === watch.id);
        if (exists) {
          showToast("Removed from Wishlist");
          return prev.filter((w) => w.id !== watch.id);
        }
        showToast("Saved to Wishlist");
        return [watch, ...prev];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (watchId: string) => wishlist.some((w) => w.id === watchId),
    [wishlist]
  );

  return (
    <StoreContext.Provider
      value={{
        settings,
        setSettings,
        bag,
        wishlist,
        addToBag,
        removeFromBag,
        updateBagQuantity,
        clearBag,
        toggleWishlist,
        isWishlisted,
        bagOpen,
        setBagOpen,
        wishlistOpen,
        setWishlistOpen,
        searchOpen,
        setSearchOpen,
        toast,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-950 text-white text-sm font-medium px-5 py-3 rounded-full shadow-xl border border-slate-800 flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#5CE1E6]" />
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
