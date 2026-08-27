"use client";

import { useCallback, useEffect, useState } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ministriesApi, type MinistryInput } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";
import type { MinistryDto } from "@/lib/api/types";

const emptyForm: MinistryInput = {
  name: "",
  description: "",
  imageUrl: "",
  leaders: "",
  viceLeaders: "",
};

function MinistryEditor({
  initial,
  editingId,
  onSaved,
  onCancel,
}: {
  initial: MinistryInput;
  editingId: string | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const toast = useToast();
  const [form, setForm] = useState<MinistryInput>(initial);
  const [loading, setLoading] = useState(false);

  function set<K extends keyof MinistryInput>(key: K, value: MinistryInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) await ministriesApi.update(editingId, form);
      else await ministriesApi.create(form);
      toast.success(editingId ? "Ministério atualizado." : "Ministério criado.");
      onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardTitle>{editingId ? "Editar ministério" : "Novo ministério"}</CardTitle>
      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
        <Input label="Nome" required value={form.name} onChange={(e) => set("name", e.target.value)} />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground" htmlFor="desc">
            Descrição
          </label>
          <textarea
            id="desc"
            rows={4}
            value={form.description ?? ""}
            onChange={(e) => set("description", e.target.value)}
            className="rounded-app border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Líderes" value={form.leaders ?? ""} onChange={(e) => set("leaders", e.target.value)} />
          <Input label="Vice-líderes" value={form.viceLeaders ?? ""} onChange={(e) => set("viceLeaders", e.target.value)} />
        </div>
        <Input label="URL da imagem (opcional)" value={form.imageUrl ?? ""} onChange={(e) => set("imageUrl", e.target.value)} />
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

function MinistriesAdmin() {
  const toast = useToast();
  const [list, setList] = useState<MinistryDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: string | null; form: MinistryInput } | null>(null);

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

  async function remove(id: string) {
    try {
      await ministriesApi.remove(id);
      toast.success("Ministério excluído.");
      setList((prev) => prev?.filter((m) => m.id !== id) ?? null);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  if (editing) {
    return (
      <MinistryEditor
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
        <h1 className="text-xl font-semibold text-foreground">Ministérios</h1>
        <Button size="sm" onClick={() => setEditing({ id: null, form: emptyForm })}>
          Novo ministério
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
          <CardTitle>Nenhum ministério ainda</CardTitle>
          <CardDescription>Cadastre o primeiro ministério.</CardDescription>
        </Card>
      ) : (
        list.map((m) => (
          <Card key={m.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-foreground">{m.name}</h3>
                {m.description && <p className="text-sm text-muted">{m.description}</p>}
                <p className="mt-1 text-xs text-muted">
                  {m.memberCount} {m.memberCount === 1 ? "inscrito" : "inscritos"}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setEditing({
                      id: m.id,
                      form: {
                        name: m.name,
                        description: m.description ?? "",
                        imageUrl: m.imageUrl ?? "",
                        leaders: m.leaders ?? "",
                        viceLeaders: m.viceLeaders ?? "",
                      },
                    })
                  }
                >
                  Editar
                </Button>
                <Button size="sm" variant="danger" onClick={() => remove(m.id)}>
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

export default function AdminMinistriesPage() {
  return (
    <RequireAuth permission="ministries.manage">
      <MinistriesAdmin />
    </RequireAuth>
  );
}
