import { useState } from 'react';
import { Send } from 'lucide-react';
import { ART, WEDDING } from '../data/wedding';
import { useReveal } from '../hooks/useReveal';

export function SendWishesSection() {
  const { ref, visible } = useReveal(0.18);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedMessage = message.trim();
    const trimmedName = name.trim();

    if (!trimmedMessage) {
      setError('Please write a message for the couple first.');
      return;
    }

    setError('');
    const lines = [
      `Wedding Wishes for ${WEDDING.brideFirst} & ${WEDDING.groomFirst}`,
      '',
      trimmedMessage,
    ];
    if (trimmedName) {
      lines.push('', `— ${trimmedName}`);
    }

    const url = `https://wa.me/${WEDDING.whatsappPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  return (
    <section
      id="send-wishes"
      ref={ref}
      className="relative w-full min-h-[100dvh] paper-surface border-b border-[#c9ab6f]/30 flex flex-col items-center justify-center overflow-hidden px-5 sm:px-8 pt-[18vh] pb-20 sm:pt-[22vh] sm:pb-24 lg:pt-[26vh]"
    >
      {/* Top-left rose cluster */}
      <img
        src={ART.floralTlRose}
        alt=""
        aria-hidden="true"
        className={`art-blend absolute top-0 left-0 h-auto w-auto max-h-[15vh] sm:max-h-[20vh] lg:max-h-[24vh] max-w-[50vw] reveal-art-down ${
          visible ? 'is-visible' : ''
        }`}
      />

      {/* Top-right rose cluster */}
      <img
        src={ART.floralTrRose}
        alt=""
        aria-hidden="true"
        className={`art-blend absolute top-0 right-0 h-auto w-auto max-h-[15vh] sm:max-h-[20vh] lg:max-h-[24vh] max-w-[50vw] reveal-art-down ${
          visible ? 'is-visible' : ''
        }`}
      />

      <div
        className={`relative z-10 w-full max-w-[460px] mx-auto text-center reveal-item ${
          visible ? 'is-visible' : ''
        }`}
      >
        <p className="font-serif-body uppercase tracking-[0.2em] text-[12px] sm:text-[13px] text-[#73561f] font-medium mb-2">
          For Rutuja &amp; Aditya
        </p>

        <h2 className="font-display text-[30px] sm:text-[38px] leading-[1.15] text-[#2f301e] mb-8 text-balance">
          Send Your Wishes
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4 text-left" noValidate>
          <div>
            <label htmlFor="wishes-name" className="sr-only">
              Your name
            </label>
            <input
              id="wishes-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full px-4 py-3 min-h-[46px] rounded-md bg-[#fcf8ee] border border-[#b08d47]/80 text-[#2f301e] placeholder:text-[#63593e] placeholder:italic font-serif-body text-[17px] focus:outline-none focus:border-[#73561f] focus:ring-2 focus:ring-[#b08d47]/30 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="wishes-message" className="sr-only">
              Write a message for the couple
            </label>
            <textarea
              id="wishes-message"
              rows={5}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error && e.target.value.trim()) setError('');
              }}
              placeholder="Write a message for the couple"
              className="w-full px-4 py-3 rounded-md bg-[#fcf8ee] border border-[#b08d47]/80 text-[#2f301e] placeholder:text-[#63593e] placeholder:italic font-serif-body text-[17px] leading-relaxed resize-y focus:outline-none focus:border-[#73561f] focus:ring-2 focus:ring-[#b08d47]/30 transition-colors"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="font-serif-body text-[15px] font-medium text-[#8b2c2c] text-center"
            >
              {error}
            </p>
          )}

          <div className="pt-1 text-center">
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-full bg-[#f6eedb] hover:bg-[#ede0c0] border border-[#9e7d3b] text-[#3a2c15] font-serif-body text-[17px] font-medium tracking-[0.02em] transition-colors duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73561f]"
            >
              <Send className="w-4 h-4 text-[#73561f] shrink-0" strokeWidth={1.8} />
              <span>Send wishes on WhatsApp</span>
            </button>

            <p className="font-serif-body italic text-[14px] text-[#574e36] mt-3 tabular-nums">
              Opens WhatsApp ready to send to {WEDDING.whatsappDisplay}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
