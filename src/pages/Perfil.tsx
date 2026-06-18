import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { UserCircle, Building2, Mail, Phone, User, Shield, Save, CreditCard, CalendarDays } from "lucide-react";

export default function Perfil() {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ name: "", lastName: "", email: "", phone: "" });

  const { data: userData, isLoading } = trpc.user.getById.useQuery({ id: user?.id || 0 }, { enabled: !!user });
  const { data: myDepartment } = trpc.department.myDepartment.useQuery();
  const { data: paymentStats } = trpc.payment.myStats.useQuery();
  const { data: reservationStats } = trpc.reservation.myStats.useQuery();

  const updateUser = trpc.user.update.useMutation({
    onSuccess: () => { utils.user.getById.invalidate(); utils.localAuth.me.invalidate(); setIsEditing(false); toast.success("Perfil actualizado"); },
    onError: (e) => toast.error(e.message),
  });

  useEffect(() => {
    if (userData) {
      setForm({ name: userData.name || "", lastName: userData.lastName || "", email: userData.email || "", phone: userData.phone || "" });
    }
  }, [userData]);

  const handleSave = () => {
    if (!user) return;
    updateUser.mutate({ id: user.id, name: form.name, lastName: form.lastName, email: form.email, phone: form.phone });
  };

  if (isLoading || !userData) return <div className="space-y-4 max-w-2xl"><Skeleton className="h-8 w-48" /><Skeleton className="h-96" /></div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div><h2 className="text-2xl font-bold tracking-tight">Mi Perfil</h2><p className="text-muted-foreground">Informacion personal y de cuenta</p></div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10"><UserCircle className="h-10 w-10 text-primary" /></div>
            <div>
              <CardTitle className="text-xl">{userData.name} {userData.lastName}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="capitalize">{userData.role === "admin" ? "Administrador" : "Residente"}</Badge>
                <Badge variant={userData.status === "active" ? "success" : "destructive"}>{userData.status === "active" ? "Activo" : "Inactivo"}</Badge>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isEditing ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Nombre</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div className="space-y-2"><Label>Apellido</Label><Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>Correo Electronico</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div className="space-y-2"><Label>Telefono</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="flex gap-2 pt-2">
                <Button onClick={handleSave} disabled={updateUser.isPending}><Save className="mr-2 h-4 w-4" />{updateUser.isPending ? "Guardando..." : "Guardar Cambios"}</Button>
                <Button variant="outline" onClick={() => setIsEditing(false)}>Cancelar</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3 py-2 border-b"><User className="h-4 w-4 text-muted-foreground" /><span className="text-sm text-muted-foreground w-32">Usuario:</span><span className="font-medium">{userData.username}</span></div>
              <div className="flex items-center gap-3 py-2 border-b"><Mail className="h-4 w-4 text-muted-foreground" /><span className="text-sm text-muted-foreground w-32">Correo:</span><span className="font-medium">{userData.email}</span></div>
              <div className="flex items-center gap-3 py-2 border-b"><Phone className="h-4 w-4 text-muted-foreground" /><span className="text-sm text-muted-foreground w-32">Telefono:</span><span className="font-medium">{userData.phone || "No registrado"}</span></div>
              <div className="flex items-center gap-3 py-2"><Shield className="h-4 w-4 text-muted-foreground" /><span className="text-sm text-muted-foreground w-32">Rol:</span><span className="font-medium capitalize">{userData.role === "admin" ? "Administrador" : "Residente"}</span></div>
              <Button variant="outline" className="mt-4" onClick={() => setIsEditing(true)}>Editar Perfil</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {myDepartment && (
        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Building2 className="h-5 w-5 text-primary" />Mi Departamento</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3 py-2 border-b"><span className="text-sm text-muted-foreground w-32">Numero:</span><span className="font-medium text-lg">{myDepartment.number}</span></div>
            <div className="flex items-center gap-3 py-2 border-b"><span className="text-sm text-muted-foreground w-32">Piso:</span><span className="font-medium">{myDepartment.floor}</span></div>
            {myDepartment.description && <div className="flex items-center gap-3 py-2"><span className="text-sm text-muted-foreground w-32">Descripcion:</span><span className="font-medium">{myDepartment.description}</span></div>}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Card><CardContent className="p-4 flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100"><CreditCard className="h-5 w-5 text-amber-600" /></div><div><p className="text-sm text-muted-foreground">Pagos Pendientes</p><p className="text-lg font-bold">{paymentStats ? paymentStats.pending + paymentStats.overdue : 0}</p></div></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100"><CalendarDays className="h-5 w-5 text-emerald-600" /></div><div><p className="text-sm text-muted-foreground">Reservas Activas</p><p className="text-lg font-bold">{reservationStats?.active || 0}</p></div></CardContent></Card>
      </div>
    </div>
  );
}
