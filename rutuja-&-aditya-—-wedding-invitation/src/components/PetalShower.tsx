import { createPortal } from 'react-dom';
import type { CSSProperties } from 'react';

interface PetalSpec {
  left: string;
  size: number;
  duration: string;
  delay: string;
  driftA: string;
  driftB: string;
  driftC: string;
  fill: string;
  stroke: string;
  variant: 'rose' | 'lotus';
}

const PETALS: PetalSpec[] = [
  { left: '4%', size: 22, duration: '6.6s', delay: '0.0s', driftA: '26px', driftB: '-18px', driftC: '12px', fill: '#e08ca4', stroke: '#bf6580', variant: 'rose' },
  { left: '10%', size: 18, duration: '7.1s', delay: '0.45s', driftA: '-22px', driftB: '24px', driftC: '-14px', fill: '#ecafc0', stroke: '#cc7f95', variant: 'lotus' },
  { left: '15%', size: 24, duration: '6.9s', delay: '0.8s', driftA: '30px', driftB: '-24px', driftC: '20px', fill: '#d67892', stroke: '#b45873', variant: 'rose' },
  { left: '21%', size: 19, duration: '6.4s', delay: '0.2s', driftA: '-28px', driftB: '16px', driftC: '-10px', fill: '#f0bcc9', stroke: '#cf8b9e', variant: 'lotus' },
  { left: '27%', size: 23, duration: '7.0s', delay: '1.1s', driftA: '24px', driftB: '-30px', driftC: '16px', fill: '#e396ab', stroke: '#c06c85', variant: 'rose' },
  { left: '32%', size: 17, duration: '6.7s', delay: '0.55s', driftA: '-16px', driftB: '26px', driftC: '-12px', fill: '#d46b87', stroke: '#ad4f68', variant: 'lotus' },
  { left: '38%', size: 25, duration: '7.2s', delay: '0.15s', driftA: '32px', driftB: '-22px', driftC: '14px', fill: '#eaa6b9', stroke: '#c8778e', variant: 'rose' },
  { left: '43%', size: 19, duration: '6.5s', delay: '0.95s', driftA: '-24px', driftB: '20px', driftC: '-18px', fill: '#f2c1cf', stroke: '#d28fa3', variant: 'lotus' },
  { left: '49%', size: 21, duration: '6.8s', delay: '0.35s', driftA: '20px', driftB: '-28px', driftC: '18px', fill: '#dc819b', stroke: '#b85f79', variant: 'rose' },
  { left: '54%', size: 23, duration: '7.1s', delay: '1.35s', driftA: '-30px', driftB: '22px', driftC: '-16px', fill: '#edb0c1', stroke: '#ca7e95', variant: 'lotus' },
  { left: '60%', size: 18, duration: '6.6s', delay: '0.65s', driftA: '28px', driftB: '-16px', driftC: '20px', fill: '#d87690', stroke: '#b35670', variant: 'rose' },
  { left: '66%', size: 24, duration: '7.0s', delay: '0.05s', driftA: '-20px', driftB: '28px', driftC: '-14px', fill: '#f0bcc9', stroke: '#ce8a9d', variant: 'lotus' },
  { left: '72%', size: 20, duration: '6.9s', delay: '1.0s', driftA: '22px', driftB: '-24px', driftC: '12px', fill: '#e599ae', stroke: '#c26f88', variant: 'rose' },
  { left: '78%', size: 22, duration: '6.5s', delay: '0.5s', driftA: '-26px', driftB: '18px', driftC: '-20px', fill: '#d66f8b', stroke: '#b1516c', variant: 'lotus' },
  { left: '84%', size: 19, duration: '7.2s', delay: '0.85s', driftA: '26px', driftB: '-22px', driftC: '14px', fill: '#eeb3c3', stroke: '#cc8298', variant: 'rose' },
  { left: '90%', size: 24, duration: '6.8s', delay: '0.25s', driftA: '-24px', driftB: '26px', driftC: '-12px', fill: '#df8aa2', stroke: '#bc657f', variant: 'lotus' },
  { left: '95%', size: 18, duration: '6.7s', delay: '1.2s', driftA: '-18px', driftB: '20px', driftC: '-16px', fill: '#f1c2d0', stroke: '#cf90a4', variant: 'rose' },
  { left: '13%', size: 16, duration: '7.0s', delay: '1.6s', driftA: '20px', driftB: '-22px', driftC: '10px', fill: '#c8808f', stroke: '#a15e6d', variant: 'lotus' },
  { left: '24%', size: 21, duration: '6.9s', delay: '1.45s', driftA: '-26px', driftB: '18px', driftC: '-16px', fill: '#e69fb2', stroke: '#c2748a', variant: 'rose' },
  { left: '46%', size: 20, duration: '7.1s', delay: '1.75s', driftA: '24px', driftB: '-26px', driftC: '14px', fill: '#d5748f', stroke: '#b15570', variant: 'lotus' },
  { left: '58%', size: 17, duration: '6.6s', delay: '1.5s', driftA: '-22px', driftB: '24px', driftC: '-12px', fill: '#f3c6d3', stroke: '#d494a7', variant: 'rose' },
  { left: '69%', size: 22, duration: '7.2s', delay: '1.85s', driftA: '28px', driftB: '-18px', driftC: '18px', fill: '#df869f', stroke: '#bc617b', variant: 'lotus' },
  { left: '81%', size: 17, duration: '6.8s', delay: '1.65s', driftA: '-20px', driftB: '22px', driftC: '-10px', fill: '#ebb1c1', stroke: '#c98096', variant: 'rose' },
  { left: '35%', size: 20, duration: '7.0s', delay: '1.9s', driftA: '18px', driftB: '-24px', driftC: '16px', fill: '#d97a94', stroke: '#b55b75', variant: 'lotus' },
];

interface PetalShowerProps {
  burstKey: number;
}

export function PetalShower({ burstKey }: PetalShowerProps) {
  if (burstKey <= 0 || typeof document === 'undefined') return null;

  return createPortal(
    <div
      key={burstKey}
      aria-hidden="true"
      className="fixed inset-0 z-50 overflow-hidden pointer-events-none"
    >
      {PETALS.map((petal, idx) => {
        const style: CSSProperties = {
          left: petal.left,
          top: '-36px',
          width: `${petal.size}px`,
          height: `${petal.size}px`,
          '--petal-dur': petal.duration,
          '--petal-delay': petal.delay,
          '--drift-a': petal.driftA,
          '--drift-b': petal.driftB,
          '--drift-c': petal.driftC,
        } as CSSProperties;

        return (
          <svg
            key={idx}
            viewBox="0 0 32 32"
            style={style}
            className="absolute petal-animate drop-shadow-[0_2px_4px_rgba(120,62,78,0.18)]"
          >
            {petal.variant === 'rose' ? (
              <path
                d="M16 3C10.5 6.2 5 12.6 6.2 20.5C7.1 25.8 11.4 29 16 29C20.6 29 24.9 25.8 25.8 20.5C27 12.6 21.5 6.2 16 3Z"
                fill={petal.fill}
                fillOpacity="0.88"
                stroke={petal.stroke}
                strokeWidth="0.6"
              />
            ) : (
              <path
                d="M16 2C11.8 7.6 8.2 14 9.5 21.8C10.5 26.8 13.4 29.2 16 30C18.6 29.2 21.5 26.8 22.5 21.8C23.8 14 20.2 7.6 16 2Z"
                fill={petal.fill}
                fillOpacity="0.86"
                stroke={petal.stroke}
                strokeWidth="0.6"
              />
            )}
          </svg>
        );
      })}
    </div>,
    document.body
  );
}
