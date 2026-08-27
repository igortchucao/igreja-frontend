"use client";

import { useCallback, useEffect, useState } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { newsApi, type NewsInput } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";
import type { NewsDto } from "@/lib/api/types";

const emptyForm: NewsInput = {
  title: "",
  summary: "",
  body: "",
  imageUrl: "",
  membersOnly: false,
  publish: true,
};

function NewsEditor({
  initial,
  editingId,
  onSaved,
  onCancel,
}: {
  initial: NewsInput;
  editingId: string | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const toast = useToast();
  const [form, setForm] = useState<NewsInput>(initial);
  const [loading, setLoading] = useState(false);

  function set<K extends keyof NewsInput>(key: K, value: NewsInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) await newsApi.update(editingId, form);
      else await newsApi.create(form);
      toast.success(editingId ? "Notícia atualizada." : "Notícia criada.");
      onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardTitle>{editingId ? "Editar notícia" : "Nova notícia"}</CardTitle>
      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
        <Input label="Título" required value={form.title} onChange={(e) => set("title", e.target.value)} />
        <Input label="Resumo" value={form.summary ?? ""} onChange={(e) => set("summary", e.target.value)} />
        <Input
          label="URL da imagem (opcional)"
          value={form.imageUrl ?? ""}
          onChange={(e) => set("imageUrl", e.target.value)}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground" htmlFor="body">
            Conteúdo
          </label>
          <textarea
            id="body"
            required
            rows={8}
            value={form.body}
            onChange={(e) => set("body", e.target.value)}
            className="rounded-app border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
            placeholder="Você pode usar HTML básico (parágrafos, links, negrito). O conteúdo é sanitizado no servidor."
          />
        </div>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" checked={form.membersOnly} onChange={(e) => set("membersOnly", e.target.checked)} />
            Exclusiva para membros
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" checked={form.publish} onChange={(e) => set("publish", e.target.checked)} />
            Publicar
          </label>
        </div>
        <div className="flex gap-3">
          <Button type="submit" loading={loading}>
            Salvar
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </form>
    </Card>
  );
}

function NewsAdmin() {
  const toast = useToast();
  const [list, setList] = useState<NewsDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: string | null; form: NewsInput } | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setList(await newsApi.listAll());
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    load();
  }, [load]);
  /* eslint-enable react-hooks/set-state-in-effect */

  async function remove(id: string) {
    try {
      await newsApi.remove(id);
      toast.success("Notícia excluída.");
      setList((prev) => prev?.filter((n) => n.id !== id) ?? null);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  if (editing) {
    return (
      <NewsEditor
        initial={editing.form}
        editingId={editing.id}
        onCancel={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          load();
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-foreground">Notícias</h1>
        <Button size="sm" onClick={() => setEditing({ id: null, form: emptyForm })}>
          Nova notícia
        </Button>
      </div>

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
          <CardTitle>Nenhuma notícia ainda</CardTitle>
          <CardDescription>Crie a primeira notícia para aparecer no feed.</CardDescription>
        </Card>
      ) : (
        list.map((n) => (
          <Card key={n.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      n.isPublished ? "bg-success/15 text-success" : "bg-border text-muted"
                    }`}
                  >
                    {n.isPublished ? "Publicada" : "Rascunho"}
                  </span>
                  {n.membersOnly && <span className="text-xs text-primary">Membros</span>}
                </div>
                <h3 className="mt-2 font-semibold text-foreground">{n.title}</h3>
                {n.summary && <p className="text-sm text-muted">{n.summary}</p>}
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setEditing({
                      id: n.id,
                      form: {
                        title: n.title,
                        summary: n.summary ?? "",
                        body: n.body,
                        imageUrl: n.imageUrl ?? "",
                        membersOnly: n.membersOnly,
                        publish: n.isPublished,
                      },
                    })
                  }
                >
                  Editar
                </Button>
                <Button size="sm" variant="danger" onClick={() => remove(n.id)}>
                  Excluir
                </Button>
              </div>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}

export default function AdminNewsPage() {
  return (
    <RequireAuth permission="news.manage">
      <NewsAdmin />
    </RequireAuth>
  );
}
