import { requireAdmin } from "@/lib/auth";

export default async function AdminLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-ink-900 text-white">
      {children}
    </div>
  );
}
