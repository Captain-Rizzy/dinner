import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import AdminDashboard from "@/components/admin/AdminDashboard";
import AdminRegistrations from "@/components/admin/AdminRegistrations";
import AdminPayments from "@/components/admin/AdminPayments";
import AdminSponsorships from "@/components/admin/AdminSponsorships";
import AdminPartnerships from "@/components/admin/AdminPartnerships";
import AdminPackages from "@/components/admin/AdminPackages";
import AdminContent from "@/components/admin/AdminContent";
import AdminEmailComposer from "@/components/admin/AdminEmailComposer";
import AdminGallery from "@/components/admin/AdminGallery";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Heart,
  Handshake,
  Package,
  FileEdit,
  Mail,
  Image,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

type AdminTab =
  | "dashboard"
  | "registrations"
  | "payments"
  | "sponsorships"
  | "partnerships"
  | "packages"
  | "content"
  | "email"
  | "gallery";

const navItems: { id: AdminTab; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "registrations", label: "Registrations", icon: Users },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "sponsorships", label: "Sponsorships", icon: Heart },
  { id: "partnerships", label: "Partnerships", icon: Handshake },
  { id: "packages", label: "Packages", icon: Package },
  { id: "content", label: "Content Editor", icon: FileEdit },
  { id: "email", label: "Email Composer", icon: Mail },
  { id: "gallery", label: "Gallery", icon: Image },
];

export default function Admin() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const logout = trpc.auth.logout.useMutation({
    onSuccess: () => window.location.href = "/",
  });

  useEffect(() => {
    if (!loading && !user) {
      window.location.href = getLoginUrl();
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  if (user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-display text-2xl text-gold mb-2">Access Denied</h2>
          <p className="text-foreground/60 font-body text-sm mb-4">You don't have admin privileges.</p>
          <a href="/" className="text-gold text-sm hover:underline font-body">← Back to Home</a>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard": return <AdminDashboard />;
      case "registrations": return <AdminRegistrations />;
      case "payments": return <AdminPayments />;
      case "sponsorships": return <AdminSponsorships />;
      case "partnerships": return <AdminPartnerships />;
      case "packages": return <AdminPackages />;
      case "content": return <AdminContent />;
      case "email": return <AdminEmailComposer />;
      case "gallery": return <AdminGallery />;
      default: return <AdminDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-navy-card border-r border-border/30 flex flex-col z-50 transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
        {/* Logo */}
        <div className="p-5 border-b border-border/30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center">
              <span className="text-gold text-xs font-bold font-display">GD</span>
            </div>
            <div>
              <p className="text-gold font-display font-semibold text-sm">Gala Dinner</p>
              <p className="text-foreground/40 text-xs font-body">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 overflow-y-auto">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { setActiveTab(id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm mb-1 transition-all duration-200 font-body ${
                activeTab === id
                  ? "bg-gold/10 text-gold border-l-2 border-gold"
                  : "text-foreground/60 hover:text-foreground/90 hover:bg-white/5"
              }`}
            >
              <Icon size={16} className={activeTab === id ? "text-gold" : ""} />
              {label}
              {activeTab === id && <ChevronRight size={12} className="ml-auto text-gold/60" />}
            </button>
          ))}
        </nav>

        {/* User + logout */}
        <div className="p-4 border-t border-border/30">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-full bg-gold/20 flex items-center justify-center text-xs text-gold font-bold">
              {user.name?.[0]?.toUpperCase() ?? "A"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-foreground/80 text-xs font-body truncate">{user.name ?? "Admin"}</p>
              <p className="text-foreground/40 text-xs font-body truncate">{user.email ?? ""}</p>
            </div>
          </div>
          <button
            onClick={() => logout.mutate()}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-foreground/50 hover:text-red-400 hover:bg-red-400/5 transition-all font-body"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-navy-card/80 backdrop-blur-md border-b border-border/30 px-4 py-3 flex items-center justify-between md:hidden">
          <button onClick={() => setSidebarOpen(true)} className="text-foreground/60 hover:text-gold">
            <Menu size={20} />
          </button>
          <span className="font-display text-gold text-sm font-semibold">
            {navItems.find((n) => n.id === activeTab)?.label}
          </span>
          <a href="/" className="text-foreground/40 hover:text-gold text-xs font-body">← Site</a>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
