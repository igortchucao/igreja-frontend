"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { eventsApi } from "@/lib/api/endpoints";
import { PaymentMethod, PaymentStatus, type PaymentDto } from "@/lib/api/types";
import { errorMessage } from "@/lib/api/errorMessage";
import { formatMoney } from "@/lib/format";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { CardDescription } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

/**
 * Tela de pagamento de uma inscrição paga (PIX). Gera/retoma a cobrança, mostra o
 * copia-e-cola + QR e faz polling do status. O botão "Já paguei" simula o webhook do
 * provedor (ambiente de desenvolvimento com gateway falso).
 */
export function EventPayment({ registrationId, onPaid }: { registrationId: string; onPaid: () => void }) {
  const toast = useToast();
  const [payment, setPayment] = useState<PaymentDto | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);
  const paidRef = useRef(false);

  const applyPayment = useCallback(
    async (p: PaymentDto) => {
      setPayment(p);
      if (p.pixCopyPaste) {
        try {
          setQr(await QRCode.toDataURL(p.pixCopyPaste, { width: 200, margin: 1 }));
        } catch {
          setQr(null);
        }
      }
      if (p.status === PaymentStatus.Paid && !paidRef.current) {
        paidRef.current = true;
        toast.success("Pagamento confirmado!");
        onPaid();
      }
    },
    [onPaid, toast]
  );

  const start = useCallback(async () => {
    setError(null);
    try {
      await applyPayment(await eventsApi.startPayment(registrationId, PaymentMethod.Pix));
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [registrationId, applyPayment]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    start();
  }, [start]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Polling do status enquanto a cobrança estiver pendente.
  useEffect(() => {
    if (!payment || payment.status !== PaymentStatus.Pending) return;
    const timer = setInterval(async () => {
      try {
        await applyPayment(await eventsApi.getPayment(registrationId));
      } catch {
        /* ignora falhas transitórias de polling */
      }
    }, 4000);
    return () => clearInterval(timer);
  }, [payment, registrationId, applyPayment]);

  async function copyPix() {
    if (!payment?.pixCopyPaste) return;
    try {
      await navigator.clipboard.writeText(payment.pixCopyPaste);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar. Copie manualmente.");
    }
  }

  async function confirm() {
    if (!payment) return;
    setConfirming(true);
    try {
      await applyPayment(await eventsApi.confirmPayment(payment.paymentId));
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setConfirming(false);
    }
  }

  if (error) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-danger">{error}</p>
        <Button variant="secondary" onClick={start} className="self-start">
          Tentar novamente
        </Button>
      </div>
    );
  }

  if (!payment) return <Skeleton className="h-48 w-full" />;

  if (payment.status === PaymentStatus.Expired || payment.status === PaymentStatus.Failed) {
    return (
      <div className="flex flex-col gap-3">
        <CardDescription>
          {payment.status === PaymentStatus.Expired ? "A cobrança expirou." : "O pagamento falhou."} Gere um novo PIX.
        </CardDescription>
        <Button onClick={start} className="self-start">
          Gerar novo PIX
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-muted">Valor</span>
        <span className="text-lg font-semibold text-foreground">{formatMoney(payment.amount)}</span>
      </div>

      <CardDescription>
        Pague com PIX usando o QR Code ou o código copia-e-cola. A confirmação é automática.
      </CardDescription>

      {qr && (
        <div className="flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR Code PIX" width={200} height={200} className="rounded-app border border-border" />
        </div>
      )}

      {payment.pixCopyPaste && (
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-foreground">PIX copia-e-cola</label>
          <div className="flex gap-2">
            <input
              readOnly
              value={payment.pixCopyPaste}
              onFocus={(e) => e.currentTarget.select()}
              className="h-11 flex-1 rounded-app border border-border bg-background px-3 text-xs text-foreground outline-none"
            />
            <Button variant="secondary" onClick={copyPix}>
              {copied ? "Copiado!" : "Copiar"}
            </Button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 text-sm text-muted">
        <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-primary" />
        Aguardando pagamento…
      </div>

      {/* DEV: substitui o webhook do provedor real. Oculto em builds de produção. */}
      {process.env.NODE_ENV !== "production" && (
        <Button variant="secondary" loading={confirming} onClick={confirm} className="self-start">
          Já paguei (simular)
        </Button>
      )}
    </div>
  );
}
