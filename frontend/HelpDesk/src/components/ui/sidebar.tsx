import {
  BriefcaseBusiness,
  ClipboardList,
  LogOut,
  Menu,
  Plus,
  Users,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import logoIcon from "../../assets/Logo_IconLight.svg";
import { useMe } from "../../hooks/useUser";
import { authService } from "../../services/auth";
import { ProfileModal } from "../profile/profileModal";

type MenuItem = {
  label: string;
  path: string;
  icon: LucideIcon;
};

const adminMenuItems: MenuItem[] = [
  { label: "Chamados", path: "/dashboard", icon: ClipboardList },
  { label: "Técnicos", path: "/tecnicos", icon: Users },
  { label: "Clientes", path: "/clientes", icon: BriefcaseBusiness },
  { label: "Serviços", path: "/servicos", icon: Wrench },
];

const customerMenuItems: MenuItem[] = [
  { label: "Meus chamados", path: "/dashboard", icon: ClipboardList },
  { label: "Criar chamado", path: "/chamados/novo", icon: Plus },
];

const technicalMenuItems: MenuItem[] = [
  { label: "Meus chamados", path: "/dashboard", icon: ClipboardList },
];

const roleLabels: Record<string, string> = {
  ADMIN: "Admin",
  TECHNICAL: "Técnico",
  USER: "Cliente",
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function Sidebar() {
  const navigate = useNavigate();
  const { data: user } = useMe();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const displayName = user?.name ?? "Usuário";
  const displayEmail = user?.email ?? "usuario@helpdesk.com";
  const displayRole = roleLabels[user?.role ?? ""] ?? "Cliente";
  const navigationItems =
    user?.role === "USER"
      ? customerMenuItems
      : user?.role === "TECHNICAL"
        ? technicalMenuItems
        : adminMenuItems;
  const initials = getInitials(displayName) || "US";

  async function handleLogout() {
    await authService.logout();
    navigate("/login", { replace: true });
  }

  return (
    <>
      <aside className="hidden h-dvh w-[220px] shrink-0 flex-col bg-[#141517] text-[#858b99] md:flex">
        <Brand role={displayRole} />
        <Navigation items={navigationItems} />
        <UserFooter
          name={displayName}
          email={displayEmail}
          initials={initials}
          onLogout={handleLogout}
          onProfile={() => setIsProfileOpen(true)}
        />
      </aside>

      <header className="flex h-[66px] shrink-0 items-center bg-[#141517] px-3 text-white md:hidden">
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-md bg-white/[0.04] text-[#a7adba]"
          aria-label="Abrir menu"
        >
          <Menu size={19} />
        </button>

        <div className="ml-3 flex min-w-0 flex-1 items-center gap-2.5">
          <img className="h-8 w-8" src={logoIcon} alt="" />
          <div>
            <strong className="block text-sm font-semibold leading-tight">
              HelpDesk
            </strong>
            <span className="block text-[8px] font-semibold uppercase tracking-[0.12em] text-[#7181e8]">
              {displayRole}
            </span>
          </div>
        </div>

        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3448bd] text-[9px] font-semibold">
          {initials}
        </div>
      </header>

      {isMobileMenuOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/45"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Fechar menu"
          />
          <aside className="relative flex h-full w-[250px] flex-col bg-[#141517] text-[#858b99] shadow-2xl">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-md hover:bg-white/[0.06] hover:text-white"
              aria-label="Fechar menu"
            >
              <X size={18} />
            </button>
            <Brand role={displayRole} />
            <Navigation
              items={navigationItems}
              onNavigate={() => setIsMobileMenuOpen(false)}
            />
            <UserFooter
              name={displayName}
              email={displayEmail}
              initials={initials}
              onLogout={handleLogout}
              onProfile={() => {
                setIsMobileMenuOpen(false);
                setIsProfileOpen(true);
              }}
            />
          </aside>
        </div>
      ) : null}
      {isProfileOpen ? (
        <ProfileModal onClose={() => setIsProfileOpen(false)} />
      ) : null}
    </>
  );
}

function Brand({ role }: { role: string }) {
  return (
    <header className="flex h-[84px] items-center gap-3 border-b border-white/[0.06] px-5">
      <img className="h-9 w-9 shrink-0" src={logoIcon} alt="" />
      <div>
        <strong className="block text-sm font-semibold leading-tight text-white">
          HelpDesk
        </strong>
        <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#7181e8]">
          {role}
        </span>
      </div>
    </header>
  );
}

function Navigation({
  items,
  onNavigate,
}: {
  items: MenuItem[];
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Menu principal">
      {items.map((item) => (
        <SidebarMenuLink
          key={item.path}
          item={item}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  );
}

function UserFooter({
  name,
  email,
  initials,
  onLogout,
  onProfile,
}: {
  name: string;
  email: string;
  initials: string;
  onLogout: () => void;
  onProfile: () => void;
}) {
  return (
    <footer className="flex items-center gap-3 border-t border-white/[0.06] p-4">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#3448bd] text-[10px] font-semibold text-white">
        {initials}
      </div>
      <button
        type="button"
        onClick={onProfile}
        className="min-w-0 flex-1 text-left"
      >
        <p className="truncate text-[11px] font-medium text-white">{name}</p>
        <p className="mt-0.5 truncate text-[9px] text-[#777d89]">{email}</p>
      </button>
      <button
        type="button"
        onClick={onLogout}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-white/[0.06] hover:text-white"
        aria-label="Sair"
        title="Sair"
      >
        <LogOut size={17} />
      </button>
    </footer>
  );
}

function SidebarMenuLink({
  item,
  onNavigate,
}: {
  item: MenuItem;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      end
      onClick={onNavigate}
      className={({ isActive }) =>
        [
          "flex h-10 items-center gap-3 rounded-md px-3 text-xs font-medium transition-colors",
          isActive
            ? "bg-[#3448bd] text-white"
            : "text-[#858b99] hover:bg-white/[0.05] hover:text-white",
        ].join(" ")
      }
    >
      <Icon size={17} />
      <span>{item.label}</span>
    </NavLink>
  );
}
