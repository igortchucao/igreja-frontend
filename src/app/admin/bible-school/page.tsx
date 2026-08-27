"use client";

import { useCallback, useEffect, useState } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { bibleSchoolApi, type BibleSchoolRoomInput } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";
import type { BibleSchoolRoomDto } from "@/lib/api/types";

const emptyForm: BibleSchoolRoomInput = {
  name: "",
  ageGroup: "",
  teacher: "",
  schedule: "",
  location: "",
  displayOrder: 0,
};

function RoomEditor({
  initial,
  editingId,
  onSaved,
  onCancel,
}: {
  initial: BibleSchoolRoomInput;
  editingId: string | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const toast = useToast();
  const [form, setForm] = useState<BibleSchoolRoomInput>(initial);
  const [loading, setLoading] = useState(false);

  function set<K extends keyof BibleSchoolRoomInput>(key: K, value: BibleSchoolRoomInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) await bibleSchoolApi.update(editingId, form);
      else await bibleSchoolApi.create(form);
      toast.success(editingId ? "Sala atualizada." : "Sala criada.");
      onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardTitle>{editingId ? "Editar sala" : "Nova sala"}</CardTitle>
      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
        <Input label="Nome da sala" required value={form.name} onChange={(e) => set("name", e.target.value)} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Faixa etária" value={form.ageGroup ?? ""} onChange={(e) => set("ageGroup", e.target.value)} />
          <Input label="Professor(a)" value={form.teacher ?? ""} onChange={(e) => set("teacher", e.target.value)} />
          <Input label="Horário" value={form.schedule ?? ""} onChange={(e) => set("schedule", e.target.value)} />
          <Input label="Local" value={form.location ?? ""} onChange={(e) => set("location", e.target.value)} />
        </div>
        <Input
          label="Ordem de exibição"
          type="number"
          value={String(form.displayOrder)}
          onChange={(e) => set("displayOrder", Number(e.target.value) || 0)}
        />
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

function BibleSchoolAdmin() {
  const toast = useToast();
  const [list, setList] = useState<BibleSchoolRoomDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: string | null; form: BibleSchoolRoomInput } | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setList(await bibleSchoolApi.list());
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
      await bibleSchoolApi.remove(id);
      toast.success("Sala excluída.");
      setList((prev) => prev?.filter((r) => r.id !== id) ?? null);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  if (editing) {
    return (
      <RoomEditor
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
        <h1 className="text-xl font-semibold text-foreground">Escola Bíblica</h1>
        <Button size="sm" onClick={() => setEditing({ id: null, form: emptyForm })}>
          Nova sala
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
          <CardTitle>Nenhuma sala ainda</CardTitle>
          <CardDescription>Cadastre a primeira turma da Escola Bíblica.</CardDescription>
        </Card>
      ) : (
        list.map((room) => (
          <Card key={room.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-foreground">{room.name}</h3>
                <p className="text-sm text-muted">
                  {[room.ageGroup, room.teacher, room.schedule, room.location].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setEditing({
                      id: room.id,
                      form: {
                        name: room.name,
                        ageGroup: room.ageGroup ?? "",
                        teacher: room.teacher ?? "",
                        schedule: room.schedule ?? "",
                        location: room.location ?? "",
                        displayOrder: room.displayOrder,
                      },
                    })
                  }
                >
                  Editar
                </Button>
                <Button size="sm" variant="danger" onClick={() => remove(room.id)}>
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

export default function AdminBibleSchoolPage() {
  return (
    <RequireAuth permission="bibleschool.manage">
      <BibleSchoolAdmin />
    </RequireAuth>
  );
}
