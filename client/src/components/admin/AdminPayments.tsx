import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle, XCircle, Mail, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function AdminPayments() {
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);
  const [confirmDialog, setConfirmDialog] = useState<{ id: number; action: "verify" | "reject" } | null>(null);
  const [sendEmailOnVerify, setSendEmailOnVerify] = useState(true);
  const limit = 20;

  const utils = trpc.useUtils();

  const { data, isLoading } = trpc.payments.list.useQuery({
    search: search || undefined,
    status: status === "all" ? undefined : status,
    limit,
    offset: page * limit,
  });

  const verify = trpc.payments.verify.useMutation({
    onSuccess: () => {
      toast.success("Payment verified! Confirmation email sent to registrant.");
      utils.payments.list.invalidate();
      utils.admin.getStats.invalidate();
      setConfirmDialog(null);
    },
    onError: (err) => toast.error(err.message || "Verification failed"),
  });

  const reject = trpc.payments.reject.useMutation({
    onSuccess: () => {
      toast.success("Payment rejected.");
      utils.payments.list.invalidate();
      setConfirmDialog(null);
    },
    onError: (err) => toast.error(err.message || "Rejection failed"),
  });

  const handleConfirm = () => {
    if (!confirmDialog) return;
    if (confirmDialog.action === "verify") {
      verify.mutate({ paymentId: confirmDialog.id, sendEmail: sendEmailOnVerify });
    } else {
      reject.mutate({ paymentId: confirmDialog.id });
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(0);
  };

  const totalPages = Math.ceil((data?.total ?? 0) / limit);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl text-foreground font-bold">Payments</h1>
        <p className="text-foreground/50 text-sm font-body mt-1">Verify and manage all payment submissions</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by booking code or transaction ref..."
            className="bg-navy-card border-border/50 focus:border-gold/50"
          />
          <Button type="submit" className="bg-gold text-navy hover:bg-gold-light px-4">
            <Search size={14} />
          </Button>
        </form>
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(0); }}>
          <SelectTrigger className="w-40 bg-navy-card border-border/50">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-navy-card border-border/50">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="verified">Verified</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-navy-card border border-border/40 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/40">
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Booking Code</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Amount</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider hidden md:table-cell">Method</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider hidden md:table-cell">Ref</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider hidden lg:table-cell">Email Sent</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} className="text-center py-10 text-foreground/40 font-body text-sm">Loading...</td></tr>
              ) : data?.rows.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-foreground/40 font-body text-sm">No payments found</td></tr>
              ) : (
                data?.rows.map((p) => (
                  <tr key={p.id} className="border-b border-border/20 last:border-0 hover:bg-white/2 transition-colors">
                    <td className="px-4 py-3 font-mono text-gold text-xs">{p.bookingCode}</td>
                    <td className="px-4 py-3 text-foreground/80 font-body font-semibold">KES {parseFloat(String(p.amount)).toLocaleString()}</td>
                    <td className="px-4 py-3 text-foreground/60 font-body hidden md:table-cell">{p.paymentMethod}</td>
                    <td className="px-4 py-3 text-foreground/60 font-body text-xs hidden md:table-cell">{p.transactionRef ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-body ${
                        p.status === "verified" ? "bg-green-400/10 text-green-400" :
                        p.status === "rejected" ? "bg-red-400/10 text-red-400" :
                        "bg-yellow-400/10 text-yellow-400"
                      }`}>{p.status}</span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      {p.emailSent ? (
                        <span className="flex items-center gap-1 text-green-400 text-xs font-body"><Mail size={12} /> Sent</span>
                      ) : (
                        <span className="text-foreground/30 text-xs font-body">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {p.status === "pending" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => setConfirmDialog({ id: p.id, action: "verify" })}
                            className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-green-400/10 text-green-400 hover:bg-green-400/20 transition-colors font-body"
                          >
                            <CheckCircle size={12} /> Verify
                          </button>
                          <button
                            onClick={() => setConfirmDialog({ id: p.id, action: "reject" })}
                            className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-red-400/10 text-red-400 hover:bg-red-400/20 transition-colors font-body"
                          >
                            <XCircle size={12} /> Reject
                          </button>
                        </div>
                      )}
                      {p.status !== "pending" && (
                        <span className="text-foreground/30 text-xs font-body">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border/30">
            <p className="text-foreground/40 text-xs font-body">Page {page + 1} of {totalPages}</p>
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

      {/* Confirm dialog */}
      <Dialog open={!!confirmDialog} onOpenChange={(open) => !open && setConfirmDialog(null)}>
        <DialogContent className="bg-navy-card border-border/50 max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display text-lg text-foreground">
              {confirmDialog?.action === "verify" ? "Verify Payment" : "Reject Payment"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {confirmDialog?.action === "verify" && (
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendEmailOnVerify}
                  onChange={(e) => setSendEmailOnVerify(e.target.checked)}
                  className="w-4 h-4 accent-gold"
                />
                <span className="text-sm text-foreground/70 font-body">Send confirmation email to registrant</span>
              </label>
            )}
            <p className="text-foreground/60 text-sm font-body">
              {confirmDialog?.action === "verify"
                ? "This will mark the payment as verified and update the registration to confirmed."
                : "This will mark the payment as rejected. The registrant will not be notified automatically."}
            </p>
            <div className="flex gap-3">
              <Button
                onClick={handleConfirm}
                disabled={verify.isPending || reject.isPending}
                className={confirmDialog?.action === "verify" ? "bg-green-500 hover:bg-green-600 text-white flex-1" : "bg-red-500 hover:bg-red-600 text-white flex-1"}
              >
                {verify.isPending || reject.isPending ? "Processing..." : confirmDialog?.action === "verify" ? "Confirm Verify" : "Confirm Reject"}
              </Button>
              <Button variant="outline" onClick={() => setConfirmDialog(null)} className="border-border/50 text-foreground/60 flex-1">
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
