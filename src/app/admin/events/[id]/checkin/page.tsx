"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserQRCodeReader } from "@zxing/browser";
import type { IScannerControls } from "@zxing/browser";
import { RequireAuth } from "@/components/RequireAuth";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { eventsApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";

interface CheckedInEntry {
  key: string;
  name: string;
  already: boolean;
}

function Scanner() {
  const toast = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const lastRef = useRef<{ token: string; at: number }>({ token: "", at: 0 });
  const busyRef = useRef(false);

  const [results, setResults] = useState<CheckedInEntry[]>([]);
  const [manual, setManual] = useState("");
  const [cameraError, setCameraError] = useState<string | null>(null);

  const handleToken = useCallback(
    async (token: string) => {
      if (busyRef.current) return;
      busyRef.current = true;
      try {
        const res = await eventsApi.checkIn(token);
        setResults((prev) => [
          { key: `${res.registrationId}-${Date.now()}`, name: res.participantName ?? "Inscrito", already: res.alreadyCheckedIn },
          ...prev,
        ]);
        if (res.alreadyCheckedIn) toast.show(`${res.participantName ?? "Inscrito"} já tinha check-in`, "info");
        else toast.success(`Presença confirmada: ${res.participantName ?? "Inscrito"}`);
      } catch (err) {
        toast.error(errorMessage(err));
      } finally {
        busyRef.current = false;
      }
    },
    [toast]
  );

  useEffect(() => {
    const reader = new BrowserQRCodeReader();
    let active = true;

    reader
      .decodeFromVideoDevice(undefined, videoRef.current!, (result) => {
        if (!result) return;
        const token = result.getText();
        const now = Date.now();
        // Evita reprocessar o mesmo QR em leituras consecutivas.
        if (token === lastRef.current.token && now - lastRef.current.at < 3000) return;
        lastRef.current = { token, at: now };
        handleToken(token);
      })
      .then((controls) => {
        if (active) controlsRef.current = controls;
        else controls.stop();
      })
      .catch((err) => setCameraError(errorMessage(err)));

    return () => {
      active = false;
      controlsRef.current?.stop();
    };
  }, [handleToken]);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold text-foreground">Check-in</h1>

      <Card>
        <CardTitle>Escanear QR Code</CardTitle>
        <CardDescription>Aponte a câmera para o QR Code do participante.</CardDescription>
        <div className="mt-4 overflow-hidden rounded-app border border-border bg-black">
          <video ref={videoRef} className="aspect-video w-full object-cover" />
        </div>
        {cameraError && (
          <p className="mt-2 text-sm text-danger">
            Não foi possível acessar a câmera ({cameraError}). Use o código manual abaixo.
          </p>
        )}
      </Card>

      <Card>
        <CardTitle>Código manual</CardTitle>
        <CardDescription>Se a câmera não funcionar, cole o token do QR aqui.</CardDescription>
        <div className="mt-3 flex gap-2">
          <input
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            placeholder="token do QR"
            className="h-11 flex-1 rounded-app border border-border bg-surface px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
          />
          <Button
            onClick={() => {
              if (manual.trim()) {
                handleToken(manual.trim());
                setManual("");
              }
            }}
          >
            Confirmar
          </Button>
        </div>
      </Card>

      {results.length > 0 && (
        <Card>
          <CardTitle>Check-ins ({results.length})</CardTitle>
          <ul className="mt-3 flex flex-col gap-2">
            {results.map((r) => (
              <li key={r.key} className="flex items-center justify-between text-sm">
                <span className="text-foreground">{r.name}</span>
                <span className={r.already ? "text-muted" : "text-success"}>
                  {r.already ? "já estava presente" : "confirmado"}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

export default function CheckInPage() {
  return (
    <RequireAuth permission="events.checkin">
      <Scanner />
    </RequireAuth>
  );
}
