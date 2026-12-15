import AdminHeader from "@/components/admin/AdminHeader";

// The frame for the logged-in admin screens: the teal admin bar plus the page content.
// (The login page is outside this group, so it has no bar.)
export default function AdminPanelLayout({ children }) {
  return (
    <>
      <AdminHeader />
      <main className="page-container flex-1 py-8">{children}</main>
    </>
  );
}
