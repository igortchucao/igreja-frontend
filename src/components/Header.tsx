"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { Button } from "@/components/ui/Button";

export function Header() {
  const { status, user, hasPermission, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-primary">
          Minha Igreja
        </Link>

        <nav className="flex items-center gap-2">
          <Link href="/bible-school" className="text-sm text-foreground hover:underline">
            Escola Bíblica
          </Link>
          <Link href="/ministries" className="text-sm text-foreground hover:underline">
            Ministérios
          </Link>
          <Link href="/events" className="text-sm text-foreground hover:underline">
            Eventos
          </Link>
          {status === "authenticated" ? (
            <>
              {hasPermission("events.subscribe") && (
                <Link href="/my-registrations" className="text-sm text-foreground hover:underline">
                  Minhas Inscrições
                </Link>
              )}
              {hasPermission("events.manage.own") && (
                <Link href="/admin/events" className="text-sm text-foreground hover:underline">
                  Gerir Eventos
                </Link>
              )}
              {hasPermission("bibleschool.manage") && (
                <Link href="/admin/bible-school" className="text-sm text-foreground hover:underline">
                  Salas
                </Link>
              )}
              {hasPermission("ministries.manage") && (
                <Link href="/admin/ministries" className="text-sm text-foreground hover:underline">
                  Gerir Min.
                </Link>
              )}
              {hasPermission("news.manage") && (
                <Link href="/admin/news" className="text-sm text-foreground hover:underline">
                  Notícias
                </Link>
              )}
              {hasPermission("membership.approve") && (
                <Link href="/admin/membership" className="text-sm text-foreground hover:underline">
                  Aprovações
                </Link>
              )}
              <Link href="/profile" className="text-sm text-foreground hover:underline">
                {user?.fullName?.split(" ")[0] ?? "Perfil"}
              </Link>
              <Button size="sm" variant="secondary" onClick={handleLogout}>
                Sair
              </Button>
            </>
          ) : status === "unauthenticated" ? (
            <>
              <Link href="/login" className="text-sm text-foreground hover:underline">
                Entrar
              </Link>
              <Link href="/register">
                <Button size="sm">Cadastrar</Button>
              </Link>
            </>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
