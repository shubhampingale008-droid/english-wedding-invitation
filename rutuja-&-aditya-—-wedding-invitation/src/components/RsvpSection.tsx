import { useState } from 'react';
import { Check, Copy, Phone } from 'lucide-react';
import { ART, RSVP_CONTACTS } from '../data/wedding';
import { useReveal } from '../hooks/useReveal';

export function RsvpSection() {
  const { ref, visible } = useReveal(0.18);
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  const handleCopy = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhone(phone);
      window.setTimeout(() => {
        setCopiedPhone((curr) => (curr === phone ? null : curr));
      }, 2000);
    } catch {
      // Fallback silent copy attempt
      const area = document.createElement('textarea');
      area.value = phone;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        setCopiedPhone(phone);
        window.setTimeout(() => {
          setCopiedPhone((curr) => (curr === phone ? null : curr));
        }, 2000);
      } finally {
        document.body.removeChild(area);
      }
    }
  };

  return (
    <section
      id="rsvp"
      ref={ref}
      className="relative w-full min-h-[100dvh] paper-surface border-b border-[#c9ab6f]/30 flex flex-col items-center justify-center overflow-hidden px-5 sm:px-8 pt-[17vh] pb-[22vh] sm:pt-[22vh] sm:pb-[26vh] lg:pt-[26vh] lg:pb-[30vh]"
    >
      {/* Top-right rose (strictly tucked in corner) */}
      <img
        src={ART.floralTrRose}
        alt=""
        aria-hidden="true"
        className={`art-blend absolute top-0 right-0 h-auto w-auto max-h-[14vh] sm:max-h-[20vh] lg:max-h-[24vh] max-w-[55vw] reveal-art-down ${
          visible ? 'is-visible' : ''
        }`}
      />

      {/* Bottom-left rose (strictly tucked in corner) */}
      <img
        src={ART.floralBlRose}
        alt=""
        aria-hidden="true"
        className={`art-blend absolute bottom-0 left-0 h-auto w-auto max-h-[18vh] sm:max-h-[22vh] lg:max-h-[26vh] max-w-[58vw] reveal-art-up ${
          visible ? 'is-visible' : ''
        }`}
      />

      <div
        className={`relative z-10 w-full max-w-[540px] mx-auto text-center reveal-item ${
          visible ? 'is-visible' : ''
        }`}
      >
        <p className="font-serif-body italic text-[18px] sm:text-[21px] leading-[1.55] text-[#433f2b] max-w-[440px] mx-auto mb-6 sm:mb-8">
          Your gracious presence will make our celebration truly special. We look forward to
          celebrating this joyous occasion with you.
        </p>

        <h2 className="font-display text-[36px] sm:text-[46px] leading-[1.1] tracking-[0.06em] text-[#2f301e] mb-8">
          RSVP
        </h2>

        <div className="divide-y divide-[#b08d47]/35 border-y border-[#b08d47]/35">
          {RSVP_CONTACTS.map((contact) => {
            const isCopied = copiedPhone === contact.phoneDisplay;
            return (
              <div
                key={contact.phoneDisplay}
                className="py-4 px-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4"
              >
                <div className="text-center sm:text-left">
                  <p className="font-serif-body text-[19px] sm:text-[21px] font-medium text-[#2f301e] leading-tight">
                    {contact.name}
                  </p>
                  <p className="font-serif-body italic text-[15px] text-[#574e36] mt-0.5">
                    {contact.relation}
                  </p>
                </div>

                <div className="flex items-center justify-center sm:justify-end gap-2">
                  <a
                    href={contact.phoneHref}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md bg-[#f6eedb] hover:bg-[#ede0c0] border border-[#b08d47]/70 text-[#3a2c15] font-serif-body text-[16px] tabular-nums transition-colors duration-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73561f]"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#73561f] shrink-0" strokeWidth={1.8} />
                    <span>{contact.phoneDisplay}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopy(contact.phoneDisplay)}
                    aria-label={`Copy phone number for ${contact.name}`}
                    className="inline-flex items-center justify-center gap-1 px-2.5 py-2 min-h-[40px] min-w-[40px] rounded-md bg-[#fbf5e5] hover:bg-[#ede0c0] border border-[#b08d47]/70 text-[#684d1a] text-[13px] font-serif-body transition-colors duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73561f]"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#2e6b3e]" strokeWidth={2.2} />
                        <span className="text-[#2e6b3e]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" strokeWidth={1.8} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
