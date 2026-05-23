import { EventContent } from "@/types/event";
import { Calendar, Clock, MapPin } from "lucide-react";
import { useEffect, useState } from "react";

interface HeroSectionProps {
  content?: EventContent | null;
}

function useCountdown(targetDate: string) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const target = new Date(targetDate).getTime();
    const tick = () => {
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  return timeLeft;
}

function CountdownBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="countdown-box flex flex-col items-center justify-center w-20 h-20 sm:w-24 sm:h-24">
      <span className="text-3xl sm:text-4xl font-display font-bold text-gold leading-none">
        {String(value).padStart(2, "0")}
      </span>
      <span className="text-xs text-foreground/50 mt-1 uppercase tracking-widest font-body">{label}</span>
    </div>
  );
}

export default function HeroSection({ content }: HeroSectionProps) {
  const eventDate = content?.eventDate ?? "2026-06-12";
  const countdown = useCountdown(eventDate);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{
        background: content?.heroImageUrl
          ? `linear-gradient(to bottom, oklch(0.08 0.02 240 / 0.85), oklch(0.12 0.025 240 / 0.95)), url(${content.heroImageUrl}) center/cover no-repeat`
          : "linear-gradient(135deg, oklch(0.08 0.02 240) 0%, oklch(0.14 0.04 240) 50%, oklch(0.10 0.03 240) 100%)",
      }}
    >
      {/* Decorative gold particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gold/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-gold/3 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 container text-center px-4 pt-20 pb-16 fade-in-up">
        {/* Organization name */}
        <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-gold/70 mb-4 font-body">
          {content?.organizationName ?? "Gala Organizing Committee"}
        </p>

        {/* Logo */}
        {content?.logoUrl && (
          <div className="flex justify-center mb-6">
            <img src={content.logoUrl} alt="Logo" className="h-20 w-20 rounded-full border-2 border-gold/30 object-cover" />
          </div>
        )}

        {/* Title */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-display font-bold mb-4 leading-tight">
          <span className="text-gold-gradient">{content?.eventTitle ?? "Gala Dinner 2026"}</span>
        </h1>

        {/* Tagline */}
        {content?.tagline && (
          <p className="text-base sm:text-lg md:text-xl text-foreground/70 max-w-2xl mx-auto mb-8 font-body italic">
            {content.tagline}
          </p>
        )}

        {/* Gold divider */}
        <div className="gold-divider w-32 mx-auto mb-8" />

        {/* Event details */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 mb-10 text-sm text-foreground/70 font-body">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-gold" />
            <span>{content?.eventDate ? new Date(content.eventDate).toLocaleDateString("en-KE", { day: "numeric", month: "long", year: "numeric" }) : "12 June 2026"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-gold" />
            <span>{content?.eventTime ?? "6:30 PM – 11:00 PM"}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-gold" />
            <span>{content?.venue ?? "Kingfisher Nest Hotel"}</span>
          </div>
        </div>

        {/* Countdown */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 mb-12">
          <CountdownBox value={countdown.days} label="Days" />
          <span className="text-gold text-2xl font-display mb-4">:</span>
          <CountdownBox value={countdown.hours} label="Hours" />
          <span className="text-gold text-2xl font-display mb-4">:</span>
          <CountdownBox value={countdown.minutes} label="Mins" />
          <span className="text-gold text-2xl font-display mb-4">:</span>
          <CountdownBox value={countdown.seconds} label="Secs" />
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => scrollTo("tickets")}
            className="px-8 py-3 bg-gold text-navy font-semibold rounded-full text-sm hover:bg-gold-light transition-all duration-200 shadow-lg shadow-gold/20 font-body"
          >
            Buy Ticket
          </button>
          <button
            onClick={() => scrollTo("partners")}
            className="px-8 py-3 border border-gold/50 text-gold font-semibold rounded-full text-sm hover:bg-gold/10 transition-all duration-200 font-body"
          >
            Become a Partner
          </button>
          <button
            onClick={() => scrollTo("sponsor")}
            className="px-8 py-3 border border-foreground/20 text-foreground/70 font-semibold rounded-full text-sm hover:border-gold/40 hover:text-gold transition-all duration-200 font-body"
          >
            Sponsor a Student
          </button>
          {content?.awardsNominationUrl && (
            <a
              href={content.awardsNominationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3 border border-foreground/20 text-foreground/70 font-semibold rounded-full text-sm hover:border-gold/40 hover:text-gold transition-all duration-200 font-body"
            >
              Awards Nomination ↗
            </a>
          )}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
        <div className="w-px h-8 bg-gold/30" />
        <div className="w-1.5 h-1.5 rounded-full bg-gold/50" />
      </div>
    </section>
  );
}
