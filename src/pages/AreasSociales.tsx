import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { MapPin, Plus, Pencil, Trash2, Users } from "lucide-react";

export default function AreasSociales() {
  const utils = trpc.useUtils();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", description: "", capacity: "", status: "active" as "active" | "inactive" });

  const { data: areas, isLoading } = trpc.socialArea.list.useQuery();

  const createArea = trpc.socialArea.create.useMutation({
    onSuccess: () => { utils.socialArea.list.invalidate(); setDialogOpen(false); setForm({ name: "", description: "", capacity: "", status: "active" }); toast.success("Area social creada"); },
    onError: (e) => toast.error(e.message),
  });
  const updateArea = trpc.socialArea.update.useMutation({
    onSuccess: () => { utils.socialArea.list.invalidate(); setDialogOpen(false); setEditingId(null); toast.success("Area social actualizada"); },
    onError: (e) => toast.error(e.message),
  });
  const deleteArea = trpc.socialArea.delete.useMutation({
    onSuccess: () => { utils.socialArea.list.invalidate(); toast.success("Area social eliminada"); },
    onError: (e) => toast.error(e.message),
  });

  const openCreate = () => { setEditingId(null); setForm({ name: "", description: "", capacity: "", status: "active" }); setDialogOpen(true); };
  const openEdit = (area: NonNullable<typeof areas>[number]) => { setEditingId(area.id); setForm({ name: area.name, description: area.description || "", capacity: area.capacity ? String(area.capacity) : "", status: area.status as "active" | "inactive" }); setDialogOpen(true); };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { name: form.name, description: form.description || undefined, capacity: form.capacity ? Number(form.capacity) : undefined, status: form.status };
    editingId ? updateArea.mutate({ id: editingId, ...data }) : createArea.mutate(data);
  };

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-96" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-2xl font-bold tracking-tight">Areas Sociales</h2><p className="text-muted-foreground">Gestion de espacios comunes del condominio</p></div>
        <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" />Nueva Area</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {areas?.map((area) => (
          <Card key={area.id} className="transition-shadow hover:shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" /><h3 className="text-lg font-semibold">{area.name}</h3></div>
                <Badge variant={area.status === "active" ? "success" : "secondary"}>{area.status === "active" ? "Activa" : "Inactiva"}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{area.description || "Sin descripcion"}</p>
              {area.capacity && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Users className="h-4 w-4" />Capacidad: {area.capacity} personas</div>}
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => openEdit(area)}><Pencil className="mr-1 h-3 w-3" />Editar</Button>
                <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive hover:text-destructive-foreground" onClick={() => { if (confirm("Eliminar esta area social?")) deleteArea.mutate({ id: area.id }); }}><Trash2 className="mr-1 h-3 w-3" />Eliminar</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {areas?.length === 0 && <div className="text-center py-12 text-muted-foreground">No hay areas sociales registradas</div>}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editingId ? "Editar Area Social" : "Nueva Area Social"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2"><Label>Nombre</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="space-y-2"><Label>Descripcion</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Capacidad</Label><Input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} /></div>
              <div className="space-y-2"><Label>Estado</Label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as "active" | "inactive" })}>
                  <option value="active">Activa</option><option value="inactive">Inactiva</option>
                </select>
              </div>
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button><Button type="submit">{editingId ? "Actualizar" : "Crear"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
