const RIBBON_ITEMS = [
  'Your Ideas. Our Technology.',
  'Website Development',
  'Android App Development',
  'Web Applications',
  'Business Software',
  'Firebase Integration',
  'UI/UX Design',
  'Business Automation',
];

export function MarqueeRibbon() {
  const repeated = [...RIBBON_ITEMS, ...RIBBON_ITEMS];
  return (
    <div className="relative overflow-hidden py-4 bg-[#172B4D] text-white border-y border-white/10">
      <div className="animate-marquee flex items-center gap-10 pr-10">
        {repeated.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="inline-flex items-center gap-10 font-display text-sm sm:text-[15px] font-semibold tracking-wide whitespace-nowrap"
          >
            <span className={idx % 2 === 0 ? 'text-white' : 'text-[#A7E8D0]'}>
              {label}
            </span>
            <span className="w-2 h-2 rounded-xs bg-[#398BFA] rotate-45 shrink-0" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}
