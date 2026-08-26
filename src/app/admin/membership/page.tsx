"use client";

import { useCallback, useEffect, useState } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { membershipApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";
import type { MembershipRequestDto } from "@/lib/api/types";

function ApprovalQueue() {
  const toast = useToast();
  const [requests, setRequests] = useState<MembershipRequestDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setRequests(await membershipApi.pending());
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  // Carrega a fila ao montar (a busca dispara setState de forma assíncrona — intencional).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    load();
  }, [load]);
  /* eslint-enable react-hooks/set-state-in-effect */

  async function decide(id: string, kind: "approve" | "reject") {
    setActingId(id);
    try {
      if (kind === "approve") {
        await membershipApi.approve(id);
        toast.success("Membresia aprovada.");
      } else {
        await membershipApi.reject(id);
        toast.success("Solicitação recusada.");
      }
      setRequests((prev) => prev?.filter((r) => r.id !== id) ?? null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setActingId(null);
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

  if (requests === null) {
    return (
      <div className="flex flex-col gap-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <Card>
        <CardTitle>Nenhuma solicitação pendente</CardTitle>
        <CardDescription>Quando alguém pedir para virar membro, aparecerá aqui.</CardDescription>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold text-foreground">Solicitações de membresia</h1>
      {requests.map((r) => (
        <Card key={r.id}>
          <CardTitle>{r.userFullName}</CardTitle>
          <CardDescription>{r.userEmail}</CardDescription>
          {r.message && <p className="mt-3 text-sm text-foreground">“{r.message}”</p>}
          <div className="mt-5 flex gap-3">
            <Button size="sm" loading={actingId === r.id} onClick={() => decide(r.id, "approve")}>
              Aprovar
            </Button>
            <Button size="sm" variant="danger" loading={actingId === r.id} onClick={() => decide(r.id, "reject")}>
              Recusar
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function AdminMembershipPage() {
  return (
    <RequireAuth permission="membership.approve">
      <ApprovalQueue />
    </RequireAuth>
  );
}
