import { GalleryImage } from "@/types/event";
import { useState } from "react";
import { X } from "lucide-react";

interface GallerySectionProps {
  images: GalleryImage[];
}

export default function GallerySection({ images }: GallerySectionProps) {
  const [lightbox, setLightbox] = useState<string | null>(null);

  if (images.length === 0) return null;

  return (
    <section className="py-20 bg-navy">
      <div className="container">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.3em] text-gold/60 mb-3 font-body">Memories</p>
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-foreground mb-4">Gallery</h2>
          <div className="gold-divider w-24 mx-auto" />
        </div>

        <div className="columns-2 sm:columns-3 lg:columns-4 gap-3 space-y-3">
          {images.map((img) => (
            <div
              key={img.id}
              className="break-inside-avoid cursor-pointer overflow-hidden rounded-xl border border-border/30 hover:border-gold/40 transition-all duration-300 group"
              onClick={() => setLightbox(img.url)}
            >
              <img
                src={img.url}
                alt={img.caption ?? "Gallery image"}
                className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          ))}
        </div>
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <button className="absolute top-4 right-4 text-white/60 hover:text-white" onClick={() => setLightbox(null)}>
            <X size={28} />
          </button>
          <img src={lightbox} alt="Gallery" className="max-w-full max-h-[90vh] rounded-xl object-contain" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </section>
  );
}
