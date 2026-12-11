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
    <div className="flex flex-wrap gap-2">
      {ANNOUNCEMENT_TYPES.map((typeName) => (
        <button
          key={typeName}
          type="button"
          onClick={() => onSelectType(typeName)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            selectedType === typeName
              ? "bg-[#2c4b7c] text-white"
              : "border border-slate-200 bg-white text-slate-600"
          }`}
        >
          {typeName}
        </button>
      ))}
    </div>
  );
}
