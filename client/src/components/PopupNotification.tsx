import { X } from "lucide-react";
import { useEffect } from "react";

interface PopupNotificationProps {
  message: string;
  imageUrl?: string;
  onClose: () => void;
}

export default function PopupNotification({ message, imageUrl, onClose }: PopupNotificationProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative z-10 max-w-sm w-full bg-navy-card border border-gold/30 rounded-2xl overflow-hidden shadow-2xl shadow-gold/10"
        onClick={(e) => e.stopPropagation()}
        style={{ animation: "fadeInUp 0.3s cubic-bezier(0.23, 1, 0.32, 1) both" }}
      >
        {imageUrl && (
          <div className="w-full aspect-video overflow-hidden">
            <img src={imageUrl} alt="Announcement" className="w-full h-full object-cover" />
          </div>
        )}
        <div className="p-6">
          <p className="text-foreground/80 font-body text-sm leading-relaxed">{message}</p>
          <button
            onClick={onClose}
            className="mt-4 w-full py-2.5 bg-gold text-navy font-semibold rounded-xl text-sm hover:bg-gold-light transition-colors font-body"
          >
            GOT IT — SEE YOU THERE!
          </button>
          <p className="text-center text-foreground/30 text-xs mt-2 font-body">Tap anywhere outside to close · Shown once per session</p>
        </div>
        <button
          className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/40 flex items-center justify-center text-white/60 hover:text-white transition-colors"
          onClick={onClose}
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
