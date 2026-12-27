import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GALLERY_PHOTOS } from '../data/wedding';
import { useReveal } from '../hooks/useReveal';

interface PhotoGallerySectionProps {
  carouselRef: React.RefObject<HTMLDivElement | null>;
}

export function PhotoGallerySection({ carouselRef }: PhotoGallerySectionProps) {
  const { ref, visible } = useReveal(0.14);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const showPrev = useCallback(() => {
    setActiveIndex((curr) =>
      curr === null ? null : (curr - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
    );
  }, []);

  const showNext = useCallback(() => {
    setActiveIndex((curr) => (curr === null ? null : (curr + 1) % GALLERY_PHOTOS.length));
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      else if (e.key === 'ArrowLeft') showPrev();
      else if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, showNext, showPrev]);

  const activePhoto = activeIndex !== null ? GALLERY_PHOTOS[activeIndex] : null;

  return (
    <section
      id="pre-wedding"
      ref={ref}
      className="relative w-full min-h-[100dvh] paper-surface border-b border-[#c9ab6f]/30 flex flex-col items-center justify-center py-16 sm:py-20 overflow-hidden"
    >
      <div
        className={`w-full max-w-[1160px] mx-auto px-5 sm:px-8 text-center mb-8 sm:mb-10 reveal-item ${
          visible ? 'is-visible' : ''
        }`}
      >
        <h2 className="font-display text-[30px] sm:text-[38px] lg:text-[42px] leading-[1.15] text-[#2f301e] text-balance">
          Photo Gallery
        </h2>
      </div>

      {/* Mobile Horizontal Snap-Scroll Carousel (< md) */}
      <div
        ref={carouselRef}
        className={`md:hidden w-full flex items-center gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-6 px-6 pb-2 no-scrollbar reveal-item ${
          visible ? 'is-visible' : ''
        }`}
      >
        {GALLERY_PHOTOS.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`View photo ${index + 1} of ${GALLERY_PHOTOS.length}: ${photo.alt}`}
            className={`snap-center shrink-0 rounded-lg overflow-hidden border border-[#b08d47]/50 bg-[#f6eedb] shadow-[0_10px_28px_-14px_rgba(47,48,30,0.28)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73561f] ${photo.mobileSizeClass}`}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover ${photo.objectPosition || 'object-center'}`}
            />
          </button>
        ))}
      </div>

      {/* Desktop Balanced 4-Column Editorial Grid (md+) */}
      <div
        className={`hidden md:grid md:grid-cols-4 md:gap-4 lg:gap-5 w-full max-w-[1160px] mx-auto px-6 lg:px-8 items-stretch reveal-item ${
          visible ? 'is-visible' : ''
        }`}
      >
        {GALLERY_PHOTOS.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`View photo ${index + 1} of ${GALLERY_PHOTOS.length}: ${photo.alt}`}
            className={`group relative rounded-lg overflow-hidden border border-[#b08d47]/45 bg-[#f6eedb] shadow-[0_10px_28px_-16px_rgba(47,48,30,0.26)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73561f] transition-transform duration-300 hover:-translate-y-0.5 ${photo.gridClass} ${photo.aspectClass}`}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              referrerPolicy="no-referrer"
              className={`w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] ${photo.fitClass} ${
                photo.objectPosition || 'object-center'
              }`}
            />
          </button>
        ))}
      </div>

      {/* Full-Screen Lightbox */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photo ${activeIndex + 1} of ${GALLERY_PHOTOS.length}`}
          onClick={() => setActiveIndex(null)}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
            const diff = endX - touchStartXRef.current;
            touchStartXRef.current = null;
            if (Math.abs(diff) > 45) {
              if (diff > 0) showPrev();
              else showNext();
            }
          }}
          className="fixed inset-0 z-50 bg-[#2f301e]/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-6"
        >
          {/* Top Bar */}
          <div
            className="fixed top-4 left-4 right-4 sm:top-6 sm:left-6 sm:right-6 flex items-center justify-between z-60"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-serif-body text-[15px] sm:text-[16px] tracking-[0.06em] text-[#fbf5e5] bg-[#2f301e]/60 backdrop-blur-sm px-3.5 py-1.5 rounded-md border border-[#c9ab6f]/40 tabular-nums">
              {activeIndex + 1} / {GALLERY_PHOTOS.length} · Photo Gallery
            </p>
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close photo viewer"
              className="w-11 h-11 rounded-full bg-[#f6eedb] hover:bg-[#ede0c0] text-[#2f301e] border border-[#b08d47] flex items-center justify-center cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbf5e5]"
            >
              <X className="w-5 h-5" strokeWidth={1.8} />
            </button>
          </div>

          {/* Prev Arrow */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              showPrev();
            }}
            aria-label="Previous photo"
            className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 z-60 w-11 h-11 rounded-full bg-[#f6eedb]/95 hover:bg-[#ede0c0] text-[#2f301e] border border-[#b08d47] flex items-center justify-center cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbf5e5]"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={1.8} />
          </button>

          {/* Image Container */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[92vw] md:max-w-[820px] max-h-[80dvh] flex items-center justify-center"
          >
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[80dvh] w-auto h-auto rounded-lg object-contain bg-[#f6eedb] border border-[#b08d47]/60 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.55)]"
            />
          </div>

          {/* Next Arrow */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              showNext();
            }}
            aria-label="Next photo"
            className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-60 w-11 h-11 rounded-full bg-[#f6eedb]/95 hover:bg-[#ede0c0] text-[#2f301e] border border-[#b08d47] flex items-center justify-center cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbf5e5]"
          >
            <ChevronRight className="w-5 h-5" strokeWidth={1.8} />
          </button>
        </div>
      )}
    </section>
  );
}
