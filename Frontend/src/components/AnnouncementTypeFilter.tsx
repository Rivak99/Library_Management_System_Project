import { ANNOUNCEMENT_TYPES } from "../utils/announcements";

interface AnnouncementTypeFilterProps {
  selectedType: string;
  onSelectType: (type: string) => void;
}

export default function AnnouncementTypeFilter({
  selectedType,
  onSelectType,
}: AnnouncementTypeFilterProps) {
  return (
    <div className="flex flex-wrap gap-1.5 sm:gap-2">
      {ANNOUNCEMENT_TYPES.map((typeName) => (
        <button
          key={typeName}
          type="button"
          onClick={() => onSelectType(typeName)}
          className={`cursor-pointer rounded-full px-3.5 py-2 text-xs font-semibold transition sm:px-4.5 sm:py-2.5 ${
            selectedType === typeName
              ? "bg-blue text-white"
              : "border border-slate-200 bg-white text-blue hover:bg-slate-50"
          }`}
        >
          {typeName}
        </button>
      ))}
    </div>
  );
}
