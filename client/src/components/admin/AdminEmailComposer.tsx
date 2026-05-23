import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Edit2, Trash2 } from "lucide-react";

export default function AdminEmailComposer() {
  const [bulkForm, setBulkForm] = useState({ subject: "", body: "", recipientType: "all" as "all" | "confirmed" | "pending" });
  const [individualForm, setIndividualForm] = useState({ to: "", subject: "", body: "" });
  const [templateDialog, setTemplateDialog] = useState<{ open: boolean; editId?: number }>({ open: false });
  const [templateForm, setTemplateForm] = useState({ name: "", subject: "", body: "", isDefault: false });
  const utils = trpc.useUtils();

  const { data: templates } = trpc.admin.getEmailTemplates.useQuery();

  const sendBulk = trpc.admin.sendBulkEmail.useMutation({
    onSuccess: (data) => {
      toast.success(`Email sent to ${data.sent} of ${data.total} recipients!`);
      setBulkForm({ subject: "", body: "", recipientType: "all" });
    },
    onError: (err) => toast.error(err.message),
  });

  const sendIndividual = trpc.admin.sendIndividualEmail.useMutation({
    onSuccess: () => {
      toast.success("Email sent successfully!");
      setIndividualForm({ to: "", subject: "", body: "" });
    },
    onError: (err) => toast.error(err.message),
  });

  const createTemplate = trpc.admin.createEmailTemplate.useMutation({
    onSuccess: () => {
      toast.success("Template saved!");
      utils.admin.getEmailTemplates.invalidate();
      setTemplateDialog({ open: false });
      setTemplateForm({ name: "", subject: "", body: "", isDefault: false });
    },
    onError: (err) => toast.error(err.message),
  });

  const updateTemplate = trpc.admin.updateEmailTemplate.useMutation({
    onSuccess: () => {
      toast.success("Template updated!");
      utils.admin.getEmailTemplates.invalidate();
      setTemplateDialog({ open: false });
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteTemplate = trpc.admin.deleteEmailTemplate.useMutation({
    onSuccess: () => {
      toast.success("Template deleted.");
      utils.admin.getEmailTemplates.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const loadTemplate = (id: string) => {
    const t = templates?.find((t) => t.id === parseInt(id));
    if (t) {
      setBulkForm({ ...bulkForm, subject: t.subject, body: t.body });
    }
  };

  const openEditTemplate = (t: any) => {
    setTemplateForm({ name: t.name, subject: t.subject, body: t.body, isDefault: t.isDefault });
    setTemplateDialog({ open: true, editId: t.id });
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (templateDialog.editId) {
      updateTemplate.mutate({ id: templateDialog.editId, ...templateForm });
    } else {
      createTemplate.mutate(templateForm);
    }
  };

  const PLACEHOLDER_HELP = "Available placeholders: {{name}}, {{bookingCode}}, {{packageName}}, {{amount}}, {{eventDate}}, {{venue}}";

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl text-foreground font-bold">Email Composer</h1>
        <p className="text-foreground/50 text-sm font-body mt-1">Send emails to registrants individually or in bulk</p>
      </div>

      <Tabs defaultValue="bulk">
        <TabsList className="bg-navy-card border border-border/40">
          <TabsTrigger value="bulk" className="data-[state=active]:bg-gold/10 data-[state=active]:text-gold font-body text-sm">Bulk Email</TabsTrigger>
          <TabsTrigger value="individual" className="data-[state=active]:bg-gold/10 data-[state=active]:text-gold font-body text-sm">Individual Email</TabsTrigger>
          <TabsTrigger value="templates" className="data-[state=active]:bg-gold/10 data-[state=active]:text-gold font-body text-sm">Templates</TabsTrigger>
        </TabsList>

        {/* Bulk Email */}
        <TabsContent value="bulk" className="mt-4">
          <div className="bg-navy-card border border-border/40 rounded-2xl p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Recipients</Label>
                <Select value={bulkForm.recipientType} onValueChange={(v) => setBulkForm({ ...bulkForm, recipientType: v as any })}>
                  <SelectTrigger className="mt-1 bg-navy border-border/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-navy-card border-border/50">
                    <SelectItem value="all">All Registrants</SelectItem>
                    <SelectItem value="confirmed">Confirmed Only</SelectItem>
                    <SelectItem value="pending">Pending Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {templates && templates.length > 0 && (
                <div>
                  <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Load Template</Label>
                  <Select onValueChange={loadTemplate}>
                    <SelectTrigger className="mt-1 bg-navy border-border/50">
                      <SelectValue placeholder="Select template..." />
                    </SelectTrigger>
                    <SelectContent className="bg-navy-card border-border/50">
                      {templates.map((t) => (
                        <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Subject *</Label>
              <Input value={bulkForm.subject} onChange={(e) => setBulkForm({ ...bulkForm, subject: e.target.value })} placeholder="Email subject..." className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Body *</Label>
              <Textarea value={bulkForm.body} onChange={(e) => setBulkForm({ ...bulkForm, body: e.target.value })} rows={10} placeholder="Email body... Use HTML or plain text." className="mt-1 bg-navy border-border/50 focus:border-gold/50 resize-none font-mono text-sm" />
              <p className="text-foreground/30 text-xs font-body mt-1">{PLACEHOLDER_HELP}</p>
            </div>
            <Button
              onClick={() => sendBulk.mutate(bulkForm)}
              disabled={sendBulk.isPending || !bulkForm.subject || !bulkForm.body}
              className="bg-gold text-navy hover:bg-gold-light font-semibold"
            >
              {sendBulk.isPending ? "Sending..." : `Send to ${bulkForm.recipientType === "all" ? "All" : bulkForm.recipientType} Registrants`}
            </Button>
          </div>
        </TabsContent>

        {/* Individual Email */}
        <TabsContent value="individual" className="mt-4">
          <div className="bg-navy-card border border-border/40 rounded-2xl p-5 space-y-4">
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">To (Email Address) *</Label>
              <Input type="email" value={individualForm.to} onChange={(e) => setIndividualForm({ ...individualForm, to: e.target.value })} placeholder="recipient@email.com" className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Subject *</Label>
              <Input value={individualForm.subject} onChange={(e) => setIndividualForm({ ...individualForm, subject: e.target.value })} placeholder="Email subject..." className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Body *</Label>
              <Textarea value={individualForm.body} onChange={(e) => setIndividualForm({ ...individualForm, body: e.target.value })} rows={10} placeholder="Email body..." className="mt-1 bg-navy border-border/50 focus:border-gold/50 resize-none font-mono text-sm" />
            </div>
            <Button
              onClick={() => sendIndividual.mutate(individualForm)}
              disabled={sendIndividual.isPending || !individualForm.to || !individualForm.subject || !individualForm.body}
              className="bg-gold text-navy hover:bg-gold-light font-semibold"
            >
              {sendIndividual.isPending ? "Sending..." : "Send Email"}
            </Button>
          </div>
        </TabsContent>

        {/* Templates */}
        <TabsContent value="templates" className="mt-4">
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button onClick={() => { setTemplateForm({ name: "", subject: "", body: "", isDefault: false }); setTemplateDialog({ open: true }); }} className="bg-gold text-navy hover:bg-gold-light gap-2 text-sm">
                <Plus size={14} /> New Template
              </Button>
            </div>
            {!templates || templates.length === 0 ? (
              <div className="text-center py-12 bg-navy-card border border-border/40 rounded-2xl">
                <p className="text-foreground/40 font-body text-sm">No templates yet. Create one to get started.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {templates.map((t) => (
                  <div key={t.id} className="bg-navy-card border border-border/40 rounded-xl p-4 flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-foreground/80 font-body font-semibold text-sm">{t.name}</p>
                        {t.isDefault && <span className="text-xs px-2 py-0.5 rounded-full bg-gold/10 text-gold font-body">Default</span>}
                      </div>
                      <p className="text-foreground/50 text-xs font-body truncate">{t.subject}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button onClick={() => openEditTemplate(t)} className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-foreground/50 hover:text-gold hover:bg-gold/10 transition-colors">
                        <Edit2 size={13} />
                      </button>
                      <button onClick={() => deleteTemplate.mutate({ id: t.id })} className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-foreground/50 hover:text-red-400 hover:bg-red-400/10 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Template dialog */}
      <Dialog open={templateDialog.open} onOpenChange={(open) => !open && setTemplateDialog({ open: false })}>
        <DialogContent className="bg-navy-card border-border/50 max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-foreground">{templateDialog.editId ? "Edit Template" : "New Template"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveTemplate} className="space-y-4">
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Template Name *</Label>
              <Input value={templateForm.name} onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })} placeholder="e.g. Payment Confirmation" required className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Subject *</Label>
              <Input value={templateForm.subject} onChange={(e) => setTemplateForm({ ...templateForm, subject: e.target.value })} placeholder="Email subject..." required className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Body *</Label>
              <Textarea value={templateForm.body} onChange={(e) => setTemplateForm({ ...templateForm, body: e.target.value })} rows={8} required className="mt-1 bg-navy border-border/50 focus:border-gold/50 resize-none font-mono text-sm" />
              <p className="text-foreground/30 text-xs font-body mt-1">{PLACEHOLDER_HELP}</p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={templateForm.isDefault} onChange={(e) => setTemplateForm({ ...templateForm, isDefault: e.target.checked })} className="w-4 h-4 accent-gold" />
              <span className="text-sm text-foreground/70 font-body">Set as default payment confirmation template</span>
            </label>
            <div className="flex gap-3">
              <Button type="submit" disabled={createTemplate.isPending || updateTemplate.isPending} className="bg-gold text-navy hover:bg-gold-light font-semibold flex-1">
                {createTemplate.isPending || updateTemplate.isPending ? "Saving..." : "Save Template"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setTemplateDialog({ open: false })} className="border-border/50 text-foreground/60 flex-1">Cancel</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
