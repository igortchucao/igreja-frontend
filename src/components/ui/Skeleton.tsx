import type { HTMLAttributes } from "react";

/** Placeholder animado (skeleton loading), usado enquanto o conteúdo real carrega. */
export function Skeleton({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden
      className={`animate-pulse rounded-app bg-border/70 ${className}`}
      {...props}
    />
  );
}

/** Skeleton no formato de um card, para listas em carregamento. */
export function CardSkeleton() {
  return (
    <div className="rounded-app border border-border bg-surface p-6">
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="mt-3 h-4 w-2/3" />
      <Skeleton className="mt-2 h-4 w-1/2" />
    </div>
  );
}
