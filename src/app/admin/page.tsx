import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Header } from "@/components/layout/Header";
import { ShieldCheck } from "lucide-react";

export default function AdminPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 flex items-center justify-center">
        <Card className="w-full max-w-md text-center shadow-2xl">
          <CardHeader>
            <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
              <ShieldCheck className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="font-headline text-2xl mt-4">Admin Area</CardTitle>
            <CardDescription>
              This is a placeholder for the role management interface.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Functionality for creating, editing, and assigning user roles (e.g., Admin, Member, Trial) would be built here. This ensures that only authorized users can perform certain actions within BattleGrid.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
