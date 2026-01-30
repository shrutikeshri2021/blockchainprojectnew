"use client";

import { useState, useEffect } from "react";
import {
  BookOpen,
  AlertTriangle,
  KeyRound,
  Shield,
  Info,
  Award,
  User,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { IssueCertificateForm } from "@/components/issue-certificate-form";
import { VerifyCertificateForm } from "@/components/verify-certificate-form";
import type { Certificate } from "@/types/certificate";
import { useToast } from "@/hooks/use-toast";
import { RevokeCertificateForm } from "@/components/revoke-certificate-form";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { DigitalCertificate } from "@/components/digital-certificate";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type UserRole = "verifier" | "student" | "admin";

const roleConfig = {
  admin: {
    icon: KeyRound,
    title: "Admin / Issuer",
    description: "Issue and revoke certificates.",
  },
  student: {
    icon: User,
    title: "Student",
    description: "View and verify your certificate.",
  },
  verifier: {
    icon: Shield,
    title: "Public Verifier",
    description: "Verify a certificate's authenticity.",
  },
};

export default function CertificatePage() {
  const [certificates, setCertificates] = useState<Map<string, Certificate>>(
    new Map()
  );
  const [idToHashMap, setIdToHashMap] = useState<Map<string, string>>(
    new Map()
  );
  const [userRole, setUserRole] = useState<UserRole>("verifier");
  const { toast } = useToast();

  // Load data from localStorage on initial client render
  useEffect(() => {
    try {
      const savedCerts = window.localStorage.getItem("certifyx_certificates");
      if (savedCerts) {
        setCertificates(new Map(JSON.parse(savedCerts)));
      }
      const savedIdMap = window.localStorage.getItem("certifyx_id_to_hash_map");
      if (savedIdMap) {
        setIdToHashMap(new Map(JSON.parse(savedIdMap)));
      }
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
    }
  }, []);

  // Persist certificates to localStorage whenever they change
  useEffect(() => {
    try {
      window.localStorage.setItem(
        "certifyx_certificates",
        JSON.stringify(Array.from(certificates.entries()))
      );
    } catch (error) {
      console.error("Failed to save certificates to localStorage", error);
    }
  }, [certificates]);

  // Persist idToHashMap to localStorage whenever it changes
  useEffect(() => {
    try {
      window.localStorage.setItem(
        "certifyx_id_to_hash_map",
        JSON.stringify(Array.from(idToHashMap.entries()))
      );
    } catch (error) {
      console.error("Failed to save idToHashMap to localStorage", error);
    }
  }, [idToHashMap]);

  const handleRoleChange = (role: UserRole) => {
    setUserRole(role);
    toast({
      title: `Switched to ${
        role.charAt(0).toUpperCase() + role.slice(1)
      } view`,
      description: `You are now interacting as a ${role}.`,
    });
  };

  const handleIssueCertificate = (
    hash: string,
    certificateId: string,
    data: Certificate
  ) => {
    setCertificates((prevCerts) => new Map(prevCerts).set(hash, data));
    setIdToHashMap((prevMap) => new Map(prevMap).set(certificateId, hash));
  };

  const handleRevokeCertificate = (certificateId: string, reason: string) => {
    const hash = idToHashMap.get(certificateId);
    if (!hash || !certificates.has(hash)) {
      toast({
        variant: "destructive",
        title: "Revocation Failed",
        description: "No certificate found with the provided ID.",
      });
      return;
    }

    setCertificates((prevCerts) => {
      const newCerts = new Map(prevCerts);
      const certToRevoke = newCerts.get(hash)!;
      newCerts.set(hash, {
        ...certToRevoke,
        revoked: true,
        revocationReason: reason,
      });
      return newCerts;
    });

    toast({
      title: "⚠️ Certificate Revoked",
      description: "The certificate has been marked as revoked on the blockchain.",
    });
  };

  const AdminPanel = () => (
    <Card className="w-full max-w-2xl mx-auto shadow-xl">
      <CardHeader>
        <CardTitle>🎓 Issue New Certificate</CardTitle>
        <CardDescription>
          Fill in the details and issue it to the blockchain. A simulated
          SHA-256 hash will be generated for authenticity verification.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <IssueCertificateForm
          onCertificateIssued={handleIssueCertificate}
          idToHashMap={idToHashMap}
        />
      </CardContent>
      <Separator className="my-6" />
      <CardHeader>
        <CardTitle>❌ Revoke Existing Certificate</CardTitle>
        <CardDescription>
          Enter the certificate ID and provide a reason to mark it as revoked.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <RevokeCertificateForm onCertificateRevoked={handleRevokeCertificate} />
      </CardContent>
      <Separator className="my-6" />
      <CardHeader>
        <CardTitle>📜 Issued Certificates Wallet</CardTitle>
        <CardDescription>
          Browse all certificates issued by your institution. Click a certificate to view it.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {certificates.size === 0 ? (
          <div className="text-center text-muted-foreground p-4 border rounded-md">
            <BookOpen className="mx-auto h-8 w-8 mb-2" />
            <p>No certificates issued yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {Array.from(certificates.values()).map((cert) => (
              <Dialog key={cert.transactionHash}>
                <DialogTrigger asChild>
                  <Card
                    className={`cursor-pointer hover:shadow-xl hover:-translate-y-1 ${
                      cert.revoked ? "bg-destructive/10 border-destructive" : ""
                    }`}
                  >
                    <CardHeader>
                      <CardTitle className="text-lg flex justify-between items-start">
                        <span>{cert.studentName}</span>
                        {cert.revoked && (
                          <Badge variant="destructive">Revoked</Badge>
                        )}
                      </CardTitle>
                      <CardDescription>{cert.courseName}</CardDescription>
                    </CardHeader>
                    <CardContent className="text-sm space-y-2">
                      <div>
                        <p className="font-semibold">Certificate ID</p>
                        <p>{cert.certificateId}</p>
                      </div>
                      <div className="break-all">
                        <p className="font-semibold">Transaction Hash</p>
                        <p className="font-mono text-xs">
                          {cert.transactionHash}
                        </p>
                      </div>
                      <div className="break-all">
                        <p className="font-semibold">SHA-256 File Hash</p>
                        <p className="font-mono text-xs p-2 rounded-md bg-muted text-accent mt-1">
                          {cert.fileHash}
                        </p>
                      </div>
                      {cert.revoked && cert.revocationReason && (
                        <div className="pt-2">
                          <p className="font-semibold text-destructive">Revocation Reason</p>
                          <p className="text-destructive/90">{cert.revocationReason}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </DialogTrigger>
                <DialogContent className="max-w-5xl w-full p-0 border-0 sm:rounded-lg">
                  <DigitalCertificate certificate={cert} />
                </DialogContent>
              </Dialog>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  const VerificationPortal = () => (
    <Card className="w-full max-w-2xl mx-auto shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {userRole === "student" ? <KeyRound /> : <Shield />}
          {userRole === "student"
            ? "My Certificate"
            : "Public Certificate Verification"}
        </CardTitle>
        <CardDescription>
          {userRole === "student"
            ? "Enter your Certificate ID to look up its status."
            : "Enter the certificate details to verify its status on the blockchain."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <VerifyCertificateForm
          certificates={certificates}
          idToHashMap={idToHashMap}
          role={userRole}
        />
      </CardContent>
      {userRole === "verifier" && (
        <CardFooter className="text-xs text-muted-foreground bg-muted p-4">
          <Info className="h-4 w-4 mr-2 shrink-0" />
          <p>
            This system verifies the on-chain record for a given Certificate ID.
            For a match, all fields must correspond to the original record.
          </p>
        </CardFooter>
      )}
    </Card>
  );

  const RoleSelectionCard = ({ role }: { role: UserRole }) => {
    const { icon: Icon, title, description } = roleConfig[role];
    const isSelected = userRole === role;

    return (
      <Card
        onClick={() => handleRoleChange(role)}
        className={cn(
          "cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
          isSelected
            ? "border-primary bg-primary/5 shadow-2xl"
            : "bg-card hover:bg-muted"
        )}
      >
        <CardHeader className="items-center text-center">
          <div
            className={cn(
              "rounded-full p-4 mb-3 transition-colors",
              isSelected ? "bg-primary/10" : "bg-muted"
            )}
          >
            <Icon
              className={cn(
                "h-10 w-10 transition-colors",
                isSelected ? "text-primary" : "text-muted-foreground"
              )}
            />
          </div>
          <CardTitle className="text-lg">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
      </Card>
    );
  };

  return (
    <>
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-40 transition-shadow duration-300">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Award className="h-8 w-8 text-primary" />
            <h1 className="font-headline text-2xl font-bold text-primary">
              CertifyX
            </h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="text-center mb-12 animate-in fade-in-0 zoom-in-95 duration-500">
          <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-primary">
            Trust, Verified on the Blockchain
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
            CertifyX provides a tamper-proof solution for certificate issuance
            and verification using smart contracts and IPFS, eliminating fraud
            and ensuring authenticity.
          </p>
        </div>

        <div className="mb-12 animate-in fade-in-0 duration-500 delay-150">
          <h2 className="text-center text-2xl font-bold text-foreground mb-6">
            Select Your Role
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <RoleSelectionCard role="admin" />
            <RoleSelectionCard role="student" />
            <RoleSelectionCard role="verifier" />
          </div>
        </div>

        <div
          key={userRole}
          className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500"
        >
          {userRole === "admin" ? <AdminPanel /> : <VerificationPortal />}
        </div>

        {userRole !== "admin" && (
          <div className="w-full max-w-2xl mx-auto mt-6">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Admin Access Required</AlertTitle>
              <AlertDescription>
                To issue or revoke certificates, please select the{" "}
                <strong>Admin/Issuer</strong> role.
              </AlertDescription>
            </Alert>
          </div>
        )}
      </div>
    </>
  );
}
