"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { CardSkeleton } from "@/components/ui/Skeleton";

/**
 * Guarda de rota (apenas exibição — a regra real é validada no backend).
 * Redireciona visitantes não autenticados para /login e bloqueia por permissão quando exigido.
 */
export function RequireAuth({
  children,
  permission,
}: {
  children: React.ReactNode;
  permission?: string;
}) {
  const { status, hasPermission } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex flex-col gap-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (status === "unauthenticated") return null;

  if (permission && !hasPermission(permission)) {
    return (
      <div className="rounded-app border border-border bg-surface p-6 text-center">
        <p className="text-foreground">Você não tem permissão para acessar esta página.</p>
      </div>
    );
  }

  return <>{children}</>;
}
