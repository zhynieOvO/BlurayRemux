import { Disc3 } from 'lucide-react';

export function Brand({ name }: { name: string }) {
  return (
    <div className="remux-brand">
      <span className="remux-brand__mark">
        <Disc3 size={21} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <span>{name}</span>
    </div>
  );
}
