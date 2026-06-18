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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Plus, CheckCircle2, Trash2, DollarSign, Clock, AlertTriangle } from "lucide-react";

export default function Pagos() {
  const utils = trpc.useUtils();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [form, setForm] = useState({ userId: "", departmentId: "", concept: "", amount: "", dueDate: "", paymentDate: "", status: "pending" as "pending" | "paid" | "overdue", notes: "" });

  const { data: payments, isLoading } = trpc.payment.list.useQuery();
  const { data: residents } = trpc.user.residents.useQuery();
  const { data: departments } = trpc.department.list.useQuery();
  const { data: stats } = trpc.payment.stats.useQuery();

  const createPayment = trpc.payment.create.useMutation({
    onSuccess: () => { utils.payment.list.invalidate(); utils.payment.stats.invalidate(); setDialogOpen(false); resetForm(); toast.success("Pago registrado"); },
    onError: (e) => toast.error(e.message),
  });
  const updatePayment = trpc.payment.update.useMutation({
    onSuccess: () => { utils.payment.list.invalidate(); utils.payment.stats.invalidate(); setDialogOpen(false); setEditingId(null); toast.success("Pago actualizado"); },
    onError: (e) => toast.error(e.message),
  });
  const deletePayment = trpc.payment.delete.useMutation({
    onSuccess: () => { utils.payment.list.invalidate(); utils.payment.stats.invalidate(); toast.success("Pago eliminado"); },
    onError: (e) => toast.error(e.message),
  });
  const markAsPaid = trpc.payment.markAsPaid.useMutation({
    onSuccess: () => { utils.payment.list.invalidate(); utils.payment.stats.invalidate(); toast.success("Marcado como pagado"); },
    onError: (e) => toast.error(e.message),
  });

  const resetForm = () => setForm({ userId: "", departmentId: "", concept: "", amount: "", dueDate: "", paymentDate: "", status: "pending", notes: "" });
  const openCreate = () => { setEditingId(null); resetForm(); setDialogOpen(true); };
  const openEdit = (payment: NonNullable<typeof payments>[number]) => {
    setEditingId(payment.id);
    setForm({ userId: String(payment.userId), departmentId: payment.departmentId ? String(payment.departmentId) : "", concept: payment.concept, amount: payment.amount, dueDate: payment.dueDate instanceof Date ? payment.dueDate.toISOString().split("T")[0] : String(payment.dueDate), paymentDate: payment.paymentDate instanceof Date ? payment.paymentDate.toISOString().split("T")[0] : payment.paymentDate || "", status: payment.status, notes: payment.notes || "" });
    setDialogOpen(true);
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { userId: Number(form.userId), departmentId: form.departmentId ? Number(form.departmentId) : undefined, concept: form.concept, amount: form.amount, dueDate: form.dueDate, paymentDate: form.paymentDate || undefined, status: form.status, notes: form.notes || undefined };
    editingId ? updatePayment.mutate({ id: editingId, ...data }) : createPayment.mutate(data);
  };

  const filteredPayments = payments?.filter((p) => activeTab === "all" ? true : p.status === activeTab);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid": return <Badge variant="success" className="gap-1"><CheckCircle2 className="h-3 w-3" />Pagado</Badge>;
      case "pending": return <Badge variant="warning" className="gap-1"><Clock className="h-3 w-3" />Pendiente</Badge>;
      case "overdue": return <Badge variant="destructive" className="gap-1"><AlertTriangle className="h-3 w-3" />Vencido</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const formatDate = (d: unknown) => {
    if (d instanceof Date) return d.toISOString().split("T")[0];
    if (typeof d === "string") return d;
    return "-";
  };

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-96" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-2xl font-bold tracking-tight">Gestion de Pagos</h2><p className="text-muted-foreground">Registro y seguimiento de expensas</p></div>
        <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" />Registrar Pago</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2"><Clock className="h-4 w-4 text-amber-500" />Pendientes</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats?.pending || 0}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" />Pagados</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats?.paid || 0}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-red-500" />Vencidos</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats?.overdue || 0}</div></CardContent></Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList><TabsTrigger value="all">Todos</TabsTrigger><TabsTrigger value="pending">Pendientes</TabsTrigger><TabsTrigger value="paid">Pagados</TabsTrigger><TabsTrigger value="overdue">Vencidos</TabsTrigger></TabsList>
        <TabsContent value={activeTab}>
          <Card><CardContent className="pt-6">
            <div className="rounded-md border">
              <Table>
                <TableHeader><TableRow><TableHead>Concepto</TableHead><TableHead>Residente</TableHead><TableHead>Monto</TableHead><TableHead>Vencimiento</TableHead><TableHead>Estado</TableHead><TableHead className="text-right">Acciones</TableHead></TableRow></TableHeader>
                <TableBody>
                  {filteredPayments?.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No hay pagos en esta categoria</TableCell></TableRow>}
                  {filteredPayments?.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium">{payment.concept}</TableCell>
                      <TableCell>{payment.user?.name} {payment.user?.lastName}</TableCell>
                      <TableCell>${payment.amount}</TableCell>
                      <TableCell>{formatDate(payment.dueDate)}</TableCell>
                      <TableCell>{getStatusBadge(payment.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {payment.status !== "paid" && <Button variant="ghost" size="icon" onClick={() => markAsPaid.mutate({ id: payment.id, paymentDate: new Date().toISOString().split("T")[0] })} title="Marcar como pagado"><CheckCircle2 className="h-4 w-4 text-emerald-500" /></Button>}
                          <Button variant="ghost" size="icon" onClick={() => openEdit(payment)} title="Editar"><DollarSign className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => { if (confirm("Eliminar este pago?")) deletePayment.mutate({ id: payment.id }); }} title="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent></Card>
        </TabsContent>
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editingId ? "Editar Pago" : "Registrar Pago"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2"><Label>Residente</Label><Select value={form.userId} onValueChange={(v) => setForm({ ...form, userId: v })}><SelectTrigger><SelectValue placeholder="Seleccionar residente..." /></SelectTrigger><SelectContent>{residents?.map((r) => <SelectItem key={r.id} value={String(r.id)}>{r.name} {r.lastName}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label>Departamento</Label><Select value={form.departmentId} onValueChange={(v) => setForm({ ...form, departmentId: v })}><SelectTrigger><SelectValue placeholder="Seleccionar departamento..." /></SelectTrigger><SelectContent><SelectItem value="">Ninguno</SelectItem>{departments?.map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.number}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label>Concepto</Label><Input value={form.concept} onChange={(e) => setForm({ ...form, concept: e.target.value })} required /></div>
            <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label>Monto</Label><Input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></div><div className="space-y-2"><Label>Vencimiento</Label><Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required /></div></div>
            <div className="space-y-2"><Label>Estado</Label><Select value={form.status} onValueChange={(v: "pending" | "paid" | "overdue") => setForm({ ...form, status: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="pending">Pendiente</SelectItem><SelectItem value="paid">Pagado</SelectItem><SelectItem value="overdue">Vencido</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Notas</Label><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button><Button type="submit">{editingId ? "Actualizar" : "Registrar"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
