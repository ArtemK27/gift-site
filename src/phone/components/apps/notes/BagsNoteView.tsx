import React from 'react';
import { Check } from 'lucide-react';
import { BagInventoryItem } from './notesData';

interface BagsNoteViewProps {
  items: BagInventoryItem[];
  onToggleItem: (item: BagInventoryItem) => void;
}

export const BagsNoteView: React.FC<BagsNoteViewProps> = ({ items, onToggleItem }) => {
  return (
    <div data-testid="bags-note-view" className="bg-black space-y-2">
      <p className="text-[13.5px] text-white/50 pb-2 leading-relaxed">
        Личный список Игоря — проверяю 14 раз в день, чтобы ничего не пропало.
      </p>

      <div className="divide-y divide-white/[0.08]">
        {items.map((item) => (
          <div
            key={item.id}
            data-testid={`bag-item-${item.id}`}
            onClick={() => onToggleItem(item)}
            className="flex items-start gap-3.5 py-3 cursor-pointer active:opacity-70 transition-opacity"
          >
            <div className="mt-0.5 shrink-0">
              {item.packed ? (
                <div className="w-[22px] h-[22px] rounded-full bg-[#ffd60a] flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 text-black stroke-[3]" />
                </div>
              ) : (
                <div className="w-[22px] h-[22px] rounded-full border-[1.5px] border-white/30" />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <span
                  className={`text-[15px] font-normal leading-snug ${
                    item.packed ? 'text-white/40 line-through' : 'text-white'
                  }`}
                >
                  {item.name}
                </span>
                <span className="text-[12.5px] text-[#ffd60a]/85 tabular-nums shrink-0">
                  {item.priceTag}
                </span>
              </div>
              <div className="text-white/45 text-[12.5px] leading-relaxed">{item.status}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
