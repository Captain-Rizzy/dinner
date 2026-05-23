import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle, XCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function AdminPartnerships() {
  const [status, setStatus] = useState("all");
  const [actionDialog, setActionDialog] = useState<{ id: number; action: "approved" | "rejected" } | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const utils = trpc.useUtils();

  const { data, isLoading } = trpc.partnerships.list.useQuery({
    status: status === "all" ? undefined : status,
    limit: 50,
  });

  const updateStatus = trpc.partnerships.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Partnership status updated.");
      utils.partnerships.list.invalidate();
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
          <h1 className="font-display text-2xl text-foreground font-bold">Partnerships</h1>
          <p className="text-foreground/50 text-sm font-body mt-1">{data?.total ?? 0} total requests</p>
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-40 bg-navy-card border-border/50">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-navy-card border-border/50">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-navy-card border border-border/40 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/40">
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Name</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider hidden md:table-cell">Organization</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider hidden lg:table-cell">Email</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider hidden lg:table-cell">Proposal</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-foreground/40 text-xs font-body uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} className="text-center py-10 text-foreground/40 font-body text-sm">Loading...</td></tr>
              ) : data?.rows.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 text-foreground/40 font-body text-sm">No partnership requests</td></tr>
              ) : (
                data?.rows.map((p) => (
                  <tr key={p.id} className="border-b border-border/20 last:border-0 hover:bg-white/2 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-foreground/80 font-body">{p.fullName}</p>
                      <p className="text-foreground/40 text-xs font-body">{p.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-foreground/60 font-body hidden md:table-cell">{p.organization}</td>
                    <td className="px-4 py-3 text-foreground/60 font-body hidden lg:table-cell">{p.email}</td>
                    <td className="px-4 py-3 text-foreground/50 font-body text-xs hidden lg:table-cell max-w-xs truncate">{p.proposal ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-body ${
                        p.status === "approved" ? "bg-green-400/10 text-green-400" :
                        p.status === "rejected" ? "bg-red-400/10 text-red-400" :
                        "bg-yellow-400/10 text-yellow-400"
                      }`}>{p.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      {p.status === "pending" && (
                        <div className="flex gap-2">
                          <button onClick={() => { setActionDialog({ id: p.id, action: "approved" }); setAdminNotes(""); }} className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-green-400/10 text-green-400 hover:bg-green-400/20 transition-colors font-body">
                            <CheckCircle size={12} /> Approve
                          </button>
                          <button onClick={() => { setActionDialog({ id: p.id, action: "rejected" }); setAdminNotes(""); }} className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-red-400/10 text-red-400 hover:bg-red-400/20 transition-colors font-body">
                            <XCircle size={12} /> Reject
                          </button>
                        </div>
                      )}
                      {p.status !== "pending" && <span className="text-foreground/30 text-xs font-body">—</span>}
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
              {actionDialog?.action === "approved" ? "Approve Partnership" : "Reject Partnership"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Admin Notes (optional)</Label>
              <Textarea value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} placeholder="Add notes..." rows={3} className="mt-1 bg-navy border-border/50 focus:border-gold/50 resize-none" />
            </div>
            <div className="flex gap-3">
              <Button onClick={() => updateStatus.mutate({ id: actionDialog!.id, status: actionDialog!.action, adminNotes })} disabled={updateStatus.isPending} className={actionDialog?.action === "approved" ? "bg-green-500 hover:bg-green-600 text-white flex-1" : "bg-red-500 hover:bg-red-600 text-white flex-1"}>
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
