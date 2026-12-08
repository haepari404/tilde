"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { loadProducts, saveProducts } from "./db";
import { productKey } from "./products";
import type { Decision, Product } from "./types";

type Store = {
  products: Product[];
  loaded: boolean;
  error: string | null;
  /** 중복을 뺀 새 상품만 저장하고, 저장한 id를 돌려준다 */
  addProducts: (incoming: Product[]) => Promise<string[]>;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  decide: (id: string, decision: Decision) => void;
};

const StoreContext = createContext<Store | null>(null);

const SAVE_ERROR = "브라우저에 저장하지 못했어요. 저장 공간이나 시크릿 모드를 확인해주세요.";

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<Product[]>([]);
  const ready = useRef<Promise<void> | null>(null);

  const commit = (next: Product[]) => {
    ref.current = next;
    setProducts(next);
  };

  useEffect(() => {
    ready.current ??= loadProducts()
      .then(commit)
      .catch(() => setError(SAVE_ERROR))
      .finally(() => setLoaded(true));
  }, []);

  const addProducts = useCallback(async (incoming: Product[]) => {
    await ready.current;
    const seen = new Set(ref.current.map(productKey));
    const fresh = incoming.filter((p) => {
      const key = productKey(p);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    commit([...ref.current, ...fresh]);
    await saveProducts(fresh).catch(() => setError(SAVE_ERROR));
    return fresh.map((p) => p.id);
  }, []);

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    const next = ref.current.map((p) => (p.id === id ? { ...p, ...patch } : p));
    commit(next);
    const changed = next.find((p) => p.id === id);
    if (changed) saveProducts([changed]).catch(() => setError(SAVE_ERROR));
  }, []);

  const decide = useCallback(
    (id: string, decision: Decision) => updateProduct(id, { decision, decidedAt: Date.now() }),
    [updateProduct],
  );

  return (
    <StoreContext.Provider value={{ products, loaded, error, addProducts, updateProduct, decide }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useProducts() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("ProductsProvider가 필요해요");
  return store;
}
