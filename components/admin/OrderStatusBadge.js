import { ORDER_STATUS_LABELS } from "@/lib/constants";

// Each status has its own colour so the admin can scan the list quickly.
const STATUS_STYLES = {
  new: "bg-sun text-teal",
  preparing: "bg-wash text-teal",
  ready: "bg-teal text-white",
  picked_up: "bg-stone-soft text-stone",
  cancelled: "bg-danger-soft text-danger",
};

export default function OrderStatusBadge({ status }) {
  return (
    <span className={`badge ${STATUS_STYLES[status] ?? "bg-wash text-teal"}`}>
      {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  );
}
