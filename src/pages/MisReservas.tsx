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
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { CalendarDays, Plus, MapPin, Clock, CheckCircle2, XCircle } from "lucide-react";

export default function MisReservas() {
  const utils = trpc.useUtils();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [form, setForm] = useState({ areaId: "", reservationDate: "", startTime: "", endTime: "", notes: "" });

  const { data: myReservations, isLoading } = trpc.reservation.myReservations.useQuery();
  const { data: areas } = trpc.socialArea.list.useQuery();
  const { data: stats } = trpc.reservation.myStats.useQuery();

  const createReservation = trpc.reservation.create.useMutation({
    onSuccess: () => {
      utils.reservation.myReservations.invalidate();
      utils.reservation.myStats.invalidate();
      utils.dashboard.residentStats.invalidate();
      setCreateDialogOpen(false);
      setForm({ areaId: "", reservationDate: "", startTime: "", endTime: "", notes: "" });
      toast.success("Reserva creada exitosamente");
    },
    onError: (e) => toast.error(e.message),
  });
  const cancelReservation = trpc.reservation.cancel.useMutation({
    onSuccess: () => {
      utils.reservation.myReservations.invalidate();
      utils.reservation.myStats.invalidate();
      utils.dashboard.residentStats.invalidate();
      toast.success("Reserva cancelada");
    },
    onError: (e) => toast.error(e.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.areaId || !form.reservationDate || !form.startTime || !form.endTime) {
      toast.error("Complete todos los campos");
      return;
    }
    createReservation.mutate({
      areaId: Number(form.areaId),
      reservationDate: form.reservationDate,
      startTime: form.startTime,
      endTime: form.endTime,
      notes: form.notes || undefined,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active": return <Badge variant="success" className="gap-1"><CheckCircle2 className="h-3 w-3" />Activa</Badge>;
      case "cancelled": return <Badge variant="destructive" className="gap-1"><XCircle className="h-3 w-3" />Cancelada</Badge>;
      case "completed": return <Badge variant="secondary" className="gap-1">Completada</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const fmtDate = (d: unknown) => d instanceof Date ? d.toISOString().split("T")[0] : String(d);
  const fmtTime = (t: string | null) => t ? t.slice(0, 5) : "-";

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-96" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-2xl font-bold tracking-tight">Mis Reservas</h2><p className="text-muted-foreground">{stats?.active || 0} reservas activas</p></div>
        <Button onClick={() => setCreateDialogOpen(true)}><Plus className="mr-2 h-4 w-4" />Nueva Reserva</Button>
      </div>

      {myReservations?.length === 0 && <div className="text-center py-12 text-muted-foreground"><CalendarDays className="mx-auto h-12 w-12 mb-3 opacity-50" /><p>No tiene reservas registradas</p><Button variant="outline" className="mt-4" onClick={() => setCreateDialogOpen(true)}>Hacer una reserva</Button></div>}

      <div className="grid gap-4 md:grid-cols-2">
        {myReservations?.map((res) => (
          <Card key={res.id} className={res.status === "cancelled" ? "opacity-60" : res.status === "active" ? "border-emerald-200 bg-emerald-50" : ""}>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" /><span className="font-semibold text-lg">{res.area?.name}</span></div>
                {getStatusBadge(res.status)}
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground"><CalendarDays className="h-4 w-4" />{fmtDate(res.reservationDate)}</div>
                <div className="flex items-center gap-2 text-muted-foreground"><Clock className="h-4 w-4" />{fmtTime(res.startTime)} - {fmtTime(res.endTime)}</div>
                {res.notes && <p className="text-muted-foreground pt-1">{res.notes}</p>}
              </div>
              {res.status === "active" && (
                <Button variant="outline" size="sm" className="w-full text-destructive hover:bg-destructive hover:text-destructive-foreground" onClick={() => { if (confirm("Cancelar esta reserva?")) cancelReservation.mutate({ id: res.id }); }}>
                  <XCircle className="mr-1 h-4 w-4" />Cancelar Reserva
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Nueva Reserva</DialogTitle><DialogDescription>Seleccione el area, fecha y horario para su reserva</DialogDescription></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2"><Label>Area Social</Label><Select value={form.areaId} onValueChange={(v) => setForm({ ...form, areaId: v })}><SelectTrigger><SelectValue placeholder="Seleccionar area..." /></SelectTrigger><SelectContent>{areas?.map((a) => <SelectItem key={a.id} value={String(a.id)}>{a.name} (Cap: {a.capacity})</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label>Fecha</Label><Input type="date" value={form.reservationDate} onChange={(e) => setForm({ ...form, reservationDate: e.target.value })} min={new Date().toISOString().split("T")[0]} required /></div>
            <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label>Hora Inicio</Label><Input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required /></div><div className="space-y-2"><Label>Hora Fin</Label><Input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required /></div></div>
            <div className="space-y-2"><Label>Notas (opcional)</Label><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Ej: Cumpleanos, reunion, etc." /></div>
            <DialogFooter><Button variant="outline" onClick={() => setCreateDialogOpen(false)}>Cancelar</Button><Button type="submit" disabled={createReservation.isPending}>{createReservation.isPending ? "Reservando..." : "Confirmar Reserva"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
