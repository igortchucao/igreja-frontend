"use client";

import { useRef, useState } from "react";

/**
 * Pull-to-refresh (mobile): ao puxar a tela para baixo com o scroll no topo, dispara onRefresh.
 * Em desktop não interfere (usa eventos de toque). Padrão de apps como Instagram/Gmail.
 */
export function PullToRefresh({
  onRefresh,
  children,
}: {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
}) {
  const startY = useRef<number | null>(null);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const THRESHOLD = 70;

  function onTouchStart(e: React.TouchEvent) {
    if (window.scrollY <= 0 && !refreshing) startY.current = e.touches[0].clientY;
  }

  function onTouchMove(e: React.TouchEvent) {
    if (startY.current === null) return;
    const delta = e.touches[0].clientY - startY.current;
    if (delta > 0) setPull(Math.min(delta * 0.5, THRESHOLD + 20));
  }

  async function onTouchEnd() {
    if (pull >= THRESHOLD && !refreshing) {
      setRefreshing(true);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
      }
    }
    startY.current = null;
    setPull(0);
  }

  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
      {(pull > 0 || refreshing) && (
        <div className="flex justify-center overflow-hidden text-muted" style={{ height: refreshing ? 40 : pull }}>
          <span className="mt-2 text-xs">{refreshing ? "Atualizando…" : "Solte para atualizar"}</span>
        </div>
      )}
      {children}
    </div>
  );
}
