import React from 'react';
import { LYRIC_SLOTS } from './notesData';

interface LyricsNoteViewProps {
  lyricIndices: [number, number, number];
  onCycleSlot: (slotIdx: 0 | 1 | 2) => void;
}

export const LyricsNoteView: React.FC<LyricsNoteViewProps> = ({ lyricIndices, onCycleSlot }) => {
  return (
    <div className="bg-black space-y-4">
      <div className="text-xs text-zinc-500 pb-2 border-b border-white/[0.07]">
        Нажимай на выделенные желтым строчки, чтобы менять панчи • 140 BPM
      </div>

      <div className="space-y-4 text-[15px] leading-relaxed text-white">
        <div className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          [Куплет 1 — Kai Angel &amp; 9mice]
        </div>

        <p>
          Полночь бьёт по стеклам, на плечах тяжелый мех,
          <br />Я стою на крыше:{' '}
          <button
            type="button"
            data-testid="lyric-slot-0"
            onClick={() => onCycleSlot(0)}
            className="inline text-[#eab308] underline decoration-[#eab308]/50 underline-offset-4 font-medium active:opacity-60 cursor-pointer"
          >
            «{LYRIC_SLOTS[0][lyricIndices[0]]}»
          </button>{' '}
          — это наш успех.
        </p>

        <p>
          Серебро на шее, вспышки камер в темноте,
          <br />В эту новогоднюю ночь я{' '}
          <button
            type="button"
            data-testid="lyric-slot-1"
            onClick={() => onCycleSlot(1)}
            className="inline text-[#eab308] underline decoration-[#eab308]/50 underline-offset-4 font-medium active:opacity-60 cursor-pointer"
          >
            «{LYRIC_SLOTS[1][lyricIndices[1]]}»
          </button>{' '}
          на высоте.
        </p>

        <p>
          Снег летит на линзы, бас качает весь квартал,
          <br />
          Врубаем{' '}
          <button
            type="button"
            data-testid="lyric-slot-2"
            onClick={() => onCycleSlot(2)}
            className="inline text-[#eab308] underline decoration-[#eab308]/50 underline-offset-4 font-medium active:opacity-60 cursor-pointer"
          >
            «{LYRIC_SLOTS[2][lyricIndices[2]]}»
          </button>{' '}
          — это наш финал! 🦇❄️
        </p>
      </div>
    </div>
  );
};
