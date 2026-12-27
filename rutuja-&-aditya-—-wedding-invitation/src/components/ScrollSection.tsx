import { useState } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { ART, WEDDING } from '../data/wedding';
import { useReveal } from '../hooks/useReveal';
import { RAMonogram } from './RAMonogram';

interface ScrollSectionProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function ScrollSection({ isOpen, onToggle }: ScrollSectionProps) {
  const { ref, visible } = useReveal(0.18);
  const [showCalendarAction, setShowCalendarAction] = useState(false);

  const handleRollerClick = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    onToggle();
  };

  return (
    <section
      id="scroll"
      ref={ref}
      className="relative w-full min-h-[100dvh] paper-surface border-b border-[#c9ab6f]/30 flex flex-col items-center justify-center overflow-hidden px-5 sm:px-8 pt-[17vh] pb-[20vh] sm:pt-[19vh] sm:pb-[22vh]"
    >
      {/* Top-left rose cluster */}
      <img
        src={ART.floralTlRose}
        alt=""
        aria-hidden="true"
        className={`art-blend absolute top-0 left-0 h-auto w-auto max-h-[16vh] sm:max-h-[21vh] lg:max-h-[24vh] max-w-[60vw] reveal-art-left ${
          visible ? 'is-visible' : ''
        }`}
      />

      {/* Bottom-right rose cluster */}
      <img
        src={ART.floralBrRose}
        alt=""
        aria-hidden="true"
        className={`art-blend absolute bottom-0 right-0 h-auto w-auto max-h-[24vh] sm:max-h-[30vh] lg:max-h-[36vh] max-w-[62vw] reveal-art-right ${
          visible ? 'is-visible' : ''
        }`}
      />

      {/* Center Scroll Assembly */}
      <div
        className={`relative z-10 w-full max-w-[360px] sm:max-w-[400px] mx-auto flex flex-col items-center reveal-item ${
          visible ? 'is-visible' : ''
        }`}
      >
        {/* Top Wooden Roller */}
        <button
          type="button"
          onClick={handleRollerClick}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Roll the scroll back up' : 'Tap the scroll to open'}
          className="relative z-20 w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#73561f] rounded-full transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99]"
        >
          <img
            src={ART.scrollRoller}
            alt="Scroll roller"
            className="w-full h-auto art-blend block"
          />
        </button>

        {/* Scroll Parchment Paper Body */}
        <div
          onClick={onToggle}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onToggle();
            }
          }}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Wedding invitation scroll content' : 'Tap the scroll to open'}
          className="relative z-10 w-[88%] scroll-paper border-x border-[#b08d47]/45 overflow-hidden cursor-pointer transition-[max-height] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] -mt-1 -mb-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73561f]"
          style={{
            maxHeight: isOpen ? '620px' : '128px',
          }}
        >
          <div className="px-6 sm:px-8 pt-6 pb-8 text-center flex flex-col items-center">
            {/* RA Monogram (always visible even when closed) */}
            <div className="mb-3">
              <RAMonogram />
            </div>

            {/* Revealed Content inside Scroll */}
            <div
              className={`w-full flex flex-col items-center transition-all duration-700 ${
                isOpen
                  ? 'opacity-100 translate-y-0 delay-200'
                  : 'opacity-0 translate-y-3 pointer-events-none'
              }`}
              onClick={(e) => {
                if (isOpen) e.stopPropagation();
              }}
            >
              <p className="font-serif-body uppercase tracking-[0.22em] text-[12px] sm:text-[13px] text-[#73561f] font-medium mb-4">
                Wedding Invitation
              </p>

              <h2 className="font-display text-[26px] sm:text-[32px] leading-[1.18] text-[#2f301e] text-balance">
                {WEDDING.brideFull}
              </h2>

              <p className="font-serif-body italic text-[17px] text-[#574e36] my-1.5">
                and
              </p>

              <h2 className="font-display text-[26px] sm:text-[32px] leading-[1.18] text-[#2f301e] text-balance mb-6">
                {WEDDING.groomFull}
              </h2>

              {/* Clickable Date Pill */}
              <button
                type="button"
                onClick={() => setShowCalendarAction((prev) => !prev)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] rounded-full bg-[#f6eedb] hover:bg-[#ede0c0] border border-[#b08d47]/80 text-[#3a2c15] font-serif-body text-[16px] sm:text-[17px] font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73561f]"
              >
                <Calendar className="w-4 h-4 text-[#73561f] shrink-0" strokeWidth={1.75} />
                <span>{WEDDING.dateLabel}</span>
              </button>

              {/* Helper Text */}
              <p className="font-serif-body italic text-[13px] sm:text-[14px] text-[#574e36] mt-2">
                Tap the date to add to Google Calendar
              </p>

              {/* Expandable Add to Google Calendar Link */}
              {showCalendarAction && (
                <a
                  href={WEDDING.googleCalendarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] rounded-md bg-[#73561f] hover:bg-[#5e4518] text-[#fbf5e5] font-serif-body text-[15px] tracking-[0.04em] transition-colors duration-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73561f]"
                >
                  <Calendar className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <span>Add to Google Calendar</span>
                </a>
              )}

              {/* Clickable Venue Link */}
              <a
                href={WEDDING.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-1.5 font-serif-body text-[16px] sm:text-[17px] font-medium text-[#684d1a] hover:text-[#2f301e] underline decoration-[#b08d47] underline-offset-4 transition-colors duration-200 min-h-[40px]"
              >
                <MapPin className="w-4 h-4 text-[#73561f] shrink-0" strokeWidth={1.75} />
                <span>{WEDDING.venueShort}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Wooden Roller */}
        <button
          type="button"
          onClick={handleRollerClick}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Roll the scroll back up' : 'Tap the scroll to open'}
          className="relative z-20 w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#73561f] rounded-full transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99]"
        >
          <img
            src={ART.scrollRoller}
            alt="Scroll bottom roller"
            className="w-full h-auto art-blend block"
          />
        </button>

        {/* Subtle Toggle Hint */}
        <button
          type="button"
          onClick={onToggle}
          className="mt-4 inline-flex items-center gap-2 font-serif-body italic text-[14px] sm:text-[15px] text-[#574e36] hover:text-[#2f301e] transition-colors duration-200 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73561f]"
        >
          <span>{isOpen ? 'Tap to roll the scroll back up' : 'Tap the scroll to open'}</span>
        </button>
      </div>
    </section>
  );
}
