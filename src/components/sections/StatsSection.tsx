interface Props {
  stats?: Array<{ value: string; label: string }>;
}
const DEFAULT_STATS = [
  { value: "50+", label: "Automations Built" },
  { value: "10x", label: "Average Time Saved" },
  { value: "100%", label: "Client Satisfaction" },
];
export function StatsSection({ stats }: Props) {
  const data = stats?.length ? stats : DEFAULT_STATS;
  return (
    <section className="relative border-y border-white/[0.12] bg-[#181e33]/90 backdrop-blur-xl overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-[#5d7cfa]/15 via-[#8b6ff7]/10 to-[#5d7cfa]/15 pointer-events-none" />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.12]">
          {data.map((stat, i) => (
            <div key={i} className="text-center py-4 sm:py-0 group">
              <p className="text-5xl sm:text-6xl font-black bg-gradient-to-r from-white via-indigo-200 to-[#7b98ff] bg-clip-text text-transparent mb-2 transition-transform duration-300 group-hover:scale-110 inline-block drop-shadow-[0_0_20px_rgba(93,124,250,0.32)]">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm font-bold text-slate-300 uppercase tracking-widest group-hover:text-indigo-200 transition-colors">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
