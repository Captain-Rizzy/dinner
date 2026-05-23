import { trpc } from "@/lib/trpc";
import { Users, CreditCard, CheckCircle, Clock, Heart, Handshake, TrendingUp, DollarSign } from "lucide-react";

function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}) {
  return (
    <div className="bg-navy-card border border-border/40 rounded-2xl p-5">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={18} />
        </div>
      </div>
      <p className="text-3xl font-display font-bold text-foreground mb-1">{value}</p>
      <p className="text-foreground/60 text-sm font-body">{label}</p>
      {sub && <p className="text-foreground/40 text-xs font-body mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const { data: stats, isLoading } = trpc.admin.getStats.useQuery();
  const { data: recentRegs } = trpc.registrations.list.useQuery({ limit: 5, offset: 0 });
  const { data: recentPayments } = trpc.payments.list.useQuery({ limit: 5, offset: 0 });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-foreground font-bold">Dashboard</h1>
        <p className="text-foreground/50 text-sm font-body mt-1">Live overview of your event</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Total Registrations"
          value={stats?.totalRegistrations ?? 0}
          sub={`${stats?.confirmedRegistrations ?? 0} confirmed`}
          color="bg-blue-500/10 text-blue-400"
        />
        <StatCard
          icon={DollarSign}
          label="Total Revenue"
          value={`KES ${(stats?.totalRevenue ?? 0).toLocaleString()}`}
          sub="Verified payments"
          color="bg-gold/10 text-gold"
        />
        <StatCard
          icon={Clock}
          label="Pending Payments"
          value={stats?.pendingPayments ?? 0}
          sub="Awaiting verification"
          color="bg-yellow-500/10 text-yellow-400"
        />
        <StatCard
          icon={Heart}
          label="Sponsorship Requests"
          value={stats?.pendingSponsorships ?? 0}
          sub={`${stats?.pendingPartnerships ?? 0} partnership requests`}
          color="bg-pink-500/10 text-pink-400"
        />
      </div>

      {/* Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent registrations */}
        <div className="bg-navy-card border border-border/40 rounded-2xl p-5">
          <h3 className="font-display text-base font-semibold text-foreground mb-4">Recent Registrations</h3>
          {recentRegs?.rows.length === 0 ? (
            <p className="text-foreground/40 text-sm font-body text-center py-6">No registrations yet</p>
          ) : (
            <div className="space-y-3">
              {recentRegs?.rows.map((reg) => (
                <div key={reg.id} className="flex items-center justify-between py-2 border-b border-border/20 last:border-0">
                  <div>
                    <p className="text-foreground/80 text-sm font-body">{reg.fullName}</p>
                    <p className="text-foreground/40 text-xs font-body">{reg.packageName} · {reg.bookingCode}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-body ${
                    reg.status === "confirmed" ? "bg-green-400/10 text-green-400" :
                    reg.status === "cancelled" ? "bg-red-400/10 text-red-400" :
                    "bg-yellow-400/10 text-yellow-400"
                  }`}>{reg.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent payments */}
        <div className="bg-navy-card border border-border/40 rounded-2xl p-5">
          <h3 className="font-display text-base font-semibold text-foreground mb-4">Recent Payments</h3>
          {recentPayments?.rows.length === 0 ? (
            <p className="text-foreground/40 text-sm font-body text-center py-6">No payments yet</p>
          ) : (
            <div className="space-y-3">
              {recentPayments?.rows.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-border/20 last:border-0">
                  <div>
                    <p className="text-foreground/80 text-sm font-body">{p.bookingCode}</p>
                    <p className="text-foreground/40 text-xs font-body">{p.paymentMethod} {p.transactionRef ? `· ${p.transactionRef}` : ""}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gold text-sm font-body font-semibold">KES {parseFloat(String(p.amount)).toLocaleString()}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-body ${
                      p.status === "verified" ? "bg-green-400/10 text-green-400" :
                      p.status === "rejected" ? "bg-red-400/10 text-red-400" :
                      "bg-yellow-400/10 text-yellow-400"
                    }`}>{p.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
