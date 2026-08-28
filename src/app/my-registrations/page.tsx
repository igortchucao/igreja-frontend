"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { eventsApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";
import { formatDateTime } from "@/lib/format";
import { EventRegistrationStatus, type MyRegistrationDto } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";

const statusLabel: Record<EventRegistrationStatus, string> = {
  [EventRegistrationStatus.PendingPayment]: "Pagamento pendente",
  [EventRegistrationStatus.Confirmed]: "Confirmada",
  [EventRegistrationStatus.Cancelled]: "Cancelada",
  [EventRegistrationStatus.CheckedIn]: "Presença confirmada",
};

function MyRegistrations() {
  const [list, setList] = useState<MyRegistrationDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setList(await eventsApi.myRegistrations());
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    load();
  }, [load]);
  /* eslint-enable react-hooks/set-state-in-effect */

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold text-foreground">Minhas Inscrições</h1>
      {error ? (
        <Card>
          <CardTitle>Não foi possível carregar</CardTitle>
          <CardDescription>{error}</CardDescription>
          <div className="mt-4">
            <Button variant="secondary" onClick={load}>
              Tentar novamente
            </Button>
          </div>
        </Card>
      ) : list === null ? (
        <>
          <CardSkeleton />
          <CardSkeleton />
        </>
      ) : list.length === 0 ? (
        <Card>
          <CardTitle>Você ainda não tem inscrições</CardTitle>
          <CardDescription>
            Veja os <Link href="/events" className="text-primary hover:underline">eventos disponíveis</Link>.
          </CardDescription>
        </Card>
      ) : (
        list.map((r) => (
          <Link key={r.registrationId} href={`/events/${r.eventId}`} className="block">
            <Card className="transition hover:shadow-md">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-foreground">{r.eventTitle}</h3>
                  <p className="text-sm text-muted">{formatDateTime(r.eventStartsAtUtc)}</p>
                  {r.eventLocation && <p className="text-sm text-muted">📍 {r.eventLocation}</p>}
                </div>
                <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  {statusLabel[r.status]}
                </span>
              </div>
            </Card>
          </Link>
        ))
      )}
    </div>
  );
}

export default function MyRegistrationsPage() {
  return (
    <RequireAuth>
      <MyRegistrations />
    </RequireAuth>
  );
}
