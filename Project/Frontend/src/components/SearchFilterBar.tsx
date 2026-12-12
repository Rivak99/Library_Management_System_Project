interface FilterOption {
  value: string;
  label: string;
}

interface SearchFilterBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  selectedFilter: string;
  onFilterChange: (value: string) => void;
  filterAriaLabel: string;
  allOptionLabel: string;
  options: FilterOption[];
  showClearButton?: boolean;
}

export default function SearchFilterBar({
  searchTerm,
  onSearchChange,
  searchPlaceholder,
  selectedFilter,
  onFilterChange,
  filterAriaLabel,
  allOptionLabel,
  options,
  showClearButton = false,
}: SearchFilterBarProps) {
  return (
    <section
      aria-label="Search and filter"
      className="mb-7 flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm md:flex-row md:items-center md:justify-between"
    >
      <div className="relative flex-1">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 pr-10 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10"
        />
        {showClearButton && searchTerm && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md px-1.5 py-0.5 text-xs font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            Clear
          </button>
        )}
      </div>

      <select
        value={selectedFilter}
        onChange={(e) => onFilterChange(e.target.value)}
        aria-label={filterAriaLabel}
        className="h-11 min-w-[200px] cursor-pointer rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm font-medium text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10"
      >
        <option value="">{allOptionLabel}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </section>
  );
}
