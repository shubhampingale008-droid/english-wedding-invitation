/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useRef, useState } from 'react';
import {
  ART,
  SHLOKA_HEADING,
  SHLOKA_LINE_1,
  SHLOKA_LINE_2,
} from './data/wedding';
import { useAutoScroll } from './hooks/useAutoScroll';
import { useReveal } from './hooks/useReveal';
import { useWeddingAudio } from './hooks/useWeddingAudio';
import { CelebrationSection } from './components/CelebrationSection';
import { MusicToggle } from './components/MusicToggle';
import { PetalShower } from './components/PetalShower';
import { PhotoGallerySection } from './components/PhotoGallerySection';
import { RsvpSection } from './components/RsvpSection';
import { ScrollSection } from './components/ScrollSection';
import { SendWishesSection } from './components/SendWishesSection';
import { SharePhotosSection } from './components/SharePhotosSection';
import { VenueSection } from './components/VenueSection';

function renderWords(text: string, startDelayMs: number, stepMs: number) {
  const words = text.split(' ');
  return words.map((word, idx) => (
    <span
      key={`${word}-${idx}`}
      className="shloka-word mr-[0.28em] last:mr-0"
      style={{ '--word-delay': `${startDelayMs + idx * stepMs}ms` } as React.CSSProperties}
    >
      {word}
    </span>
  ));
}

function GaneshSection() {
  return (
    <section
      id="ganesh"
      className="relative w-full min-h-[100dvh] h-[100dvh] bg-[#f4eee0] border-b border-[#c9ab6f]/30 overflow-hidden flex flex-col items-center"
    >
      {/* Full-viewport edge-to-edge Ganesh artwork switching wide / portrait via <picture> */}
      <picture className="absolute inset-0 w-full h-full block">
        <source media="(orientation: landscape)" srcSet={ART.ganeshWide} />
        <img
          src={ART.ganeshPortrait}
          alt="Lord Ganesh seated on a pink lotus"
          className="w-full h-full object-cover object-center select-none pointer-events-none"
        />
      </picture>

      {/* Devanagari Mantra fading in word-by-word with clear breathing space above Ganesha's crown */}
      <div className="relative z-10 w-full max-w-[780px] mx-auto px-5 pt-[10.5vh] landscape:pt-[4vh] text-center">
        <p className="font-devanagari text-[22px] sm:text-[26px] lg:text-[28px] font-medium tracking-[0.02em] text-[#3a2c15] drop-shadow-[0_1px_12px_rgba(251,245,229,0.85)] leading-[1.4]">
          {renderWords(SHLOKA_HEADING, 220, 260)}
        </p>

        <p className="font-devanagari text-[16px] sm:text-[19px] lg:text-[21px] font-normal text-[#3a2c15] drop-shadow-[0_1px_12px_rgba(251,245,229,0.85)] leading-[1.65] mt-2.5 sm:mt-3">
          {renderWords(SHLOKA_LINE_1, 1300, 240)}
        </p>

        <p className="font-devanagari text-[16px] sm:text-[19px] lg:text-[21px] font-normal text-[#3a2c15] drop-shadow-[0_1px_12px_rgba(251,245,229,0.85)] leading-[1.65] mt-0.5">
          {renderWords(SHLOKA_LINE_2, 2300, 200)}
        </p>
      </div>
    </section>
  );
}

function BlessingsSection() {
  const { ref, visible } = useReveal(0.18);

  return (
    <section
      id="blessings"
      ref={ref}
      className="relative w-full min-h-[100dvh] paper-surface border-b border-[#c9ab6f]/30 flex flex-col items-center justify-center overflow-hidden px-5 sm:px-8 pt-[26vh] pb-[23vh] sm:pt-[22vh] sm:pb-[26vh]"
    >
      {/* Hanging brass bells top-right */}
      <div
        className={`absolute top-0 right-[3%] sm:right-[10%] reveal-art-down ${
          visible ? 'is-visible' : ''
        }`}
      >
        <img
          src={ART.bellsTr}
          alt=""
          aria-hidden="true"
          className={`art-blend h-auto w-auto max-h-[23vh] sm:max-h-[30vh] lg:max-h-[34vh] ${
            visible ? 'bells-sway' : ''
          }`}
        />
      </div>

      {/* 3 Pink Lotuses bottom */}
      <img
        src={ART.lotusesBottom}
        alt=""
        aria-hidden="true"
        className={`art-blend absolute bottom-0 left-1/2 -translate-x-1/2 h-auto w-auto max-h-[19vh] sm:max-h-[23vh] max-w-[92vw] reveal-art-up ${
          visible ? 'is-visible' : ''
        }`}
      />

      <div
        className={`relative z-10 w-full max-w-[680px] mx-auto text-center reveal-item ${
          visible ? 'is-visible' : ''
        }`}
      >
        <p className="font-serif-body italic text-[19px] sm:text-[22px] text-[#433f2b] mb-6 sm:mb-7">
          With the blessings of
        </p>

        <h2 className="font-display text-[30px] sm:text-[42px] lg:text-[46px] leading-[1.2] text-[#2f301e] text-balance">
          Late Kusum Pingale
        </h2>

        <p className="font-serif-body italic text-[19px] sm:text-[22px] text-[#574e36] my-3">
          and
        </p>

        <h2 className="font-display text-[30px] sm:text-[42px] lg:text-[46px] leading-[1.2] text-[#2f301e] text-balance">
          Late Hiralal Pingale
        </h2>
      </div>
    </section>
  );
}

function FamiliesSection() {
  const { ref, visible } = useReveal(0.18);

  return (
    <section
      id="families"
      ref={ref}
      className="relative w-full min-h-[100dvh] paper-surface border-b border-[#c9ab6f]/30 flex flex-col items-center justify-center overflow-hidden px-5 sm:px-8 pt-[24vh] pb-[25vh] sm:pt-[20vh] sm:pb-[26vh]"
    >
      {/* Top-left yellow/pink vine */}
      <img
        src={ART.floralTlYellow}
        alt=""
        aria-hidden="true"
        className={`art-blend absolute top-0 left-0 h-auto w-auto max-h-[21vh] sm:max-h-[28vh] lg:max-h-[34vh] max-w-[52vw] reveal-art-left ${
          visible ? 'is-visible' : ''
        }`}
      />

      {/* Bottom-right rose */}
      <img
        src={ART.floralBrRose}
        alt=""
        aria-hidden="true"
        className={`art-blend absolute bottom-0 right-0 h-auto w-auto max-h-[21vh] sm:max-h-[28vh] lg:max-h-[34vh] max-w-[55vw] reveal-art-right ${
          visible ? 'is-visible' : ''
        }`}
      />

      <div
        className={`relative z-10 w-full max-w-[680px] mx-auto text-center reveal-item ${
          visible ? 'is-visible' : ''
        }`}
      >
        <p className="font-serif-body italic text-[20px] sm:text-[23px] leading-[1.48] text-[#3d3926] max-w-[520px] mx-auto">
          <span className="font-medium not-italic text-[#2f301e]">
            Megha Pingale and Shirishkumar Pingale
          </span>
          <br />
          request your gracious presence at the wedding of
        </p>

        <h2 className="font-display text-[36px] sm:text-[48px] lg:text-[54px] leading-[1.15] text-[#2f301e] mt-7 sm:mt-8">
          Rutuja
        </h2>

        <p className="font-serif-body italic text-[19px] sm:text-[22px] text-[#574e36] my-2.5">
          and
        </p>

        <h2 className="font-display text-[36px] sm:text-[48px] lg:text-[54px] leading-[1.15] text-[#2f301e]">
          Aditya
        </h2>

        <p className="font-serif-body italic text-[18px] sm:text-[20px] text-[#574e36] mt-4">
          (Son of Kavita Dantale and Ravindra Dantale)
        </p>
      </div>
    </section>
  );
}

export default function App() {
  const [scrollOpen, setScrollOpen] = useState(false);
  const [petalBurstKey, setPetalBurstKey] = useState(0);
  const scrollOpenRef = useRef(false);
  const scrollOpenedOnceRef = useRef(false);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const { isPlaying, play, toggleMute } = useWeddingAudio();

  // Synchronous handler called directly from user click or auto-scroll arrival
  const handleScrollOpen = useCallback(
    (fromUserGesture = false) => {
      if (!scrollOpenRef.current) {
        scrollOpenRef.current = true;
        scrollOpenedOnceRef.current = true;
        setScrollOpen(true);
        setPetalBurstKey((k) => k + 1);
      }
      if (fromUserGesture) {
        play(true);
      }
    },
    [play]
  );

  // Called synchronously inside the scroll's onClick handler (NOT inside a state updater)
  const handleToggleScroll = useCallback(() => {
    if (!scrollOpenRef.current) {
      handleScrollOpen(true);
    } else {
      scrollOpenRef.current = false;
      setScrollOpen(false);
    }
  }, [handleScrollOpen]);

  const handleArriveScroll = useCallback(() => {
    if (!scrollOpenedOnceRef.current) {
      handleScrollOpen(false);
    }
  }, [handleScrollOpen]);

  useAutoScroll({
    onArriveScrollSection: handleArriveScroll,
    carouselRef,
  });

  return (
    <main className="w-full min-h-[100dvh] bg-[#fbf5e5] text-[#2f301e] overflow-x-clip">
      {/* 1. Shri Ganesh */}
      <GaneshSection />

      {/* 2. Rolled Paper Scroll */}
      <ScrollSection isOpen={scrollOpen} onToggle={handleToggleScroll} />

      {/* 3. With the blessings of */}
      <BlessingsSection />

      {/* 4. The Families */}
      <FamiliesSection />

      {/* 5. The Celebrations (Shubh Vivah only) */}
      <CelebrationSection />

      {/* 6. The Venue */}
      <VenueSection />

      {/* 7. RSVP (before Photo Gallery, no footer) */}
      <RsvpSection />

      {/* 8. Photo Gallery (7 photos) */}
      <PhotoGallerySection carouselRef={carouselRef} />

      {/* 9. Send Your Wishes */}
      <SendWishesSection />

      {/* 10. Share Photos (final section, includes footer credit) */}
      <SharePhotosSection />

      {/* Portal Falling Petals (~7s on scroll open) */}
      <PetalShower burstKey={petalBurstKey} />

      {/* Floating Corner Music Toggle */}
      <MusicToggle isPlaying={isPlaying} onToggle={toggleMute} />
    </main>
  );
}
