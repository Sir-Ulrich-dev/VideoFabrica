import type { Metadata } from "next";
import AdminShell from "./_components/AdminShell";
import "./admin.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Пульт — VideoFabrica",
  description: "Админка VideoFabrica: очередь решений, эфир и разбор роликов.",
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  if (!process.env.ADMIN_PASSWORD) {
    return (
      <main className="mx-auto w-full max-w-3xl px-6 py-12">
        <h1 className="text-2xl font-semibold">Admin</h1>
        <p className="mt-4 font-mono text-sm">closed: set ADMIN_PASSWORD</p>
      </main>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
