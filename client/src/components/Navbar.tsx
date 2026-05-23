import { EventContent } from "@/types/event";
import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "wouter";

interface NavbarProps {
  content?: EventContent | null;
}

const navLinks = [
  { label: "Tickets", href: "#tickets" },
  { label: "Sponsor", href: "#sponsor" },
  { label: "Partners", href: "#partners" },
  { label: "Gallery", href: "#gallery" },
  { label: "Lookup", href: "#lookup" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar({ content }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const handleNavClick = (href: string) => {
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-navy/95 backdrop-blur-md shadow-lg border-b border-gold/10" : "bg-transparent"
      }`}
    >
      <div className="container flex items-center justify-between h-16">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2 group">
          {content?.logoUrl ? (
            <img src={content.logoUrl} alt="Logo" className="h-9 w-9 rounded-full object-cover" />
          ) : (
            <div className="h-9 w-9 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center">
              <span className="text-gold font-display text-sm font-bold">GD</span>
            </div>
          )}
          <span className="font-display text-gold font-semibold text-lg hidden sm:block">
            {content?.eventTitle ?? "Gala Dinner 2026"}
          </span>
        </a>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <button
              key={link.href}
              onClick={() => handleNavClick(link.href)}
              className="px-3 py-1.5 text-sm text-foreground/70 hover:text-gold transition-colors duration-200 font-body"
            >
              {link.label}
            </button>
          ))}
          <Link href="/admin">
            <span className="ml-3 px-4 py-1.5 text-sm border border-gold/40 text-gold rounded-full hover:bg-gold/10 transition-all duration-200 font-body cursor-pointer">
              Admin
            </span>
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden text-foreground/70 hover:text-gold transition-colors"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-navy/98 backdrop-blur-md border-t border-gold/10 px-4 py-4 flex flex-col gap-2">
          {navLinks.map((link) => (
            <button
              key={link.href}
              onClick={() => handleNavClick(link.href)}
              className="text-left px-3 py-2 text-foreground/80 hover:text-gold transition-colors font-body text-sm"
            >
              {link.label}
            </button>
          ))}
          <Link href="/admin">
            <span className="block px-3 py-2 text-gold text-sm font-body cursor-pointer">Admin Panel →</span>
          </Link>
        </div>
      )}
    </nav>
  );
}
