import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle, XCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function AdminSponsorships() {
  const [status, setStatus] = useState("all");
  const [actionDialog, setActionDialog] = useState<{ id: number; action: "confirmed" | "rejected" } | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const utils = trpc.useUtils();

  const { data, isLoading } = trpc.sponsorships.list.useQuery({
    status: status === "all" ? undefined : status,
    limit: 50,
  });

  const updateStatus = trpc.sponsorships.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Sponsorship status updated.");
      utils.sponsorships.list.invalidate();
      utils.admin.getStats.invalidate();
      setActionDialog(null);
      setAdminNotes("");
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl text-foreground font-bold">Sponsorships</h1>
          <p className="text-foreground/50 text-sm font-body mt-1">{data?.total ?? 0} total requests</p>
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-40 bg-navy-card border-border/50">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-navy-card border-border/50">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-navy-card border border-border/40 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/40">
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Sponsor</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider hidden md:table-cell">Phone</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Students</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Level</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Amount</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} className="text-center py-10 text-foreground/40 font-body text-sm">Loading...</td></tr>
              ) : data?.rows.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-foreground/40 font-body text-sm">No sponsorship requests</td></tr>
              ) : (
                data?.rows.map((s) => (
                  <tr key={s.id} className="border-b border-border/20 last:border-0 hover:bg-white/2 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-foreground/80 font-body">{s.sponsorName}</p>
                      {s.sponsorEmail && <p className="text-foreground/40 text-xs font-body">{s.sponsorEmail}</p>}
                    </td>
                    <td className="px-4 py-3 text-foreground/60 font-body hidden md:table-cell">{s.sponsorPhone}</td>
                    <td className="px-4 py-3 text-foreground/80 font-body text-center">{s.numberOfStudents}</td>
                    <td className="px-4 py-3 text-gold font-body font-semibold">{s.sponsorshipLevel}%</td>
                    <td className="px-4 py-3 text-foreground/80 font-body">KES {parseFloat(String(s.totalAmount)).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-body ${
                        s.status === "confirmed" ? "bg-green-400/10 text-green-400" :
                        s.status === "rejected" ? "bg-red-400/10 text-red-400" :
                        "bg-yellow-400/10 text-yellow-400"
                      }`}>{s.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      {s.status === "pending" && (
                        <div className="flex gap-2">
                          <button onClick={() => { setActionDialog({ id: s.id, action: "confirmed" }); setAdminNotes(""); }} className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-green-400/10 text-green-400 hover:bg-green-400/20 transition-colors font-body">
                            <CheckCircle size={12} /> Confirm
                          </button>
                          <button onClick={() => { setActionDialog({ id: s.id, action: "rejected" }); setAdminNotes(""); }} className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-red-400/10 text-red-400 hover:bg-red-400/20 transition-colors font-body">
                            <XCircle size={12} /> Reject
                          </button>
                        </div>
                      )}
                      {s.status !== "pending" && <span className="text-foreground/30 text-xs font-body">—</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={!!actionDialog} onOpenChange={(open) => !open && setActionDialog(null)}>
        <DialogContent className="bg-navy-card border-border/50 max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display text-lg text-foreground">
              {actionDialog?.action === "confirmed" ? "Confirm Sponsorship" : "Reject Sponsorship"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Admin Notes (optional)</Label>
              <Textarea value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} placeholder="Add notes..." rows={3} className="mt-1 bg-navy border-border/50 focus:border-gold/50 resize-none" />
            </div>
            <div className="flex gap-3">
              <Button onClick={() => updateStatus.mutate({ id: actionDialog!.id, status: actionDialog!.action, adminNotes })} disabled={updateStatus.isPending} className={actionDialog?.action === "confirmed" ? "bg-green-500 hover:bg-green-600 text-white flex-1" : "bg-red-500 hover:bg-red-600 text-white flex-1"}>
                {updateStatus.isPending ? "Processing..." : "Confirm"}
              </Button>
              <Button variant="outline" onClick={() => setActionDialog(null)} className="border-border/50 text-foreground/60 flex-1">Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
