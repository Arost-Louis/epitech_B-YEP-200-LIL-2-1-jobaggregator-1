type Props = {
  label: string;
  value: string;
  onRemove: () => void;
};

export function FilterChip({ label, value, onRemove }: Props) {
  return (
    <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-full px-3 py-1 text-sm">
      <span className="text-gray-400 text-xs">{label}</span>
      <span>{value}</span>
      <button onClick={onRemove} className="text-gray-400 hover:text-gray-700 text-base leading-none ml-1">×</button>
    </div>
  );
}