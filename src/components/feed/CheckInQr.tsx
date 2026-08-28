"use client";

import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import { eventsApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";
import { Skeleton } from "@/components/ui/Skeleton";

/**
 * Exibe o QR Code de check-in do inscrito. O token é de curta duração e renovado
 * automaticamente, então um print compartilhado expira e não vale para outra pessoa.
 */
export function CheckInQr({ eventId }: { eventId: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const { token } = await eventsApi.myCheckInToken(eventId);
      const url = await QRCode.toDataURL(token, { width: 220, margin: 1 });
      setDataUrl(url);
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [eventId]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    refresh();
    // Renova antes de expirar (token padrão dura ~2 min).
    const timer = setInterval(refresh, 90_000);
    return () => clearInterval(timer);
  }, [refresh]);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!dataUrl) return <Skeleton className="h-[220px] w-[220px]" />;

  return (
    <div className="flex flex-col items-center gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={dataUrl} alt="QR Code de check-in" width={220} height={220} className="rounded-app border border-border" />
      <p className="text-xs text-muted">Apresente este QR na entrada. Ele se renova automaticamente.</p>
    </div>
  );
}
