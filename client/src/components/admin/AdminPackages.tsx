import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Edit2, Trash2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";

interface PackageForm {
  name: string;
  price: string;
  seats: string;
  features: string[];
  allowInstallments: boolean;
  isActive: boolean;
  sortOrder: string;
}

const emptyForm: PackageForm = {
  name: "",
  price: "",
  seats: "1",
  features: [""],
  allowInstallments: true,
  isActive: true,
  sortOrder: "0",
};

export default function AdminPackages() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PackageForm>(emptyForm);
  const utils = trpc.useUtils();

  const { data: packages, isLoading } = trpc.packages.listAll.useQuery();

  const create = trpc.packages.create.useMutation({
    onSuccess: () => {
      toast.success("Package created!");
      utils.packages.listAll.invalidate();
      utils.packages.list.invalidate();
      setDialogOpen(false);
      setForm(emptyForm);
    },
    onError: (err) => toast.error(err.message),
  });

  const update = trpc.packages.update.useMutation({
    onSuccess: () => {
      toast.success("Package updated!");
      utils.packages.listAll.invalidate();
      utils.packages.list.invalidate();
      setDialogOpen(false);
      setEditingId(null);
      setForm(emptyForm);
    },
    onError: (err) => toast.error(err.message),
  });

  const del = trpc.packages.delete.useMutation({
    onSuccess: () => {
      toast.success("Package deleted.");
      utils.packages.listAll.invalidate();
      utils.packages.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (pkg: any) => {
    setEditingId(pkg.id);
    setForm({
      name: pkg.name,
      price: String(parseFloat(String(pkg.price))),
      seats: String(pkg.seats),
      features: (pkg.features as string[]).length > 0 ? pkg.features as string[] : [""],
      allowInstallments: pkg.allowInstallments,
      isActive: pkg.isActive,
      sortOrder: String(pkg.sortOrder),
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanFeatures = form.features.filter((f) => f.trim().length > 0);
    const payload = {
      name: form.name,
      price: parseFloat(form.price),
      seats: parseInt(form.seats),
      features: cleanFeatures,
      allowInstallments: form.allowInstallments,
      isActive: form.isActive,
      sortOrder: parseInt(form.sortOrder) || 0,
    };
    if (editingId !== null) {
      update.mutate({ id: editingId, ...payload });
    } else {
      create.mutate(payload);
    }
  };

  const addFeature = () => setForm({ ...form, features: [...form.features, ""] });
  const removeFeature = (i: number) => setForm({ ...form, features: form.features.filter((_, fi) => fi !== i) });
  const updateFeature = (i: number, val: string) => {
    const f = [...form.features];
    f[i] = val;
    setForm({ ...form, features: f });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl text-foreground font-bold">Ticket Packages</h1>
          <p className="text-foreground/50 text-sm font-body mt-1">Manage packages, prices, and installment options</p>
        </div>
        <Button onClick={openCreate} className="bg-gold text-navy hover:bg-gold-light gap-2 text-sm">
          <Plus size={14} /> New Package
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {packages?.map((pkg) => (
            <div key={pkg.id} className={`bg-navy-card border rounded-2xl p-5 ${pkg.isActive ? "border-border/40" : "border-border/20 opacity-60"}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">{pkg.name}</h3>
                  <p className="text-gold font-bold text-xl font-display">KES {parseFloat(String(pkg.price)).toLocaleString()}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(pkg)} className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-foreground/50 hover:text-gold hover:bg-gold/10 transition-colors">
                    <Edit2 size={13} />
                  </button>
                  <button onClick={() => del.mutate({ id: pkg.id })} className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-foreground/50 hover:text-red-400 hover:bg-red-400/10 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-foreground/50 font-body mb-3">
                <span>{pkg.seats} seat{pkg.seats > 1 ? "s" : ""}</span>
                <span>·</span>
                <span className={pkg.allowInstallments ? "text-green-400" : "text-foreground/30"}>
                  {pkg.allowInstallments ? "Installments ✓" : "Full payment only"}
                </span>
                <span>·</span>
                <span className={pkg.isActive ? "text-green-400" : "text-red-400"}>{pkg.isActive ? "Active" : "Inactive"}</span>
              </div>

              <ul className="space-y-1">
                {(pkg.features as string[]).slice(0, 4).map((f, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-xs text-foreground/60 font-body">
                    <Check size={11} className="text-gold mt-0.5 shrink-0" />
                    {f}
                  </li>
                ))}
                {(pkg.features as string[]).length > 4 && (
                  <li className="text-xs text-foreground/40 font-body pl-4">+{(pkg.features as string[]).length - 4} more</li>
                )}
              </ul>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) { setDialogOpen(false); setEditingId(null); setForm(emptyForm); } }}>
        <DialogContent className="bg-navy-card border-border/50 max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-foreground">{editingId !== null ? "Edit Package" : "New Package"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Package Name *</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. VIP Member" required className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
              </div>
              <div>
                <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Price (KES) *</Label>
                <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="5000" required min={1} className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
              </div>
              <div>
                <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Seats *</Label>
                <Input type="number" value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} placeholder="1" required min={1} className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
              </div>
              <div>
                <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Sort Order</Label>
                <Input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} placeholder="0" className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Features</Label>
                <button type="button" onClick={addFeature} className="text-xs text-gold hover:text-gold-light font-body">+ Add feature</button>
              </div>
              <div className="space-y-2">
                {form.features.map((f, i) => (
                  <div key={i} className="flex gap-2">
                    <Input value={f} onChange={(e) => updateFeature(i, e.target.value)} placeholder={`Feature ${i + 1}`} className="bg-navy border-border/50 focus:border-gold/50" />
                    {form.features.length > 1 && (
                      <button type="button" onClick={() => removeFeature(i)} className="w-9 h-9 rounded-lg bg-red-400/10 text-red-400 hover:bg-red-400/20 flex items-center justify-center shrink-0">
                        <X size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <Switch checked={form.allowInstallments} onCheckedChange={(v) => setForm({ ...form, allowInstallments: v })} />
                <span className="text-sm text-foreground/70 font-body">Allow Installments</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
                <span className="text-sm text-foreground/70 font-body">Active</span>
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={create.isPending || update.isPending} className="bg-gold text-navy hover:bg-gold-light font-semibold flex-1">
                {create.isPending || update.isPending ? "Saving..." : editingId !== null ? "Update Package" : "Create Package"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="border-border/50 text-foreground/60 flex-1">Cancel</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
