import { trpc } from "@/lib/trpc";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Upload } from "lucide-react";

export default function AdminContent() {
  const { data: content, isLoading } = trpc.event.getContent.useQuery();
  const utils = trpc.useUtils();

  const [form, setForm] = useState({
    eventTitle: "",
    tagline: "",
    eventDate: "",
    eventTime: "",
    venue: "",
    organizationName: "",
    aboutText: "",
    contactEmail: "",
    contactPhone: "",
    twitterUrl: "",
    linkedinUrl: "",
    instagramUrl: "",
    tiktokUrl: "",
    awardsNominationUrl: "",
    heroImageUrl: "",
    logoUrl: "",
    popupEnabled: false,
    popupMessage: "",
    popupImageUrl: "",
  });

  useEffect(() => {
    if (content) {
      setForm({
        eventTitle: content.eventTitle ?? "",
        tagline: content.tagline ?? "",
        eventDate: content.eventDate ?? "",
        eventTime: content.eventTime ?? "",
        venue: content.venue ?? "",
        organizationName: content.organizationName ?? "",
        aboutText: content.aboutText ?? "",
        contactEmail: content.contactEmail ?? "",
        contactPhone: content.contactPhone ?? "",
        twitterUrl: content.twitterUrl ?? "",
        linkedinUrl: content.linkedinUrl ?? "",
        instagramUrl: content.instagramUrl ?? "",
        tiktokUrl: content.tiktokUrl ?? "",
        awardsNominationUrl: content.awardsNominationUrl ?? "",
        heroImageUrl: content.heroImageUrl ?? "",
        logoUrl: content.logoUrl ?? "",
        popupEnabled: content.popupEnabled ?? false,
        popupMessage: content.popupMessage ?? "",
        popupImageUrl: content.popupImageUrl ?? "",
      });
    }
  }, [content]);

  const updateContent = trpc.admin.updateContent.useMutation({
    onSuccess: () => {
      toast.success("Content updated successfully!");
      utils.event.getContent.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const uploadImage = trpc.admin.uploadImage.useMutation({
    onError: (err) => toast.error(err.message),
  });

  const handleImageUpload = async (field: "heroImageUrl" | "logoUrl" | "popupImageUrl", file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(",")[1];
      const result = await uploadImage.mutateAsync({ base64, mimeType: file.type, filename: file.name });
      setForm((prev) => ({ ...prev, [field]: result.url }));
      toast.success("Image uploaded!");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateContent.mutate(form);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  const ImageUploadField = ({ label, field, value }: { label: string; field: "heroImageUrl" | "logoUrl" | "popupImageUrl"; value: string }) => (
    <div>
      <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">{label}</Label>
      <div className="mt-1 flex gap-2">
        <Input
          value={value}
          onChange={(e) => setForm({ ...form, [field]: e.target.value })}
          placeholder="https://... or upload below"
          className="bg-navy border-border/50 focus:border-gold/50 flex-1"
        />
        <label className="cursor-pointer flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border/50 text-foreground/50 hover:text-gold hover:border-gold/40 transition-colors text-xs font-body shrink-0">
          <Upload size={13} />
          Upload
          <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(field, f); }} />
        </label>
      </div>
      {value && (
        <img src={value} alt={label} className="mt-2 h-16 w-auto rounded-lg object-cover border border-border/30" />
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-foreground font-bold">Content Editor</h1>
        <p className="text-foreground/50 text-sm font-body mt-1">Edit all public-facing event content</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Event Details */}
        <div className="bg-navy-card border border-border/40 rounded-2xl p-5 space-y-4">
          <h3 className="font-display text-base font-semibold text-foreground border-b border-border/30 pb-3">Event Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Event Title</Label>
              <Input value={form.eventTitle} onChange={(e) => setForm({ ...form, eventTitle: e.target.value })} className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Tagline</Label>
              <Input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Event Date</Label>
              <Input type="date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Event Time</Label>
              <Input value={form.eventTime} onChange={(e) => setForm({ ...form, eventTime: e.target.value })} placeholder="e.g. 6:30 PM – 11:00 PM" className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Venue</Label>
              <Input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Organization Name</Label>
              <Input value={form.organizationName} onChange={(e) => setForm({ ...form, organizationName: e.target.value })} className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">About Text</Label>
              <Textarea value={form.aboutText} onChange={(e) => setForm({ ...form, aboutText: e.target.value })} rows={4} className="mt-1 bg-navy border-border/50 focus:border-gold/50 resize-none" />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Awards Nomination URL</Label>
              <Input value={form.awardsNominationUrl} onChange={(e) => setForm({ ...form, awardsNominationUrl: e.target.value })} placeholder="https://..." className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="bg-navy-card border border-border/40 rounded-2xl p-5 space-y-4">
          <h3 className="font-display text-base font-semibold text-foreground border-b border-border/30 pb-3">Images</h3>
          <ImageUploadField label="Hero Background Image" field="heroImageUrl" value={form.heroImageUrl} />
          <ImageUploadField label="Logo" field="logoUrl" value={form.logoUrl} />
        </div>

        {/* Contact & Social */}
        <div className="bg-navy-card border border-border/40 rounded-2xl p-5 space-y-4">
          <h3 className="font-display text-base font-semibold text-foreground border-b border-border/30 pb-3">Contact & Social Media</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Contact Email</Label>
              <Input type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Contact Phone</Label>
              <Input type="tel" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Twitter / X URL</Label>
              <Input value={form.twitterUrl} onChange={(e) => setForm({ ...form, twitterUrl: e.target.value })} placeholder="https://x.com/..." className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">LinkedIn URL</Label>
              <Input value={form.linkedinUrl} onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} placeholder="https://linkedin.com/..." className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Instagram URL</Label>
              <Input value={form.instagramUrl} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} placeholder="https://instagram.com/..." className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
            <div>
              <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">TikTok URL</Label>
              <Input value={form.tiktokUrl} onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })} placeholder="https://tiktok.com/..." className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
            </div>
          </div>
        </div>

        {/* Popup */}
        <div className="bg-navy-card border border-border/40 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-border/30 pb-3">
            <h3 className="font-display text-base font-semibold text-foreground">Popup Announcement</h3>
            <label className="flex items-center gap-2 cursor-pointer">
              <Switch checked={form.popupEnabled} onCheckedChange={(v) => setForm({ ...form, popupEnabled: v })} />
              <span className="text-sm text-foreground/60 font-body">{form.popupEnabled ? "Enabled" : "Disabled"}</span>
            </label>
          </div>
          {form.popupEnabled && (
            <>
              <div>
                <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Popup Message</Label>
                <Textarea value={form.popupMessage} onChange={(e) => setForm({ ...form, popupMessage: e.target.value })} rows={3} className="mt-1 bg-navy border-border/50 focus:border-gold/50 resize-none" />
              </div>
              <ImageUploadField label="Popup Image (optional)" field="popupImageUrl" value={form.popupImageUrl} />
            </>
          )}
        </div>

        <Button type="submit" disabled={updateContent.isPending || uploadImage.isPending} className="bg-gold text-navy hover:bg-gold-light font-semibold px-8 py-3">
          {updateContent.isPending ? "Saving..." : "Save All Changes"}
        </Button>
      </form>
    </div>
  );
}
