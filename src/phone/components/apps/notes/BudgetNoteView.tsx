import React from 'react';
import { Check } from 'lucide-react';
import { BudgetChecklistItem } from './notesData';

interface BudgetNoteViewProps {
  items: BudgetChecklistItem[];
  onToggleItem: (item: BudgetChecklistItem) => void;
}

export const BudgetNoteView: React.FC<BudgetNoteViewProps> = ({ items, onToggleItem }) => {
  return (
    <div className="bg-black">
      {items.map((item) => (
        <div
          key={item.id}
          data-testid={`budget-item-${item.id}`}
          onClick={() => onToggleItem(item)}
          className="flex items-start gap-3.5 py-3 border-b border-white/[0.07] cursor-pointer active:opacity-75 transition-opacity"
        >
          <div className="mt-0.5 shrink-0">
            {item.checked ? (
              <div className="w-[22px] h-[22px] rounded-full bg-[#eab308] flex items-center justify-center">
                <Check className="w-3.5 h-3.5 text-black stroke-[3]" />
              </div>
            ) : (
              <div className="w-[22px] h-[22px] rounded-full border-[1.5px] border-zinc-500" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-0.5">
            <div
              className={`text-[15px] leading-snug ${item.checked ? 'text-zinc-400' : 'text-white'}`}
            >
              {item.title}
            </div>
            <div className="text-zinc-600 text-xs leading-relaxed">{item.note}</div>
          </div>
        </div>
      ))}
    </div>
  );
};
