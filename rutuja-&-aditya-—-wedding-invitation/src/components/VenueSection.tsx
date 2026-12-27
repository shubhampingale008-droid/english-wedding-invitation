import { MapPin } from 'lucide-react';
import { ART, WEDDING } from '../data/wedding';
import { useReveal } from '../hooks/useReveal';

export function VenueSection() {
  const { ref, visible } = useReveal(0.16);

  return (
    <section
      id="venue"
      ref={ref}
      className="relative w-full min-h-[100dvh] paper-surface border-b border-[#c9ab6f]/30 flex flex-col items-center justify-center overflow-hidden px-5 sm:px-8 pt-[21vh] pb-[44vh] md:py-24"
    >
      {/* Top-right venue floral vine */}
      <img
        src={ART.venueTr}
        alt=""
        aria-hidden="true"
        className={`art-blend absolute top-0 right-0 h-auto w-auto max-h-[18vh] md:max-h-[30vh] lg:max-h-[34vh] max-w-[55vw] reveal-art-down ${
          visible ? 'is-visible' : ''
        }`}
      />

      {/* Bottom art — Mobile full width */}
      <img
        src={ART.venueBottom}
        alt=""
        aria-hidden="true"
        className={`md:hidden art-blend absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[560px] max-h-[38vh] object-contain object-bottom reveal-art-up ${
          visible ? 'is-visible' : ''
        }`}
      />

      {/* Bottom art — Tablet / Desktop lossless split anchored left & right at matching 1:1 heights */}
      <img
        src={ART.venueBottomLeft}
        alt=""
        aria-hidden="true"
        className={`hidden md:block art-blend absolute bottom-0 left-0 md:h-[42vh] lg:h-[48vh] xl:h-[54vh] w-auto object-contain object-bottom reveal-art-up ${
          visible ? 'is-visible' : ''
        }`}
      />
      <img
        src={ART.venueBottomRight}
        alt=""
        aria-hidden="true"
        className={`hidden md:block art-blend absolute bottom-0 right-0 md:h-[42vh] lg:h-[48vh] xl:h-[54vh] w-auto object-contain object-bottom reveal-art-up ${
          visible ? 'is-visible' : ''
        }`}
      />

      {/* Center Venue Details (no footer here — footer is at bottom of #share-photos) */}
      <div
        className={`relative z-10 w-full max-w-[560px] mx-auto text-center reveal-item ${
          visible ? 'is-visible' : ''
        }`}
      >
        <p className="font-serif-body uppercase tracking-[0.22em] text-[12px] sm:text-[13px] text-[#73561f] font-medium mb-3">
          The Venue
        </p>

        <a
          href={WEDDING.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#73561f] rounded-md"
        >
          <h2 className="font-display text-[34px] sm:text-[46px] lg:text-[50px] leading-[1.12] text-[#2f301e] group-hover:text-[#684d1a] transition-colors duration-200 text-balance">
            {WEDDING.venueLine1}
          </h2>

          <p className="font-serif-body text-[18px] sm:text-[21px] leading-[1.5] text-[#433f2b] mt-4">
            {WEDDING.venueAddressLines.map((line, i) => (
              <span key={line}>
                {line}
                {i < WEDDING.venueAddressLines.length - 1 && <br />}
              </span>
            ))}
          </p>
        </a>

        <div className="mt-7">
          <a
            href={WEDDING.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-full bg-[#f6eedb] hover:bg-[#ede0c0] border border-[#9e7d3b] text-[#3a2c15] font-serif-body text-[17px] font-medium tracking-[0.02em] transition-colors duration-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73561f]"
          >
            <MapPin className="w-4 h-4 text-[#73561f] shrink-0" strokeWidth={1.8} />
            <span>Open in Google Maps</span>
          </a>
        </div>
      </div>
    </section>
  );
}
