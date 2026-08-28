"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { eventsApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";
import { formatDateTime } from "@/lib/format";
import type { EventListItemDto } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";

function EventCard({ ev }: { ev: EventListItemDto }) {
  const spotsLeft = ev.capacity != null ? ev.capacity - ev.registeredCount : null;
  return (
    <Link href={`/events/${ev.id}`} className="block">
      <Card className="transition hover:shadow-md">
        <div className="flex items-center gap-2">
          {ev.isPaid && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              Pago
            </span>
          )}
          <span className="text-xs text-muted">{formatDateTime(ev.startsAtUtc)}</span>
        </div>
        <CardTitle className="mt-2">{ev.title}</CardTitle>
        {ev.location && <CardDescription className="mt-1">{ev.location}</CardDescription>}
        <p className="mt-2 text-sm text-muted">
          {ev.registeredCount} inscrito{ev.registeredCount === 1 ? "" : "s"}
          {spotsLeft != null && ` · ${spotsLeft > 0 ? `${spotsLeft} vaga${spotsLeft === 1 ? "" : "s"}` : "esgotado"}`}
        </p>
      </Card>
    </Link>
  );
}

export default function EventsPage() {
  const [events, setEvents] = useState<EventListItemDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setEvents(await eventsApi.list());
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
      <h1 className="text-xl font-semibold text-foreground">Eventos</h1>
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
      ) : events === null ? (
        <>
          <CardSkeleton />
          <CardSkeleton />
        </>
      ) : events.length === 0 ? (
        <Card>
          <CardTitle>Nenhum evento por enquanto</CardTitle>
          <CardDescription>Quando houver eventos, eles aparecerão aqui.</CardDescription>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {events.map((ev) => (
            <EventCard key={ev.id} ev={ev} />
          ))}
        </div>
      )}
    </div>
  );
}
