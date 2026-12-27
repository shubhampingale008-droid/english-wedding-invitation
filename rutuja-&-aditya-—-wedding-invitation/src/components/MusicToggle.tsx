import { Volume2, VolumeX } from 'lucide-react';

interface MusicToggleProps {
  isPlaying: boolean;
  onToggle: () => void;
}

export function MusicToggle({ isPlaying, onToggle }: MusicToggleProps) {
  return (
    <button
      type="button"
      data-music-toggle="true"
      onClick={onToggle}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? 'Mute background music' : 'Play background music'}
      title={isPlaying ? 'Mute music' : 'Play music'}
      className="fixed z-40 right-4 bottom-4 sm:right-6 sm:bottom-6 mb-[env(safe-area-inset-bottom)] mr-[env(safe-area-inset-right)] w-11 h-11 rounded-full bg-[#f6eedb]/95 hover:bg-[#ede0c0] text-[#684d1a] border border-[#b08d47]/80 shadow-[0_6px_20px_-6px_rgba(58,44,21,0.3)] backdrop-blur-sm flex items-center justify-center transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73561f]"
    >
      {isPlaying ? (
        <Volume2 className="w-[18px] h-[18px]" strokeWidth={1.8} />
      ) : (
        <VolumeX className="w-[18px] h-[18px]" strokeWidth={1.8} />
      )}
    </button>
  );
}
