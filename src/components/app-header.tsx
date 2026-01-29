import { Award, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

type AppHeaderProps = {
  onConnectWallet: () => void;
  isAdmin: boolean;
};

export function AppHeader({ onConnectWallet, isAdmin }: AppHeaderProps) {
  return (
    <header className="border-b bg-card">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Award className="h-8 w-8 text-primary" />
          <h1 className="font-headline text-2xl font-bold text-primary">
            CertChain
          </h1>
        </div>
        <Button variant="outline" onClick={onConnectWallet}>
          <Wallet className="mr-2" />
          {isAdmin ? "Disconnect (Admin)" : "Connect Wallet"}
        </Button>
      </div>
    </header>
  );
}
