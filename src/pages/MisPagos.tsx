import { trpc } from "@/providers/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { CreditCard, CheckCircle2, Clock, AlertTriangle } from "lucide-react";

export default function MisPagos() {
  const { data: payments, isLoading } = trpc.payment.myPayments.useQuery();
  const { data: stats } = trpc.payment.myStats.useQuery();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid": return <Badge variant="success" className="gap-1"><CheckCircle2 className="h-3 w-3" />Pagado</Badge>;
      case "pending": return <Badge variant="warning" className="gap-1"><Clock className="h-3 w-3" />Pendiente</Badge>;
      case "overdue": return <Badge variant="destructive" className="gap-1"><AlertTriangle className="h-3 w-3" />Vencido</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const fmtDate = (d: unknown) => {
    if (d instanceof Date) return d.toISOString().split("T")[0];
    if (typeof d === "string") return d;
    return "-";
  };

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-96" /></div>;

  const pendingPayments = payments?.filter((p) => p.status === "pending" || p.status === "overdue");
  const paidPayments = payments?.filter((p) => p.status === "paid");

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold tracking-tight">Mis Pagos</h2><p className="text-muted-foreground">Historial de pagos y expensas</p></div>

      {stats && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card><CardContent className="p-4 pt-6"><p className="text-sm text-muted-foreground">Total Pendiente</p><p className="text-2xl font-bold text-amber-600">${stats.totalPending}</p></CardContent></Card>
          <Card><CardContent className="p-4 pt-6"><p className="text-sm text-muted-foreground">Pendientes</p><p className="text-2xl font-bold">{stats.pending}</p></CardContent></Card>
          <Card><CardContent className="p-4 pt-6"><p className="text-sm text-muted-foreground">Vencidos</p><p className="text-2xl font-bold text-red-600">{stats.overdue}</p></CardContent></Card>
        </div>
      )}

      {pendingPayments && pendingPayments.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-amber-500" />Pagos Pendientes</h3>
          <div className="grid gap-3">
            {pendingPayments.map((payment) => (
              <Card key={payment.id} className={payment.status === "overdue" ? "border-red-200 bg-red-50" : "border-amber-200 bg-amber-50"}>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="space-y-1">
                    <div className="font-medium">{payment.concept}</div>
                    <div className="text-sm text-muted-foreground">Vence: {fmtDate(payment.dueDate)}</div>
                    {payment.department && <div className="text-xs text-muted-foreground">Depto: {payment.department.number}</div>}
                  </div>
                  <div className="text-right space-y-1">
                    <div className="text-lg font-bold">${payment.amount}</div>
                    {getStatusBadge(payment.status)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {paidPayments && paidPayments.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-emerald-500" />Historial de Pagos</h3>
          <div className="rounded-md border">
            <table className="w-full">
              <thead><tr className="border-b bg-muted/50"><th className="px-4 py-3 text-left text-sm font-medium">Concepto</th><th className="px-4 py-3 text-left text-sm font-medium">Monto</th><th className="px-4 py-3 text-left text-sm font-medium">Fecha Pago</th><th className="px-4 py-3 text-left text-sm font-medium">Estado</th></tr></thead>
              <tbody>
                {paidPayments.map((payment) => (
                  <tr key={payment.id} className="border-b">
                    <td className="px-4 py-3">{payment.concept}</td>
                    <td className="px-4 py-3 font-medium">${payment.amount}</td>
                    <td className="px-4 py-3">{fmtDate(payment.paymentDate)}</td>
                    <td className="px-4 py-3">{getStatusBadge(payment.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {payments?.length === 0 && <div className="text-center py-12 text-muted-foreground"><CreditCard className="mx-auto h-12 w-12 mb-3 opacity-50" /><p>No tiene pagos registrados</p></div>}
    </div>
  );
}
