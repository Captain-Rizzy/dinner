import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Handshake } from "lucide-react";

export default function PartnershipSection() {
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", organization: "", proposal: "" });
  const [submitted, setSubmitted] = useState(false);

  const submit = trpc.partnerships.submit.useMutation({
    onSuccess: () => setSubmitted(true),
    onError: (err) => toast.error(err.message || "Submission failed. Please try again."),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submit.mutate(form);
  };

  return (
    <section className="py-20 bg-navy">
      <div className="container max-w-2xl">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.3em] text-gold/60 mb-3 font-body">Collaborate With Us</p>
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-foreground mb-4">Become a Partner</h2>
          <div className="gold-divider w-24 mx-auto mb-4" />
          <p className="text-foreground/60 font-body text-sm">Join us in empowering the future</p>
        </div>

        {submitted ? (
          <div className="text-center py-12 bg-navy-card border border-gold/20 rounded-2xl">
            <Handshake className="text-gold mx-auto mb-4" size={40} />
            <h3 className="font-display text-2xl text-gold mb-2">Partnership Request Received!</h3>
            <p className="text-foreground/60 font-body text-sm">Thank you for your interest. Our team will review your proposal and get back to you soon.</p>
            <Button onClick={() => setSubmitted(false)} variant="outline" className="mt-6 border-gold/40 text-gold hover:bg-gold/10">
              Submit Another
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-navy-card border border-border/40 rounded-2xl p-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-foreground/70 text-xs font-body uppercase tracking-wider">Full Name *</Label>
                <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Your full name" required className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
              </div>
              <div>
                <Label className="text-foreground/70 text-xs font-body uppercase tracking-wider">Email Address *</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" required className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-foreground/70 text-xs font-body uppercase tracking-wider">Phone Number *</Label>
                <Input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+254 700 000000" required className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
              </div>
              <div>
                <Label className="text-foreground/70 text-xs font-body uppercase tracking-wider">Institution / Company *</Label>
                <Input value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} placeholder="Organization name" required className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
              </div>
            </div>
            <div>
              <Label className="text-foreground/70 text-xs font-body uppercase tracking-wider">Partnership Proposal (optional)</Label>
              <Textarea value={form.proposal} onChange={(e) => setForm({ ...form, proposal: e.target.value })} placeholder="Describe your partnership idea..." rows={4} className="mt-1 bg-navy border-border/50 focus:border-gold/50 resize-none" />
            </div>
            <Button type="submit" disabled={submit.isPending} className="w-full bg-gold text-navy hover:bg-gold-light font-semibold py-3">
              {submit.isPending ? "Submitting..." : "Submit Partnership Interest"}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
