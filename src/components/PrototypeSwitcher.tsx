// PROTOTYPE: throwaway. A floating bar that flips between UI variants held in a `?<param>=` search param.
// The choice also sticks for the tab (sessionStorage), so it survives clicking around the app's links.
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export type Variant = { key: string; name: string };

const storeKey = (param: string) => `prototype:${param}`;

/** The variant to show: the URL's, else the one picked earlier in this tab, else the first. */
export function usePrototypeVariant(param: string, variants: Variant[]) {
  const keys = variants.map((v) => v.key);
  const raw = useRouterState({ select: (s) => (s.location.search as Record<string, unknown>)[param] });
  const fromUrl = typeof raw === "string" && keys.includes(raw) ? raw : null;
  const [stored, setStored] = useState<string | null>(null);
  useEffect(() => {
    try {
      setStored(sessionStorage.getItem(storeKey(param)));
    } catch {}
  }, [param]);
  useEffect(() => {
    if (!fromUrl) return;
    setStored(fromUrl);
    try {
      sessionStorage.setItem(storeKey(param), fromUrl);
    } catch {}
  }, [param, fromUrl]);
  return fromUrl ?? (stored && keys.includes(stored) ? stored : keys[0]);
}

export function PrototypeSwitcher({ param, variants, current }: { param: string; variants: Variant[]; current: string }) {
  const navigate = useNavigate();
  const i = Math.max(0, variants.findIndex((v) => v.key === current));
  const go = (step: number) => {
    const next = variants[(i + step + variants.length) % variants.length].key;
    navigate({ to: ".", search: ((prev: Record<string, unknown>) => ({ ...prev, [param]: next })) as never, replace: true });
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable=''], [contenteditable='true']")) return;
      if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  if (!import.meta.env.DEV) return null;
  const v = variants[i];
  return (
    <div className="proto-switcher" role="group" aria-label="Prototype variants">
      <button type="button" onClick={() => go(-1)} aria-label="Previous variant">←</button>
      <span>
        <b>{v.key}</b> {v.name} <small>{i + 1}/{variants.length}</small>
      </span>
      <button type="button" onClick={() => go(1)} aria-label="Next variant">→</button>
    </div>
  );
}
