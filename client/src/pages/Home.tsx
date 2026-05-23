import { trpc } from "@/lib/trpc";
import { useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import PackagesSection from "@/components/PackagesSection";
import SponsorshipSection from "@/components/SponsorshipSection";
import PartnershipSection from "@/components/PartnershipSection";
import LookupSection from "@/components/LookupSection";
import GallerySection from "@/components/GallerySection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import PopupNotification from "@/components/PopupNotification";

export default function Home() {
  const { data: content } = trpc.event.getContent.useQuery();
  const { data: packages } = trpc.packages.list.useQuery();
  const { data: gallery } = trpc.gallery.list.useQuery();
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    if (content?.popupEnabled && content?.popupMessage) {
      const seen = sessionStorage.getItem("popup_seen");
      if (!seen) {
        setTimeout(() => setShowPopup(true), 800);
      }
    }
  }, [content]);

  const handleClosePopup = () => {
    setShowPopup(false);
    sessionStorage.setItem("popup_seen", "1");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar content={content} />

      {showPopup && content && (
        <PopupNotification
          message={content.popupMessage ?? ""}
          imageUrl={content.popupImageUrl ?? undefined}
          onClose={handleClosePopup}
        />
      )}

      <HeroSection content={content} />

      <section id="tickets">
        <PackagesSection packages={packages ?? []} content={content} />
      </section>

      <section id="sponsor">
        <SponsorshipSection content={content} />
      </section>

      <section id="partners">
        <PartnershipSection />
      </section>

      <section id="lookup">
        <LookupSection />
      </section>

      {(gallery ?? []).length > 0 && (
        <section id="gallery">
          <GallerySection images={gallery ?? []} />
        </section>
      )}

      <section id="contact">
        <ContactSection content={content} />
      </section>

      <Footer content={content} />
    </div>
  );
}
