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
      className="mb-7 flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm sm:p-4 md:flex-row md:items-center md:justify-between"
    >
      <div className="relative flex-1">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 pr-12 text-base text-slate-900 placeholder-slate-400 focus:border-blue focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10"
        />
        {showClearButton && searchTerm && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md px-2 py-1 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-blue"
          >
            Clear
          </button>
        )}
      </div>

      <select
        value={selectedFilter}
        onChange={(e) => onFilterChange(e.target.value)}
        aria-label={filterAriaLabel}
        className="h-12 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-base font-medium text-blue focus:border-blue focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 md:w-56"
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
