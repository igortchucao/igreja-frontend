"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { eventsApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";
import { formatDateTime } from "@/lib/format";
import { EventRegistrationStatus, type EventDetailDto, type EventFormFieldDto, type MyRegistrationDto } from "@/lib/api/types";
import { formatMoney } from "@/lib/format";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { CheckInQr } from "@/components/feed/CheckInQr";
import { EventPayment } from "@/components/feed/EventPayment";

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: EventFormFieldDto;
  value: string;
  onChange: (v: string) => void;
}) {
  const label = `${field.label}${field.required ? " *" : ""}`;
  // Tipo de input inferido pela chave conhecida do catálogo.
  const type =
    field.fieldKey === "birthDate" ? "date" :
    field.fieldKey === "email" ? "email" :
    field.fieldKey === "phone" ? "tel" : "text";

  if (field.fieldKey === "notes") {
    return (
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-foreground">{label}</label>
        <textarea
          rows={3}
          required={field.required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="rounded-app border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
    );
  }

  return (
    <Input label={label} type={type} required={field.required} value={value} onChange={(e) => onChange(e.target.value)} />
  );
}

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { hasPermission } = useAuth();
  const canSubscribe = hasPermission("events.subscribe");
  const toast = useToast();

  const [ev, setEv] = useState<EventDetailDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [myReg, setMyReg] = useState<MyRegistrationDto | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const detail = await eventsApi.getById(id);
      setEv(detail);
      if (canSubscribe) {
        const mine = await eventsApi.myRegistrations();
        setMyReg(mine.find((r) => r.eventId === id) ?? null);
      }
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [id, canSubscribe]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    load();
  }, [load]);
  /* eslint-enable react-hooks/set-state-in-effect */

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ev) return;
    setSubmitting(true);
    try {
      const payload = ev.formFields.map((f) => ({ fieldKey: f.fieldKey, value: values[f.fieldKey] ?? "" }));
      await eventsApi.register(ev.id, payload);
      toast.success(ev.isPaid ? "Inscrição criada. Falta o pagamento." : "Inscrição confirmada!");
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function cancel() {
    if (!ev) return;
    setSubmitting(true);
    try {
      await eventsApi.cancelRegistration(ev.id);
      toast.success("Inscrição cancelada.");
      setMyReg(null);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (error) {
    return (
      <Card>
        <CardTitle>Não foi possível carregar</CardTitle>
        <CardDescription>{error}</CardDescription>
        <div className="mt-4">
          <Button variant="secondary" onClick={load}>
            Tentar novamente
          </Button>
        </div>
      </Card>
    );
  }

  if (!ev) return <CardSkeleton />;

  const full = ev.capacity != null && ev.registeredCount >= ev.capacity;

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <span className="text-xs text-muted">{formatDateTime(ev.startsAtUtc)}</span>
        <CardTitle className="mt-1">{ev.title}</CardTitle>
        {ev.location && <CardDescription className="mt-1">📍 {ev.location}</CardDescription>}
        {ev.description && <p className="mt-3 whitespace-pre-line text-sm text-foreground">{ev.description}</p>}
        {ev.isPaid && ev.price != null && (
          <p className="mt-3 inline-block rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
            {formatMoney(ev.price)}
          </p>
        )}
        <p className="mt-3 text-sm text-muted">
          {ev.registeredCount} inscrito{ev.registeredCount === 1 ? "" : "s"}
          {ev.capacity != null && ` de ${ev.capacity} vagas`}
        </p>
      </Card>

      {canSubscribe && (
        <Card>
          <CardTitle>Inscrição</CardTitle>
          {myReg && myReg.status === EventRegistrationStatus.PendingPayment ? (
            <>
              <CardDescription className="mt-1">
                Sua inscrição está reservada. Conclua o pagamento para confirmá-la.
              </CardDescription>
              <div className="mt-4">
                <EventPayment registrationId={myReg.registrationId} onPaid={load} />
              </div>
              <div className="mt-4">
                <Button variant="danger" loading={submitting} onClick={cancel}>
                  Cancelar inscrição
                </Button>
              </div>
            </>
          ) : myReg ? (
            <>
              <CardDescription className="mt-1">Você já está inscrito neste evento.</CardDescription>
              <div className="mt-4 flex flex-col items-center gap-4">
                <CheckInQr eventId={ev.id} />
                <Button variant="danger" loading={submitting} onClick={cancel}>
                  Cancelar inscrição
                </Button>
              </div>
            </>
          ) : full ? (
            <CardDescription className="mt-1">As inscrições estão esgotadas.</CardDescription>
          ) : (
            <form onSubmit={submit} className="mt-4 flex flex-col gap-4">
              {ev.formFields.map((f) => (
                <FieldInput
                  key={f.fieldKey}
                  field={f}
                  value={values[f.fieldKey] ?? ""}
                  onChange={(v) => setValues((prev) => ({ ...prev, [f.fieldKey]: v }))}
                />
              ))}
              <Button type="submit" loading={submitting} className="self-start">
                Confirmar inscrição
              </Button>
            </form>
          )}
        </Card>
      )}

      {!canSubscribe && (
        <Card>
          <CardDescription>Entre como membro para se inscrever neste evento.</CardDescription>
        </Card>
      )}
    </div>
  );
}
