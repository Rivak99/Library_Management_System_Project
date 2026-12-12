interface LoanStatusBadgeProps {
  status: string;
}

export default function LoanStatusBadge({ status }: LoanStatusBadgeProps) {
  let badgeClass = "bg-slate-100 text-slate-700";

  switch (status.toLowerCase()) {
    case "pending":
      badgeClass = "bg-amber-50 text-amber-700";
      break;
    case "approved":
      badgeClass = "bg-emerald-50 text-emerald-700";
      break;
    case "returned":
      badgeClass = "bg-blue-50 text-blue-700";
      break;
    case "overdue":
      badgeClass = "bg-rose-50 text-rose-700";
      break;
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
    >
      {status}
    </span>
  );
}
