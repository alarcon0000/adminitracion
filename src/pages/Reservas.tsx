import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { CalendarDays, Trash2, CheckCircle2, XCircle, Users, MapPin, Clock } from "lucide-react";

export default function Reservas() {
  const utils = trpc.useUtils();
  const { data: reservations, isLoading } = trpc.reservation.list.useQuery();
  const { data: stats } = trpc.reservation.stats.useQuery();

  const deleteReservation = trpc.reservation.delete.useMutation({
    onSuccess: () => { utils.reservation.list.invalidate(); utils.reservation.stats.invalidate(); toast.success("Reserva eliminada"); },
    onError: (e) => toast.error(e.message),
  });
  const cancelReservation = trpc.reservation.cancel.useMutation({
    onSuccess: () => { utils.reservation.list.invalidate(); utils.reservation.stats.invalidate(); toast.success("Reserva cancelada"); },
    onError: (e) => toast.error(e.message),
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active": return <Badge variant="success" className="gap-1"><CheckCircle2 className="h-3 w-3" />Activa</Badge>;
      case "cancelled": return <Badge variant="destructive" className="gap-1"><XCircle className="h-3 w-3" />Cancelada</Badge>;
      case "completed": return <Badge variant="secondary" className="gap-1"><CheckCircle2 className="h-3 w-3" />Completada</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const fmtTime = (t: string | null) => t ? t.slice(0, 5) : "-";

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-96" /></div>;

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold tracking-tight">Reservas</h2><p className="text-muted-foreground">Gestion de reservas de areas sociales</p></div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" />Activas</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats?.active || 0}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2"><XCircle className="h-4 w-4 text-red-500" />Canceladas</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats?.cancelled || 0}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" />Total</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats?.total || 0}</div></CardContent></Card>
      </div>

      <Card><CardContent className="pt-6">
        <div className="rounded-md border">
          <Table>
            <TableHeader><TableRow><TableHead>Area</TableHead><TableHead>Residente</TableHead><TableHead>Fecha</TableHead><TableHead>Horario</TableHead><TableHead>Estado</TableHead><TableHead className="text-right">Acciones</TableHead></TableRow></TableHeader>
            <TableBody>
              {reservations?.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No hay reservas registradas</TableCell></TableRow>}
              {reservations?.map((res) => (
                <TableRow key={res.id}>
                  <TableCell><div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /><span className="font-medium">{res.area?.name}</span></div></TableCell>
                  <TableCell><div className="flex items-center gap-2"><Users className="h-4 w-4 text-muted-foreground" />{res.user?.name} {res.user?.lastName}</div></TableCell>
                  <TableCell>{String(res.reservationDate)}</TableCell>
                  <TableCell><div className="flex items-center gap-1 text-sm"><Clock className="h-3 w-3" />{fmtTime(res.startTime)} - {fmtTime(res.endTime)}</div></TableCell>
                  <TableCell>{getStatusBadge(res.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {res.status === "active" && <Button variant="ghost" size="icon" onClick={() => cancelReservation.mutate({ id: res.id })} title="Cancelar reserva"><XCircle className="h-4 w-4 text-amber-500" /></Button>}
                      <Button variant="ghost" size="icon" onClick={() => { if (confirm("Eliminar esta reserva?")) deleteReservation.mutate({ id: res.id }); }} title="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent></Card>
    </div>
  );
}
