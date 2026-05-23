import { EventContent, TicketPackage } from "@/types/event";
import { Check, X } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PackagesSectionProps {
  packages: TicketPackage[];
  content?: EventContent | null;
}

interface RegistrationFormProps {
  pkg: TicketPackage;
  onClose: () => void;
}

function RegistrationForm({ pkg, onClose }: RegistrationFormProps) {
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", installmentPercent: 100 as 50 | 75 | 100 });
  const [result, setResult] = useState<{ bookingCode: string; amountDue: number } | null>(null);

  const register = trpc.registrations.create.useMutation({
    onSuccess: (data) => {
      setResult(data);
    },
    onError: (err) => {
      toast.error(err.message || "Registration failed. Please try again.");
    },
  });

  const price = parseFloat(String(pkg.price));
  const amountDue = Math.round((price * form.installmentPercent) / 100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register.mutate({
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      packageId: pkg.id,
      installmentPercent: form.installmentPercent,
    });
  };

  if (result) {
    return (
      <div className="text-center py-6">
        <div className="w-16 h-16 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center mx-auto mb-4">
          <Check className="text-gold" size={28} />
        </div>
        <h3 className="font-display text-2xl text-gold mb-2">Registration Successful!</h3>
        <p className="text-foreground/70 text-sm mb-4 font-body">Your booking code is:</p>
        <div className="bg-navy-light border border-gold/30 rounded-lg px-6 py-3 inline-block mb-4">
          <span className="font-mono text-2xl text-gold font-bold tracking-widest">{result.bookingCode}</span>
        </div>
        <p className="text-foreground/60 text-sm mb-2 font-body">Amount Due: <span className="text-gold font-semibold">KES {result.amountDue.toLocaleString()}</span></p>
        <p className="text-foreground/50 text-xs font-body mb-6">Please save your booking code. You'll need it for payment and check-in.</p>
        <Button onClick={onClose} className="bg-gold text-navy hover:bg-gold-light font-semibold">Done</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-navy-light border border-gold/20 rounded-lg p-4 mb-2">
        <p className="text-gold font-display text-lg">{pkg.name}</p>
        <p className="text-foreground/60 text-sm font-body">KES {price.toLocaleString()} · {pkg.seats} seat{pkg.seats > 1 ? "s" : ""}</p>
      </div>

      <div>
        <Label className="text-foreground/70 text-xs font-body uppercase tracking-wider">Full Name *</Label>
        <Input
          value={form.fullName}
          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          placeholder="Enter your full name"
          required
          className="mt-1 bg-navy-light border-border/50 focus:border-gold/50"
        />
      </div>
      <div>
        <Label className="text-foreground/70 text-xs font-body uppercase tracking-wider">Email Address *</Label>
        <Input
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="your@email.com"
          required
          className="mt-1 bg-navy-light border-border/50 focus:border-gold/50"
        />
      </div>
      <div>
        <Label className="text-foreground/70 text-xs font-body uppercase tracking-wider">Phone Number *</Label>
        <Input
          type="tel"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          placeholder="+254 700 000000"
          required
          className="mt-1 bg-navy-light border-border/50 focus:border-gold/50"
        />
      </div>

      {pkg.allowInstallments && (
        <div>
          <Label className="text-foreground/70 text-xs font-body uppercase tracking-wider mb-2 block">Payment Option</Label>
          <div className="grid grid-cols-3 gap-2">
            {([50, 75, 100] as const).map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setForm({ ...form, installmentPercent: pct })}
                className={`py-2 rounded-lg text-sm font-semibold border transition-all duration-200 font-body ${
                  form.installmentPercent === pct
                    ? "bg-gold text-navy border-gold"
                    : "bg-transparent border-border/50 text-foreground/60 hover:border-gold/40 hover:text-gold"
                }`}
              >
                {pct}%
              </button>
            ))}
          </div>
          <p className="text-xs text-foreground/50 mt-2 font-body">
            Amount due: <span className="text-gold font-semibold">KES {amountDue.toLocaleString()}</span>
            {form.installmentPercent < 100 && (
              <span className="text-foreground/40"> (balance KES {(price - amountDue).toLocaleString()} later)</span>
            )}
          </p>
        </div>
      )}

      <Button
        type="submit"
        disabled={register.isPending}
        className="w-full bg-gold text-navy hover:bg-gold-light font-semibold py-3 mt-2"
      >
        {register.isPending ? "Processing..." : "Proceed to Register"}
      </Button>
    </form>
  );
}

export default function PackagesSection({ packages, content }: PackagesSectionProps) {
  const [selectedPkg, setSelectedPkg] = useState<TicketPackage | null>(null);

  return (
    <section className="py-20 bg-navy">
      <div className="container">
        <div className="text-center mb-14">
          <p className="text-xs uppercase tracking-[0.3em] text-gold/60 mb-3 font-body">Choose Your Experience</p>
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-foreground mb-4">Ticket Packages</h2>
          <div className="gold-divider w-24 mx-auto mb-4" />
          <p className="text-foreground/60 font-body text-sm max-w-md mx-auto">
            Choose the perfect package for your gala experience. All packages include dinner, drinks, and networking.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg, i) => {
            const isVip = pkg.name === "VIP Member";
            const isCorporate = pkg.name === "Corporate";
            const featured = isVip || isCorporate;
            return (
              <div
                key={pkg.id}
                className={`package-card relative rounded-2xl border p-6 flex flex-col ${
                  featured
                    ? "border-gold/50 bg-gradient-to-b from-gold/10 to-navy-card"
                    : "border-border/40 bg-navy-card"
                }`}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                {featured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gold text-navy text-xs font-bold rounded-full uppercase tracking-wider font-body">
                    {isVip ? "VIP" : "Corporate"}
                  </div>
                )}

                <div className="mb-4">
                  <h3 className="font-display text-xl font-semibold text-foreground mb-1">{pkg.name}</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xs text-foreground/50 font-body">KES</span>
                    <span className="text-3xl font-display font-bold text-gold">
                      {parseFloat(String(pkg.price)).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-foreground/40 font-body mt-1">{pkg.seats} seat{pkg.seats > 1 ? "s" : ""}</p>
                </div>

                <div className="gold-divider mb-4" />

                <ul className="space-y-2 flex-1 mb-6">
                  {(pkg.features as string[]).map((f, fi) => (
                    <li key={fi} className="flex items-start gap-2 text-sm text-foreground/70 font-body">
                      <Check size={14} className="text-gold mt-0.5 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => setSelectedPkg(pkg)}
                  className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 font-body ${
                    featured
                      ? "bg-gold text-navy hover:bg-gold-light shadow-md shadow-gold/20"
                      : "border border-gold/40 text-gold hover:bg-gold/10"
                  }`}
                >
                  Select Package
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <Dialog open={!!selectedPkg} onOpenChange={(open) => !open && setSelectedPkg(null)}>
        <DialogContent className="bg-navy border-border/50 max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-foreground">Register — {selectedPkg?.name}</DialogTitle>
          </DialogHeader>
          {selectedPkg && (
            <RegistrationForm pkg={selectedPkg} onClose={() => setSelectedPkg(null)} />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
