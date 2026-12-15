import Header from "@/components/Header";
import Footer from "@/components/Footer";

// The shell for the PUBLIC customer pages: header with cart, footer.
// (Admin pages have their own shell, see app/admin.)
export default function SiteLayout({ children }) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
