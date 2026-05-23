import { EventContent } from "@/types/event";
import { Link } from "wouter";

interface FooterProps {
  content?: EventContent | null;
}

export default function Footer({ content }: FooterProps) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="bg-navy border-t border-border/30 py-10">
      <div className="container">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            {content?.logoUrl ? (
              <img src={content.logoUrl} alt="Logo" className="h-8 w-8 rounded-full object-cover" />
            ) : (
              <div className="h-8 w-8 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center">
                <span className="text-gold font-display text-xs font-bold">GD</span>
              </div>
            )}
            <span className="text-foreground/60 text-xs font-body">
              © {new Date().getFullYear()} {content?.organizationName ?? "Gala Organizing Committee"}. All rights reserved.
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-foreground/50 font-body">
            {["tickets", "sponsor", "partners", "contact"].map((id) => (
              <button key={id} onClick={() => scrollTo(id)} className="hover:text-gold transition-colors capitalize">
                {id}
              </button>
            ))}
            <Link href="/admin">
              <span className="hover:text-gold transition-colors cursor-pointer">Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
