"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth/AuthContext";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { MembershipStatus } from "@/lib/api/types";

const statusLabels: Record<MembershipStatus, string> = {
  [MembershipStatus.Visitor]: "Visitante",
  [MembershipStatus.Pending]: "Membresia pendente de aprovação",
  [MembershipStatus.Active]: "Membro ativo",
  [MembershipStatus.Rejected]: "Solicitação de membresia recusada",
};

export default function HomePage() {
  const { status, user } = useAuth();

  if (status === "loading") {
    return (
      <div className="flex flex-col gap-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <Card>
        <CardTitle>Bem-vindo à Minha Igreja</CardTitle>
        <CardDescription>Entre ou cadastre-se para acompanhar notícias, eventos e mais.</CardDescription>
        <div className="mt-6 flex gap-3">
          <Link href="/login">
            <Button>Entrar</Button>
          </Link>
          <Link href="/register">
            <Button variant="secondary">Cadastrar</Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardTitle>Olá, {user?.fullName?.split(" ")[0]} 👋</CardTitle>
        <CardDescription>
          Situação: {user ? statusLabels[user.membershipStatus] : ""}
        </CardDescription>

        {user?.membershipStatus === MembershipStatus.Visitor && (
          <div className="mt-6">
            <Link href="/membership">
              <Button>Quero ser membro</Button>
            </Link>
          </div>
        )}
      </Card>

      <Card>
        <CardTitle>O feed aparecerá aqui</CardTitle>
        <CardDescription>
          Notícias, eventos e demais seções serão exibidos neste espaço nas próximas fases —
          cada seção só aparece quando tiver conteúdo publicado.
        </CardDescription>
      </Card>
    </div>
  );
}
