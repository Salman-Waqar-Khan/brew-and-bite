import { Suspense } from "react";
import EditMenuItem from "@/components/admin/EditMenuItem";

export const metadata = {
  title: "Edit item | Brew & Bite Admin",
};

// "params" (which item id is in the URL) is only known per request, so the part of the
// page that reads it sits inside <Suspense>. The rest can load instantly.
export default function EditMenuItemPage({ params }) {
  return (
    <Suspense fallback={<p className="text-teal-muted">Loading item...</p>}>
      <EditMenuItem params={params} />
    </Suspense>
  );
}
