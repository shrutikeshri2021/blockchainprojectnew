import { Award, User, Shield, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type AppHeaderProps = {
  userRole: "verifier" | "student" | "admin";
  onRoleChange: (role: "verifier" | "student" | "admin") => void;
};

export function AppHeader({ userRole, onRoleChange }: AppHeaderProps) {
  const roleDisplay = {
    verifier: { icon: Shield, label: "Public Verifier" },
    student: { icon: User, label: "Student" },
    admin: { icon: KeyRound, label: "Admin / Issuer" },
  };

  const CurrentRoleIcon = roleDisplay[userRole].icon;

  return (
    <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-40 transition-shadow duration-300">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Award className="h-8 w-8 text-primary" />
          <h1 className="font-headline text-2xl font-bold text-primary">
            CertifyX
          </h1>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <CurrentRoleIcon className="mr-2" />
              {roleDisplay[userRole].label}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Switch Role</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuRadioGroup
              value={userRole}
              onValueChange={(value) => onRoleChange(value as any)}
            >
              <DropdownMenuRadioItem value="verifier">
                <Shield className="mr-2" />
                Public Verifier
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="student">
                <User className="mr-2" />
                Student
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="admin">
                <KeyRound className="mr-2" />
                Admin / Issuer
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
