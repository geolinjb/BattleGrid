import { Gamepad2 } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function Header() {
  return (
    <header className="py-4 px-4 sm:px-6 lg:px-8 bg-card border-b border-border shadow-md">
      <div className="container mx-auto flex items-center gap-3">
        <SidebarTrigger className="md:hidden"/>
        <Gamepad2 className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-headline font-bold text-primary">
          BattleGrid
        </h1>
      </div>
    </header>
  );
}
