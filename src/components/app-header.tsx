import { Award, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AppHeader() {
  return (
    <header className="border-b bg-card">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Award className="h-8 w-8 text-primary" />
          <h1 className="font-headline text-2xl font-bold text-primary">
            CertChain
          </h1>
        </div>
        <Button variant="outline">
          <Wallet className="mr-2" />
          Connect Wallet
        </Button>
      </div>
    </header>
  );
}
