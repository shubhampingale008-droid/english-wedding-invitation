export function RAMonogram() {
  return (
    <div className="relative inline-flex items-center justify-center select-none px-4 py-1">
      {/* Left subtle gold leaves & stem */}
      <svg
        viewBox="0 0 44 64"
        aria-hidden="true"
        className="w-7 h-10 sm:w-8 sm:h-11 -mr-1.5 text-[#9e7d3b] shrink-0"
      >
        <path
          d="M36 52C28 43 22 33 17 20"
          fill="none"
          stroke="#9e7d3b"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M23 35C16 36 10 32 7 26C14 26 20 29 23 35Z"
          fill="#b89852"
          fillOpacity="0.72"
        />
        <path
          d="M19 25C14 22 10 16 11 9C16 13 20 19 19 25Z"
          fill="#c4a664"
          fillOpacity="0.68"
        />
        <circle cx="15" cy="40" r="2.8" fill="#c7656b" fillOpacity="0.92" />
      </svg>

      {/* Monogram Letters */}
      <span className="font-display text-[2.65rem] sm:text-[3.1rem] leading-none tracking-[0.06em] text-[#2f301e] font-normal">
        RA
      </span>

      {/* Right subtle gold leaves & coral berry */}
      <svg
        viewBox="0 0 44 64"
        aria-hidden="true"
        className="w-7 h-10 sm:w-8 sm:h-11 -ml-1.5 text-[#9e7d3b] shrink-0"
      >
        <path
          d="M8 14C16 22 22 32 27 46"
          fill="none"
          stroke="#9e7d3b"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M21 29C28 28 34 32 37 38C30 38 24 35 21 29Z"
          fill="#b89852"
          fillOpacity="0.72"
        />
        <path
          d="M17 20C21 15 26 11 32 10C28 16 23 20 17 20Z"
          fill="#c4a664"
          fillOpacity="0.68"
        />
        <circle cx="29" cy="22" r="2.8" fill="#c7656b" fillOpacity="0.92" />
      </svg>
    </div>
  );
}
