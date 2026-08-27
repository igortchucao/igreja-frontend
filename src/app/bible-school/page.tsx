"use client";

import { useCallback, useEffect, useState } from "react";
import { bibleSchoolApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";
import type { BibleSchoolRoomDto } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";

function RoomDetail({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <p className="text-sm text-foreground">
      <span className="text-muted">{label}: </span>
      {value}
    </p>
  );
}

export default function BibleSchoolPage() {
  const [rooms, setRooms] = useState<BibleSchoolRoomDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setRooms(await bibleSchoolApi.list());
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
      <h1 className="text-xl font-semibold text-foreground">Escola Bíblica</h1>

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
      ) : rooms === null ? (
        <>
          <CardSkeleton />
          <CardSkeleton />
        </>
      ) : rooms.length === 0 ? (
        <Card>
          <CardTitle>Ainda não há salas cadastradas</CardTitle>
          <CardDescription>Em breve as turmas da Escola Bíblica aparecerão aqui.</CardDescription>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {rooms.map((room) => (
            <Card key={room.id}>
              <CardTitle>{room.name}</CardTitle>
              <div className="mt-3 flex flex-col gap-1">
                <RoomDetail label="Faixa etária" value={room.ageGroup} />
                <RoomDetail label="Professor(a)" value={room.teacher} />
                <RoomDetail label="Horário" value={room.schedule} />
                <RoomDetail label="Local" value={room.location} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
