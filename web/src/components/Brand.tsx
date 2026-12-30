export function Brand({ name }: { name: string }) {
  return (
    <div className="mac-brand">
      <span className="mac-brand__mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeLinecap="round">
          <circle cx="12" cy="12" r="8.25" strokeWidth="1.75" />
          <circle cx="12" cy="12" r="4.8" strokeOpacity="0.38" strokeWidth="1.1" />
          <path d="M7.2 12a4.8 4.8 0 0 1 3.2-4.5M16.8 12a4.8 4.8 0 0 1-3.2 4.5" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="1.8" strokeWidth="1.75" />
        </svg>
      </span>
      <span>{name}</span>
    </div>
  );
}
