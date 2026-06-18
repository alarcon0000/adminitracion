import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  Building2,
  CreditCard,
  CalendarDays,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { Link } from "react-router-dom";

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  href,
  variant = "default",
}: {
  title: string;
  value: string | number;
  description?: string;
  icon: React.ElementType;
  href?: string;
  variant?: "default" | "success" | "warning" | "danger";
}) {
  const variantStyles = {
    default: "bg-card",
    success: "bg-emerald-50 border-emerald-200",
    warning: "bg-amber-50 border-amber-200",
    danger: "bg-red-50 border-red-200",
  };

  const iconStyles = {
    default: "text-primary",
    success: "text-emerald-600",
    warning: "text-amber-600",
    danger: "text-red-600",
  };

  const content = (
    <Card className={`${variantStyles[variant]} transition-shadow hover:shadow-md ${href ? "cursor-pointer" : ""}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${iconStyles[variant]}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>
    </Card>
  );

  if (href) return <Link to={href}>{content}</Link>;
  return content;
}

function AdminDashboard() {
  const { data: stats, isLoading } = trpc.dashboard.adminStats.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">Resumen general del condominio</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Panel de Administracion</h2>
        <p className="text-muted-foreground">Resumen general del condominio</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Residentes" value={stats.users.residents} description={`${stats.users.active} usuarios activos`} icon={Users} href="/usuarios" />
        <StatCard title="Departamentos" value={stats.departments.occupied} description={`${stats.departments.vacant} departamentos vacantes de ${stats.departments.total}`} icon={Building2} href="/departamentos" variant="success" />
        <StatCard title="Pagos Pendientes" value={stats.payments.pending + stats.payments.overdue} description={`$${stats.payments.totalPendingAmount} en total`} icon={CreditCard} href="/pagos" variant="warning" />
        <StatCard title="Reservas Activas" value={stats.reservations.active} description={`${stats.reservations.total} reservas en total`} icon={CalendarDays} href="/reservas" variant="success" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-500" />
              Pagos al Dia
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600">{stats.payments.paid}</div>
            <p className="text-sm text-muted-foreground mt-1">Pagos completados este periodo</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Pagos Vencidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600">{stats.payments.overdue}</div>
            <p className="text-sm text-muted-foreground mt-1">Requieren atencion inmediata</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              Ocupacion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stats.departments.total > 0
                ? Math.round((stats.departments.occupied / stats.departments.total) * 100)
                : 0}
              %
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {stats.departments.occupied} de {stats.departments.total} departamentos ocupados
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ResidentDashboard() {
  const { data: stats, isLoading } = trpc.dashboard.residentStats.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Mi Dashboard</h2>
        <p className="text-muted-foreground">Resumen de su cuenta y actividades</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Mi Departamento" value={stats.department?.number || "Sin asignar"} description={stats.department ? `Piso ${stats.department.floor}` : "Contacte al administrador"} icon={Building2} href="/perfil" variant="success" />
        <StatCard title="Pagos Pendientes" value={stats.payments.pending + stats.payments.overdue} description={`$${stats.payments.totalPending} en total pendiente`} icon={CreditCard} href="/mis-pagos" variant={stats.payments.overdue > 0 ? "danger" : stats.payments.pending > 0 ? "warning" : "success"} />
        <StatCard title="Mis Reservas" value={stats.reservations.active} description="Reservas activas" icon={CalendarDays} href="/mis-reservas" variant="success" />
      </div>

      {stats.payments.overdue > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <div className="flex items-center gap-2 text-red-700">
            <AlertTriangle className="h-5 w-5" />
            <h3 className="font-semibold">Tiene pagos vencidos</h3>
          </div>
          <p className="mt-1 text-sm text-red-600">
            Tiene {stats.payments.overdue} pago(s) vencido(s). Por favor regularice su situacion lo antes posible.
          </p>
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { isAdmin } = useAuth();
  return isAdmin ? <AdminDashboard /> : <ResidentDashboard />;
}
