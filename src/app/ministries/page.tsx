"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { ministriesApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";
import type { MinistryDto } from "@/lib/api/types";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";

function MinistryCard({
  ministry,
  canSubscribe,
  onChanged,
}: {
  ministry: MinistryDto;
  canSubscribe: boolean;
  onChanged: () => void;
}) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    try {
      if (ministry.isSubscribed) {
        await ministriesApi.unsubscribe(ministry.id);
        toast.success("Inscrição cancelada.");
      } else {
        await ministriesApi.subscribe(ministry.id);
        toast.success("Inscrição realizada!");
      }
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardTitle>{ministry.name}</CardTitle>
      {ministry.description && <CardDescription className="mt-1">{ministry.description}</CardDescription>}
      <div className="mt-3 flex flex-col gap-1 text-sm">
        {ministry.leaders && (
          <p className="text-foreground">
            <span className="text-muted">Líderes: </span>
            {ministry.leaders}
          </p>
        )}
        {ministry.viceLeaders && (
          <p className="text-foreground">
            <span className="text-muted">Vice-líderes: </span>
            {ministry.viceLeaders}
          </p>
        )}
        <p className="text-muted">
          {ministry.memberCount} {ministry.memberCount === 1 ? "inscrito" : "inscritos"}
        </p>
      </div>
      {canSubscribe && (
        <div className="mt-4">
          <Button
            size="sm"
            variant={ministry.isSubscribed ? "secondary" : "primary"}
            loading={loading}
            onClick={toggle}
          >
            {ministry.isSubscribed ? "Cancelar inscrição" : "Inscrever-se"}
          </Button>
        </div>
      )}
    </Card>
  );
}

export default function MinistriesPage() {
  const { hasPermission } = useAuth();
  const canSubscribe = hasPermission("ministries.subscribe");
  const [list, setList] = useState<MinistryDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setList(await ministriesApi.list());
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
      <h1 className="text-xl font-semibold text-foreground">Ministérios</h1>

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
          <CardTitle>Nenhum ministério cadastrado</CardTitle>
          <CardDescription>Em breve os ministérios da igreja aparecerão aqui.</CardDescription>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {list.map((m) => (
            <MinistryCard key={m.id} ministry={m} canSubscribe={canSubscribe} onChanged={load} />
          ))}
        </div>
      )}
    </div>
  );
}
