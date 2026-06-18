import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, UserPlus, Search } from "lucide-react";

export default function Departamentos() {
  const utils = trpc.useUtils();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [assigningDeptId, setAssigningDeptId] = useState<number | null>(null);
  const [selectedResident, setSelectedResident] = useState<string>("");

  const [form, setForm] = useState({ number: "", floor: "", description: "", userId: "" });

  const { data: departments, isLoading } = trpc.department.list.useQuery();
  const { data: residents } = trpc.user.residents.useQuery();

  const createDept = trpc.department.create.useMutation({
    onSuccess: () => { utils.department.list.invalidate(); setDialogOpen(false); setForm({ number: "", floor: "", description: "", userId: "" }); toast.success("Departamento creado"); },
    onError: (e) => toast.error(e.message),
  });
  const updateDept = trpc.department.update.useMutation({
    onSuccess: () => { utils.department.list.invalidate(); setDialogOpen(false); setEditingId(null); toast.success("Departamento actualizado"); },
    onError: (e) => toast.error(e.message),
  });
  const deleteDept = trpc.department.delete.useMutation({
    onSuccess: () => { utils.department.list.invalidate(); toast.success("Departamento eliminado"); },
    onError: (e) => toast.error(e.message),
  });
  const assignResident = trpc.department.assignResident.useMutation({
    onSuccess: () => { utils.department.list.invalidate(); setAssignDialogOpen(false); setAssigningDeptId(null); setSelectedResident(""); toast.success("Residente asignado"); },
    onError: (e) => toast.error(e.message),
  });

  const filteredDepts = departments?.filter((d) =>
    d.number.toLowerCase().includes(search.toLowerCase()) ||
    d.description?.toLowerCase().includes(search.toLowerCase()) ||
    d.resident?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => { setEditingId(null); setForm({ number: "", floor: "", description: "", userId: "" }); setDialogOpen(true); };
  const openEdit = (dept: NonNullable<typeof departments>[number]) => {
    setEditingId(dept.id);
    setForm({ number: dept.number, floor: String(dept.floor), description: dept.description || "", userId: dept.userId ? String(dept.userId) : "" });
    setDialogOpen(true);
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { number: form.number, floor: Number(form.floor), description: form.description || undefined, userId: form.userId ? Number(form.userId) : undefined };
    editingId ? updateDept.mutate({ id: editingId, ...data }) : createDept.mutate(data);
  };
  const openAssign = (deptId: number) => { setAssigningDeptId(deptId); setSelectedResident(""); setAssignDialogOpen(true); };
  const handleAssign = () => {
    if (!assigningDeptId) return;
    assignResident.mutate({ departmentId: assigningDeptId, userId: selectedResident ? Number(selectedResident) : null });
  };

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-96" /></div>;

  const vacantCount = departments?.filter((d) => d.status === "vacant").length || 0;
  const occupiedCount = departments?.filter((d) => d.status === "occupied").length || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Departamentos</h2>
          <p className="text-muted-foreground">{occupiedCount} ocupados / {vacantCount} vacantes de {departments?.length || 0} total</p>
        </div>
        <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" />Nuevo Departamento</Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar por numero, descripcion o residente..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Numero</TableHead><TableHead>Piso</TableHead><TableHead>Descripcion</TableHead><TableHead>Residente</TableHead><TableHead>Estado</TableHead><TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDepts?.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No se encontraron departamentos</TableCell></TableRow>}
                {filteredDepts?.map((dept) => (
                  <TableRow key={dept.id}>
                    <TableCell className="font-medium">{dept.number}</TableCell>
                    <TableCell>{dept.floor}</TableCell>
                    <TableCell className="max-w-xs truncate">{dept.description || "-"}</TableCell>
                    <TableCell>{dept.resident ? <span>{dept.resident.name} {dept.resident.lastName}</span> : <span className="text-muted-foreground text-sm">Sin asignar</span>}</TableCell>
                    <TableCell><Badge variant={dept.status === "occupied" ? "success" : "secondary"}>{dept.status === "occupied" ? "Ocupado" : "Vacante"}</Badge></TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openAssign(dept.id)} title="Asignar residente"><UserPlus className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => openEdit(dept)} title="Editar"><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => { if (confirm("Eliminar este departamento?")) deleteDept.mutate({ id: dept.id }); }} title="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editingId ? "Editar Departamento" : "Nuevo Departamento"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Numero</Label><Input value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} required /></div>
              <div className="space-y-2"><Label>Piso</Label><Input type="number" value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} required /></div>
            </div>
            <div className="space-y-2"><Label>Descripcion</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            {!editingId && (
              <div className="space-y-2"><Label>Residente (opcional)</Label>
                <Select value={form.userId} onValueChange={(v) => setForm({ ...form, userId: v })}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar residente..." /></SelectTrigger>
                  <SelectContent><SelectItem value="">Sin asignar</SelectItem>{residents?.map((r) => <SelectItem key={r.id} value={String(r.id)}>{r.name} {r.lastName}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}
            <DialogFooter><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button><Button type="submit">{editingId ? "Actualizar" : "Crear"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Asignar Residente</DialogTitle><DialogDescription>Seleccione el residente que ocupara este departamento</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <Select value={selectedResident} onValueChange={setSelectedResident}>
              <SelectTrigger><SelectValue placeholder="Seleccionar residente..." /></SelectTrigger>
              <SelectContent><SelectItem value="">Desasignar</SelectItem>{residents?.map((r) => <SelectItem key={r.id} value={String(r.id)}>{r.name} {r.lastName} ({r.username})</SelectItem>)}</SelectContent>
            </Select>
            <DialogFooter><Button variant="outline" onClick={() => setAssignDialogOpen(false)}>Cancelar</Button><Button onClick={handleAssign}>Asignar</Button></DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
