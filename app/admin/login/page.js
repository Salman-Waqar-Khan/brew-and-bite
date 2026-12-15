import LoginForm from "@/components/admin/LoginForm";

export const metadata = {
  title: "Admin login | Brew & Bite",
};

export default function AdminLoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <LoginForm />
    </main>
  );
}
