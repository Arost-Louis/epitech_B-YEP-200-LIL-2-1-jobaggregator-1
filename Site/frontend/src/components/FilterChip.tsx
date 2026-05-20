type Props = {
  label: string;
  value: string;
  onRemove: () => void;
};

export function FilterChip({ label, value, onRemove }: Props) {
  return (
    <div className="flex items-center gap-1.5 bg-[#1e1e1e] border border-white/15 rounded-full px-3 py-1 text-sm">
      <span className="text-white/40 text-xs">{label}</span>
      <span className="text-white/90">{value}</span>
      <button
        onClick={onRemove}
        className="text-white/40 hover:text-white text-base leading-none ml-1 transition-colors"
        aria-label={`Supprimer le filtre ${label}`}
      >
        ×
      </button>
    </div>
  );
}