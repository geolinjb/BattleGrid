import { Header } from "@/components/layout/Header";
import { ScheduleManager } from "@/components/scheduling/ScheduleManager";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <ScheduleManager />
      </main>
    </div>
  );
}
