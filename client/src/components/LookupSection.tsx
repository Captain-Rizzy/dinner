import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Search, CheckCircle, Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const statusConfig = {
  pending: { icon: Clock, color: "text-yellow-400", bg: "bg-yellow-400/10", label: "Pending Payment" },
  confirmed: { icon: CheckCircle, color: "text-green-400", bg: "bg-green-400/10", label: "Confirmed" },
  cancelled: { icon: XCircle, color: "text-red-400", bg: "bg-red-400/10", label: "Cancelled" },
};

export default function LookupSection() {
  const [query, setQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading, isFetching } = trpc.registrations.lookup.useQuery(
    { query: searchQuery },
    { enabled: searchQuery.length > 0 }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(query.trim());
  };

  return (
    <section className="py-20 bg-gradient-to-b from-navy-light to-navy">
      <div className="container max-w-xl">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.3em] text-gold/60 mb-3 font-body">Find Your Booking</p>
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-foreground mb-4">Booking Lookup</h2>
          <div className="gold-divider w-24 mx-auto mb-4" />
          <p className="text-foreground/60 font-body text-sm">Enter your booking code or email address</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-3 mb-8">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Booking code or email address..."
            className="bg-navy-card border-border/50 focus:border-gold/50 flex-1"
          />
          <Button type="submit" disabled={!query.trim() || isLoading || isFetching} className="bg-gold text-navy hover:bg-gold-light px-6">
            <Search size={16} />
          </Button>
        </form>

        {(isLoading || isFetching) && (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin mx-auto" />
          </div>
        )}

        {searchQuery && !isLoading && !isFetching && data === null && (
          <div className="text-center py-8 bg-navy-card border border-border/40 rounded-2xl">
            <p className="text-foreground/50 font-body text-sm">No booking found for "<span className="text-foreground/70">{searchQuery}</span>"</p>
          </div>
        )}

        {data && data.registration && (
          <div className="bg-navy-card border border-gold/20 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl text-foreground">{data.registration.fullName}</h3>
              {(() => {
                const s = statusConfig[data.registration.status];
                const Icon = s.icon;
                return (
                  <span className={`flex items-center gap-1.5 text-xs px-3 py-1 rounded-full ${s.bg} ${s.color} font-body`}>
                    <Icon size={12} />
                    {s.label}
                  </span>
                );
              })()}
            </div>

            <div className="gold-divider" />

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-foreground/40 text-xs font-body uppercase tracking-wider">Booking Code</p>
                <p className="text-gold font-mono font-bold mt-0.5">{data.registration.bookingCode}</p>
              </div>
              <div>
                <p className="text-foreground/40 text-xs font-body uppercase tracking-wider">Package</p>
                <p className="text-foreground/80 font-body mt-0.5">{data.registration.packageName}</p>
              </div>
              <div>
                <p className="text-foreground/40 text-xs font-body uppercase tracking-wider">Amount Due</p>
                <p className="text-foreground/80 font-body mt-0.5">KES {parseFloat(String(data.registration.amountDue)).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-foreground/40 text-xs font-body uppercase tracking-wider">Seats</p>
                <p className="text-foreground/80 font-body mt-0.5">{data.registration.seats}</p>
              </div>
              <div>
                <p className="text-foreground/40 text-xs font-body uppercase tracking-wider">Registered</p>
                <p className="text-foreground/80 font-body mt-0.5">{new Date(data.registration.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-foreground/40 text-xs font-body uppercase tracking-wider">Payment</p>
                <p className="text-foreground/80 font-body mt-0.5">{data.registration.installmentPercent}% installment</p>
              </div>
            </div>

            {data.payments && data.payments.length > 0 && (
              <>
                <div className="gold-divider" />
                <div>
                  <p className="text-foreground/40 text-xs font-body uppercase tracking-wider mb-2">Payment History</p>
                  {data.payments.map((p) => (
                    <div key={p.id} className="flex items-center justify-between text-sm py-1.5 border-b border-border/20 last:border-0">
                      <span className="text-foreground/60 font-body">KES {parseFloat(String(p.amount)).toLocaleString()}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-body ${
                        p.status === "verified" ? "bg-green-400/10 text-green-400" :
                        p.status === "rejected" ? "bg-red-400/10 text-red-400" :
                        "bg-yellow-400/10 text-yellow-400"
                      }`}>{p.status}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
