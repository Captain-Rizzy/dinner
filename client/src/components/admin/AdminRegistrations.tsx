import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Search, Download, ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AdminRegistrations() {
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);
  const limit = 20;

  const { data, isLoading, refetch } = trpc.registrations.list.useQuery({
    search: search || undefined,
    status: status === "all" ? undefined : status,
    limit,
    offset: page * limit,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(0);
  };

  const exportCSV = () => {
    if (!data?.rows) return;
    const headers = ["Booking Code", "Full Name", "Email", "Phone", "Package", "Amount Due", "Installment %", "Status", "Registered At"];
    const rows = data.rows.map((r) => [
      r.bookingCode, r.fullName, r.email, r.phone, r.packageName,
      parseFloat(String(r.amountDue)).toFixed(2), r.installmentPercent, r.status,
      new Date(r.createdAt).toLocaleString(),
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `registrations-${Date.now()}.csv`;
    a.click();
  };

  const totalPages = Math.ceil((data?.total ?? 0) / limit);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl text-foreground font-bold">Registrations</h1>
          <p className="text-foreground/50 text-sm font-body mt-1">{data?.total ?? 0} total registrations</p>
        </div>
        <Button onClick={exportCSV} variant="outline" className="border-gold/30 text-gold hover:bg-gold/10 text-sm gap-2">
          <Download size={14} /> Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, email, booking code..."
            className="bg-navy-card border-border/50 focus:border-gold/50"
          />
          <Button type="submit" className="bg-gold text-navy hover:bg-gold-light px-4">
            <Search size={14} />
          </Button>
        </form>
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(0); }}>
          <SelectTrigger className="w-40 bg-navy-card border-border/50">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="bg-navy-card border-border/50">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-navy-card border border-border/40 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/40">
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Booking Code</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Name</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider hidden md:table-cell">Email</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider hidden lg:table-cell">Package</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Amount</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider hidden lg:table-cell">Date</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} className="text-center py-10 text-foreground/40 font-body text-sm">Loading...</td></tr>
              ) : data?.rows.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-foreground/40 font-body text-sm">No registrations found</td></tr>
              ) : (
                data?.rows.map((reg) => (
                  <tr key={reg.id} className="border-b border-border/20 last:border-0 hover:bg-white/2 transition-colors">
                    <td className="px-4 py-3 font-mono text-gold text-xs">{reg.bookingCode}</td>
                    <td className="px-4 py-3">
                      <p className="text-foreground/80 font-body">{reg.fullName}</p>
                      <p className="text-foreground/40 text-xs font-body md:hidden">{reg.email}</p>
                    </td>
                    <td className="px-4 py-3 text-foreground/60 font-body hidden md:table-cell">{reg.email}</td>
                    <td className="px-4 py-3 text-foreground/60 font-body hidden lg:table-cell">{reg.packageName}</td>
                    <td className="px-4 py-3 text-foreground/80 font-body">KES {parseFloat(String(reg.amountDue)).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-body ${
                        reg.status === "confirmed" ? "bg-green-400/10 text-green-400" :
                        reg.status === "cancelled" ? "bg-red-400/10 text-red-400" :
                        "bg-yellow-400/10 text-yellow-400"
                      }`}>{reg.status}</span>
                    </td>
                    <td className="px-4 py-3 text-foreground/40 font-body text-xs hidden lg:table-cell">
                      {new Date(reg.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border/30">
            <p className="text-foreground/40 text-xs font-body">
              Page {page + 1} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="border-border/50 text-foreground/60 hover:text-gold hover:border-gold/40">
                <ChevronLeft size={14} />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="border-border/50 text-foreground/60 hover:text-gold hover:border-gold/40">
                <ChevronRight size={14} />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
