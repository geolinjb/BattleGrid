'use client';
import { Header } from "@/components/layout/Header";
import { AdminTools } from "@/components/scheduling/AdminTools";

export default function AdminPage() {
  return (
    <>
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <AdminTools />
      </main>
    </>
  );
}
