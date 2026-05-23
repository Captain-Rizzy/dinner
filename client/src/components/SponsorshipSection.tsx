import { EventContent } from "@/types/event";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Heart } from "lucide-react";

interface SponsorshipSectionProps {
  content?: EventContent | null;
}

const STUDENT_PRICE = 2650;

export default function SponsorshipSection({ content }: SponsorshipSectionProps) {
  const [form, setForm] = useState({
    sponsorName: "",
    sponsorEmail: "",
    sponsorPhone: "",
    numberOfStudents: 1,
    sponsorshipLevel: 100 as 50 | 75 | 100,
  });
  const [submitted, setSubmitted] = useState(false);

  const submit = trpc.sponsorships.submit.useMutation({
    onSuccess: () => setSubmitted(true),
    onError: (err) => toast.error(err.message || "Submission failed. Please try again."),
  });

  const totalAmount = Math.round((STUDENT_PRICE * form.sponsorshipLevel / 100) * form.numberOfStudents);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submit.mutate({ ...form, totalAmount });
  };

  return (
    <section className="py-20 bg-gradient-to-b from-navy to-navy-light">
      <div className="container max-w-2xl">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.3em] text-gold/60 mb-3 font-body">Give Back</p>
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-foreground mb-4">Sponsor a Student</h2>
          <div className="gold-divider w-24 mx-auto mb-4" />
          <p className="text-foreground/60 font-body text-sm">Help a fellow student attend the gala dinner</p>
        </div>

        {submitted ? (
          <div className="text-center py-12 bg-navy-card border border-gold/20 rounded-2xl">
            <Heart className="text-gold mx-auto mb-4" size={40} fill="currentColor" />
            <h3 className="font-display text-2xl text-gold mb-2">Thank You!</h3>
            <p className="text-foreground/60 font-body text-sm">Your sponsorship request has been received. We'll be in touch shortly.</p>
            <Button onClick={() => setSubmitted(false)} variant="outline" className="mt-6 border-gold/40 text-gold hover:bg-gold/10">
              Sponsor Another
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-navy-card border border-border/40 rounded-2xl p-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-foreground/70 text-xs font-body uppercase tracking-wider">Number of Students</Label>
                <Input
                  type="number"
                  min={1}
                  max={20}
                  value={form.numberOfStudents}
                  onChange={(e) => setForm({ ...form, numberOfStudents: Math.max(1, parseInt(e.target.value) || 1) })}
                  className="mt-1 bg-navy border-border/50 focus:border-gold/50"
                />
              </div>
              <div>
                <Label className="text-foreground/70 text-xs font-body uppercase tracking-wider">Your Name *</Label>
                <Input
                  value={form.sponsorName}
                  onChange={(e) => setForm({ ...form, sponsorName: e.target.value })}
                  placeholder="Full name"
                  required
                  className="mt-1 bg-navy border-border/50 focus:border-gold/50"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-foreground/70 text-xs font-body uppercase tracking-wider">Phone *</Label>
                <Input
                  type="tel"
                  value={form.sponsorPhone}
                  onChange={(e) => setForm({ ...form, sponsorPhone: e.target.value })}
                  placeholder="+254 700 000000"
                  required
                  className="mt-1 bg-navy border-border/50 focus:border-gold/50"
                />
              </div>
              <div>
                <Label className="text-foreground/70 text-xs font-body uppercase tracking-wider">Email (optional)</Label>
                <Input
                  type="email"
                  value={form.sponsorEmail}
                  onChange={(e) => setForm({ ...form, sponsorEmail: e.target.value })}
                  placeholder="your@email.com"
                  className="mt-1 bg-navy border-border/50 focus:border-gold/50"
                />
              </div>
            </div>

            <div>
              <Label className="text-foreground/70 text-xs font-body uppercase tracking-wider mb-2 block">Sponsorship Level</Label>
              <div className="grid grid-cols-3 gap-3">
                {([50, 75, 100] as const).map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setForm({ ...form, sponsorshipLevel: pct })}
                    className={`py-2.5 rounded-xl text-sm font-semibold border transition-all duration-200 font-body ${
                      form.sponsorshipLevel === pct
                        ? "bg-gold text-navy border-gold"
                        : "bg-transparent border-border/50 text-foreground/60 hover:border-gold/40 hover:text-gold"
                    }`}
                  >
                    {pct}%
                    <br />
                    <span className="text-xs font-normal opacity-80">KES {Math.round(STUDENT_PRICE * pct / 100).toLocaleString()}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-navy border border-gold/20 rounded-xl p-4 flex items-center justify-between">
              <span className="text-foreground/60 text-sm font-body">Total Sponsorship Amount</span>
              <span className="text-gold font-display text-xl font-bold">KES {totalAmount.toLocaleString()}</span>
            </div>

            <Button type="submit" disabled={submit.isPending} className="w-full bg-gold text-navy hover:bg-gold-light font-semibold py-3">
              {submit.isPending ? "Submitting..." : "Proceed to Payment"}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
