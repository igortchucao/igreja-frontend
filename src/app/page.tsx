"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth/AuthContext";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { Feed } from "@/components/feed/Feed";
import { MembershipStatus } from "@/lib/api/types";

function TopBanner() {
  const { status, user } = useAuth();

  if (status === "unauthenticated") {
    return (
      <Card>
        <CardTitle>Bem-vindo à Minha Igreja</CardTitle>
        <CardDescription>Entre ou cadastre-se para acompanhar tudo de perto.</CardDescription>
        <div className="mt-4 flex gap-3">
          <Link href="/login">
            <Button size="sm">Entrar</Button>
          </Link>
          <Link href="/register">
            <Button size="sm" variant="secondary">
              Cadastrar
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  if (status === "authenticated" && user?.membershipStatus === MembershipStatus.Visitor) {
    return (
      <Card>
        <CardTitle>Olá, {user.fullName.split(" ")[0]} 👋</CardTitle>
        <CardDescription>Quer fazer parte? Solicite sua membresia.</CardDescription>
        <div className="mt-4">
          <Link href="/membership">
            <Button size="sm">Quero ser membro</Button>
          </Link>
        </div>
      </Card>
    );
  }

  return null;
}

export default function HomePage() {
  return (
    <div className="flex flex-col gap-6">
      <TopBanner />
      <Feed />
    </div>
  );
}
