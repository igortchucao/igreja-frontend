"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { Button } from "@/components/ui/Button";

interface NavLink {
  href: string;
  label: string;
  show: boolean;
}

interface NavSection {
  title: string | null;
  links: NavLink[];
}

export function Header() {
  const { status, user, hasPermission, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const authenticated = status === "authenticated";

  async function handleLogout() {
    setOpen(false);
    await logout();
    router.push("/login");
  }

  // Fecha o menu ao apertar ESC.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const sections: NavSection[] = [
    {
      title: null,
      links: [
        { href: "/", label: "Início", show: true },
        { href: "/bible-school", label: "Escola Bíblica", show: true },
        { href: "/ministries", label: "Ministérios", show: true },
        { href: "/events", label: "Eventos", show: true },
      ],
    },
    {
      title: "Minha conta",
      links: [
        { href: "/profile", label: "Meu perfil", show: authenticated },
        { href: "/my-registrations", label: "Minhas inscrições", show: authenticated && hasPermission("events.subscribe") },
        { href: "/membership", label: "Quero ser membro", show: authenticated && user?.membershipStatus === 0 },
      ],
    },
    {
      title: "Administração",
      links: [
        { href: "/admin/news", label: "Notícias", show: authenticated && hasPermission("news.manage") },
        { href: "/admin/events", label: "Gerir eventos", show: authenticated && hasPermission("events.manage.own") },
        { href: "/admin/ministries", label: "Gerir ministérios", show: authenticated && hasPermission("ministries.manage") },
        { href: "/admin/bible-school", label: "Gerir salas", show: authenticated && hasPermission("bibleschool.manage") },
        { href: "/admin/membership", label: "Aprovações de membresia", show: authenticated && hasPermission("membership.approve") },
      ],
    },
  ];

  const visibleSections = sections
    .map((s) => ({ ...s, links: s.links.filter((l) => l.show) }))
    .filter((s) => s.links.length > 0);

  return (
    <header className="relative border-b border-border bg-surface">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-primary" onClick={() => setOpen(false)}>
          Minha Igreja
        </Link>

        <div className="flex items-center gap-2">
          {status === "unauthenticated" && (
            <Link href="/login" className="hidden text-sm text-foreground hover:underline sm:block">
              Entrar
            </Link>
          )}

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            aria-controls="main-menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-app border border-border text-foreground hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {open ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M3 6h18M3 12h18M3 18h18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {open && (
        <>
          {/* Camada para fechar ao clicar fora */}
          <button
            type="button"
            aria-label="Fechar menu"
            tabIndex={-1}
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />
          <nav
            id="main-menu"
            className="absolute right-0 top-full z-50 mt-1 w-72 max-w-[calc(100vw-1rem)] rounded-app border border-border bg-surface p-2 shadow-xl"
          >
            {visibleSections.map((section, i) => (
              <div key={i} className={i > 0 ? "mt-2 border-t border-border pt-2" : ""}>
                {section.title && (
                  <p className="px-3 py-1 text-xs font-semibold uppercase tracking-wide text-muted">{section.title}</p>
                )}
                {section.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-app px-3 py-2 text-sm text-foreground hover:bg-background"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}

            <div className="mt-2 border-t border-border pt-2">
              {authenticated ? (
                <Button variant="secondary" className="w-full" onClick={handleLogout}>
                  Sair
                </Button>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link href="/login" onClick={() => setOpen(false)}>
                    <Button variant="secondary" className="w-full">Entrar</Button>
                  </Link>
                  <Link href="/register" onClick={() => setOpen(false)}>
                    <Button className="w-full">Cadastrar</Button>
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
