import React from 'react';
import { motion } from 'framer-motion';
import { CHARACTERS, STORIES_DATA, StoryItem } from './storyData';
import { CharacterAvatar } from './CharacterAvatar';
import { playTapSound, vibrate } from '../../../utils/haptics';

interface StoriesBarProps {
  viewedStories: Record<string, boolean>;
  reducedMotion: boolean;
  onOpenStory: (storyIndex: number) => void;
}

export const StoriesBar: React.FC<StoriesBarProps> = ({
  viewedStories,
  reducedMotion,
  onOpenStory,
}) => {
  return (
    <div
      data-testid="stories-bar"
      className="px-4 pt-3 pb-2 border-b border-white/[0.06] bg-[#0e0f15]/70"
    >
      <div className="flex items-center gap-3.5 overflow-x-auto pb-0.5">
        {STORIES_DATA.map((story: StoryItem, index: number) => {
          const character = CHARACTERS[story.characterId];
          const isViewed = Boolean(viewedStories[story.id]);

          return (
            <motion.button
              key={story.id}
              type="button"
              data-testid={`story-avatar-${story.characterId}`}
              whileTap={reducedMotion ? undefined : { scale: 0.92 }}
              onClick={() => {
                vibrate(16);
                playTapSound(540, 0.04);
                onOpenStory(index);
              }}
              className="flex flex-col items-center gap-1 shrink-0 w-[62px] group focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 rounded-xl"
            >
              <span
                className={`p-[2.5px] rounded-full transition-all duration-300 ${
                  isViewed
                    ? 'bg-zinc-600/70'
                    : `bg-gradient-to-tr ${story.ringGradient} shadow-[0_0_14px_rgba(244,63,94,0.32)] group-hover:scale-105`
                }`}
              >
                <span className="block p-[2px] rounded-full bg-[#0b0c11]">
                  <CharacterAvatar
                    src={character.avatar}
                    initials={character.fallbackInitials}
                    gradient={character.accentGradient}
                    alt={character.name}
                    className="w-12 h-12"
                    textClassName="text-sm"
                  />
                </span>
              </span>
              <span
                className={`text-[11px] truncate max-w-full transition-colors ${
                  isViewed ? 'text-zinc-500 font-normal' : 'text-zinc-100 font-medium'
                }`}
              >
                {character.shortName}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
