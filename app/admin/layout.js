// Shared by every /admin page (including the login page).
export const metadata = {
  title: "Admin | Brew & Bite",
  robots: { index: false, follow: false }, // keep admin pages out of search engines
};

export default function AdminLayout({ children }) {
  return children;
}
