import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Building2,
  CreditCard,
  CalendarDays,
  MapPin,
  Menu,
  LogOut,
  UserCircle,
  ChevronRight,
} from "lucide-react";

function SidebarItem({
  to,
  icon: Icon,
  label,
  active,
}: {
  to: string;
  icon: React.ElementType;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-foreground"
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
      {active && <ChevronRight className="ml-auto h-4 w-4" />}
    </Link>
  );
}

function SidebarContent() {
  const location = useLocation();
  const { isAdmin } = useAuth();
  const isActive = (path: string) => location.pathname === path;

  const adminLinks = [
    { to: "/", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/usuarios", icon: Users, label: "Usuarios" },
    { to: "/departamentos", icon: Building2, label: "Departamentos" },
    { to: "/pagos", icon: CreditCard, label: "Pagos" },
    { to: "/areas-sociales", icon: MapPin, label: "Areas Sociales" },
    { to: "/reservas", icon: CalendarDays, label: "Reservas" },
  ];

  const residentLinks = [
    { to: "/", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/mis-pagos", icon: CreditCard, label: "Mis Pagos" },
    { to: "/mis-reservas", icon: CalendarDays, label: "Mis Reservas" },
    { to: "/perfil", icon: UserCircle, label: "Mi Perfil" },
  ];

  const links = isAdmin ? adminLinks : residentLinks;

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b px-6">
        <Building2 className="mr-2 h-5 w-5 text-primary" />
        <span className="text-lg font-bold tracking-tight">
          Condominios
        </span>
      </div>
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="flex flex-col gap-1">
          {links.map((link) => (
            <SidebarItem
              key={link.to}
              {...link}
              active={isActive(link.to)}
            />
          ))}
        </nav>
      </ScrollArea>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { user, logout, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex h-screen bg-muted/30">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 border-r bg-background lg:flex lg:flex-col">
        <SidebarContent />
        <div className="border-t p-4">
          <div className="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-2">
            <UserCircle className="h-8 w-8 text-muted-foreground" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {user?.name} {user?.lastName}
              </p>
              <p className="text-xs text-muted-foreground capitalize">
                {isAdmin ? "Administrador" : "Residente"}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={logout}
              title="Cerrar sesion"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild className="lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-3 left-3 z-50"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <div className="flex h-full flex-col">
            <div className="flex h-16 items-center border-b px-6">
              <Building2 className="mr-2 h-5 w-5 text-primary" />
              <span className="text-lg font-bold">Condominios</span>
            </div>
            <ScrollArea className="flex-1 px-3 py-4">
              <nav className="flex flex-col gap-1">
                {(isAdmin
                  ? [
                      { to: "/", icon: LayoutDashboard, label: "Dashboard" },
                      { to: "/usuarios", icon: Users, label: "Usuarios" },
                      { to: "/departamentos", icon: Building2, label: "Departamentos" },
                      { to: "/pagos", icon: CreditCard, label: "Pagos" },
                      { to: "/areas-sociales", icon: MapPin, label: "Areas Sociales" },
                      { to: "/reservas", icon: CalendarDays, label: "Reservas" },
                    ]
                  : [
                      { to: "/", icon: LayoutDashboard, label: "Dashboard" },
                      { to: "/mis-pagos", icon: CreditCard, label: "Mis Pagos" },
                      { to: "/mis-reservas", icon: CalendarDays, label: "Mis Reservas" },
                      { to: "/perfil", icon: UserCircle, label: "Mi Perfil" },
                    ]
                ).map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      location.pathname === link.to
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    <link.icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                ))}
              </nav>
            </ScrollArea>
            <div className="border-t p-4">
              <div className="flex items-center gap-3">
                <UserCircle className="h-8 w-8 text-muted-foreground" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {user?.name} {user?.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {isAdmin ? "Administrador" : "Residente"}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={logout}
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b bg-background px-4 lg:px-8">
          <div className="lg:hidden w-10" />
          <h1 className="text-lg font-semibold lg:text-xl">
            Sistema de Administracion
          </h1>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {user?.email}
            </span>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
