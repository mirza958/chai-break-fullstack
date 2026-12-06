type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
};

export default function SearchBar({ value, onChange, placeholder = "Search…", label = "Search" }: SearchBarProps) {
  return (
    <label className="relative block w-full">
      <span className="sr-only">{label}</span>
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg">🔍</span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full border-2 border-ink bg-paper py-3 pl-12 pr-4 shadow-pop outline-none transition placeholder:text-ink/40 focus:ring-4 focus:ring-butter"
      />
    </label>
  );
}
