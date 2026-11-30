import type { CSSProperties } from 'react';

export function countMotionWords(text: string) {
  return text.match(/\S+/gu)?.length ?? 0;
}

export default function MotionWords({ text, start = 0 }: { text: string; start?: number }) {
  let index = start;

  return text.split(/(\s+)/u).map((part, key) => {
    if (!part.trim()) return part;
    return <span className="motion-word" key={key} style={{ '--motion-word-index': index++ } as CSSProperties}>{part}</span>;
  });
}
