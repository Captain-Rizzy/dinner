import { EventContent } from "@/types/event";
import { Mail, Phone } from "lucide-react";

interface ContactSectionProps {
  content?: EventContent | null;
}

export default function ContactSection({ content }: ContactSectionProps) {
  return (
    <section className="py-20 bg-gradient-to-b from-navy to-navy-light">
      <div className="container max-w-2xl text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-gold/60 mb-3 font-body">Get In Touch</p>
        <h2 className="text-4xl sm:text-5xl font-display font-bold text-foreground mb-4">Contact Us</h2>
        <div className="gold-divider w-24 mx-auto mb-10" />

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-12">
          {content?.contactEmail && (
            <a href={`mailto:${content.contactEmail}`} className="flex items-center gap-3 text-foreground/70 hover:text-gold transition-colors group">
              <div className="w-10 h-10 rounded-full border border-gold/30 flex items-center justify-center group-hover:border-gold/60 transition-colors">
                <Mail size={16} className="text-gold" />
              </div>
              <span className="font-body text-sm">{content.contactEmail}</span>
            </a>
          )}
          {content?.contactPhone && (
            <a href={`tel:${content.contactPhone}`} className="flex items-center gap-3 text-foreground/70 hover:text-gold transition-colors group">
              <div className="w-10 h-10 rounded-full border border-gold/30 flex items-center justify-center group-hover:border-gold/60 transition-colors">
                <Phone size={16} className="text-gold" />
              </div>
              <span className="font-body text-sm">{content.contactPhone}</span>
            </a>
          )}
        </div>

        <p className="text-foreground/40 text-xs uppercase tracking-[0.3em] mb-6 font-body">Follow the Movement</p>
        <div className="flex items-center justify-center gap-4">
          {content?.twitterUrl && (
            <a href={content.twitterUrl} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-border/40 flex items-center justify-center hover:border-gold/50 hover:text-gold text-foreground/50 transition-all">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.748l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
          )}
          {content?.linkedinUrl && (
            <a href={content.linkedinUrl} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-border/40 flex items-center justify-center hover:border-gold/50 hover:text-gold text-foreground/50 transition-all">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
            </a>
          )}
          {content?.instagramUrl && (
            <a href={content.instagramUrl} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-border/40 flex items-center justify-center hover:border-gold/50 hover:text-gold text-foreground/50 transition-all">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
            </a>
          )}
          {content?.tiktokUrl && (
            <a href={content.tiktokUrl} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-border/40 flex items-center justify-center hover:border-gold/50 hover:text-gold text-foreground/50 transition-all">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z"/></svg>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
