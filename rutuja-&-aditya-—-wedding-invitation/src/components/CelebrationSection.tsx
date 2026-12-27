import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ART } from '../data/wedding';
import { useReveal } from '../hooks/useReveal';

function ShubhVivahCardContent({ enlarged = false }: { enlarged?: boolean }) {
  return (
    <div className="relative w-full aspect-[9/16] bg-[#fbf5e6] overflow-hidden select-none">
      {/* Exact Shubh Vivah watercolor background artwork */}
      <img
        src={ART.vivahBg}
        alt="Shubh Vivah watercolor card artwork"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
      />

      {/* Right-aligned typography matching the reference PDF card placement */}
      <div
        className={`relative z-10 h-full w-full flex flex-col justify-start items-end text-right ${
          enlarged ? 'pt-[20%] pr-[9%] pl-[32%]' : 'pt-[19%] pr-[8%] pl-[31%]'
        }`}
      >
        <span
          className={`font-display text-[#684d1a] leading-none tracking-[0.06em] ${
            enlarged ? 'text-[clamp(2rem,4.5vw,2.75rem)]' : 'text-[2.1rem] sm:text-[2.3rem]'
          }`}
        >
          12TH
        </span>

        <span
          className={`font-serif-body uppercase tracking-[0.16em] text-[#73561f] font-medium mt-1.5 ${
            enlarged ? 'text-[13px] sm:text-[14px]' : 'text-[11px] sm:text-[12px]'
          }`}
        >
          Feb 2027, Friday
        </span>

        <p
          className={`font-serif-body italic text-[#433f2b] leading-[1.38] mt-3 max-w-[205px] ${
            enlarged ? 'text-[16px] sm:text-[18px] max-w-[235px]' : 'text-[14px] sm:text-[15px]'
          }`}
        >
          Join us for the auspicious wedding ceremony as two hearts begin a new journey together
        </p>

        <h3
          className={`font-display text-[#2f301e] leading-[1.12] mt-4 tracking-[0.03em] ${
            enlarged ? 'text-[clamp(1.75rem,3.6vw,2.35rem)]' : 'text-[1.75rem] sm:text-[1.9rem]'
          }`}
        >
          Shubh Vivah
        </h3>

        <p
          className={`font-serif-body font-medium text-[#684d1a] tracking-[0.04em] mt-3 ${
            enlarged ? 'text-[16px] sm:text-[18px]' : 'text-[14.5px] sm:text-[15.5px]'
          }`}
        >
          Muhurat · 11:35 am
        </p>

        <p
          className={`font-serif-body text-[#3d3926] leading-[1.38] mt-2.5 ${
            enlarged ? 'text-[15px] sm:text-[17px]' : 'text-[13.5px] sm:text-[14.5px]'
          }`}
        >
          at Madhura Lawns,
          <br />
          Ravet, Pune
        </p>
      </div>
    </div>
  );
}

export function CelebrationSection() {
  const { ref, visible } = useReveal(0.16);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalOpen]);

  return (
    <section
      id="celebrations"
      ref={ref}
      className="relative w-full min-h-[100dvh] paper-surface border-b border-[#c9ab6f]/30 flex flex-col items-center justify-center px-5 sm:px-8 py-16 sm:py-20"
    >
      <div
        className={`w-full max-w-[1100px] mx-auto flex flex-col items-center text-center reveal-item ${
          visible ? 'is-visible' : ''
        }`}
      >
        <p className="font-serif-body uppercase tracking-[0.2em] text-[12px] sm:text-[13px] text-[#73561f] font-medium mb-2">
          Tap a card to open
        </p>

        <h2 className="font-display text-[30px] sm:text-[38px] lg:text-[42px] leading-[1.15] text-[#2f301e] mb-8 sm:mb-10 text-balance">
          The Celebrations
        </h2>

        {/* Single Centered Shubh Vivah Card */}
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          aria-label="Open Shubh Vivah invitation card full screen"
          className="group w-full max-w-[320px] sm:max-w-[340px] mx-auto rounded-lg overflow-hidden border border-[#b08d47]/55 shadow-[0_14px_38px_-16px_rgba(47,48,30,0.28)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 active:scale-[0.99] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#73561f]"
        >
          <ShubhVivahCardContent />
        </button>
      </div>

      {/* Full-Screen 9:16 Modal (Escape / Close button, no prev/next arrows) */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shubh Vivah Ceremony Details"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 bg-[#2f301e]/78 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        >
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            aria-label="Close card viewer"
            className="fixed top-4 right-4 sm:top-6 sm:right-6 z-60 w-11 h-11 rounded-full bg-[#f6eedb] hover:bg-[#ede0c0] text-[#2f301e] border border-[#b08d47] flex items-center justify-center cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbf5e5]"
          >
            <X className="w-5 h-5" strokeWidth={1.8} />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[400px] sm:max-w-[430px] max-h-[88dvh] aspect-[9/16] rounded-lg overflow-hidden shadow-[0_24px_60px_-14px_rgba(0,0,0,0.5)] border border-[#b08d47]/65"
          >
            <ShubhVivahCardContent enlarged />
          </div>
        </div>
      )}
    </section>
  );
}
