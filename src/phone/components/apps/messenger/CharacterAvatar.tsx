import React, { useState } from 'react';

interface CharacterAvatarProps {
  src?: string;
  initials: string;
  gradient?: string;
  alt?: string;
  className?: string;
  textClassName?: string;
}

/**
 * Renders a character avatar image if available and valid, or a sleek monogram gradient pill.
 * Guarantees zero broken <img> elements (e.g. for characters whose WebP portrait isn't added yet).
 */
export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  src,
  initials,
  gradient = 'from-zinc-700 via-zinc-800 to-black',
  alt = '',
  className = 'w-10 h-10',
  textClassName = 'text-xs',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setImgFailed(true)}
        className={`${className} rounded-full object-cover shrink-0`}
      />
    );
  }

  return (
    <span
      aria-label={alt || initials}
      className={`${className} rounded-full bg-gradient-to-br ${gradient} shrink-0 inline-flex items-center justify-center font-bold tracking-tight text-white shadow-inner select-none`}
    >
      <span className={textClassName}>{initials}</span>
    </span>
  );
};
