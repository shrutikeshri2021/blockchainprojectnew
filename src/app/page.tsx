"use client";

import { useState } from "react";
import {
  FileSignature,
  ShieldCheck,
  BookOpen,
  AlertTriangle,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { IssueCertificateForm } from "@/components/issue-certificate-form";
import { VerifyCertificateForm } from "@/components/verify-certificate-form";
import type { Certificate } from "@/types/certificate";
import { AppHeader } from "@/components/app-header";
import { useToast } from "@/hooks/use-toast";
import { RevokeCertificateForm } from "@/components/revoke-certificate-form";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

export default function CertificatePage() {
  const [certificates, setCertificates] = useState<Map<string, Certificate>>(
    new Map()
  );
  const [idToHashMap, setIdToHashMap] = useState<Map<string, string>>(
    new Map()
  );
  const [isAdmin, setIsAdmin] = useState(false);
  const { toast } = useToast();

  const handleConnectWallet = () => {
    setIsAdmin(!isAdmin);
    toast({
      title: isAdmin ? "Wallet Disconnected" : "Admin Wallet Connected",
      description: isAdmin
        ? "You are now a regular user."
        : "You now have admin privileges.",
    });
  };

  const handleIssueCertificate = (
    hash: string,
    certificateId: string,
    data: Certificate
  ) => {
    const newCerts = new Map(certificates);
    newCerts.set(hash, data);
    setCertificates(newCerts);

    const newIdMap = new Map(idToHashMap);
    newIdMap.set(certificateId, hash);
    setIdToHashMap(newIdMap);
  };

  const handleRevokeCertificate = (certificateId: string) => {
    const hash = idToHashMap.get(certificateId);
    if (hash && certificates.has(hash)) {
      const newCerts = new Map(certificates);
      const certToRevoke = newCerts.get(hash)!;
      newCerts.set(hash, { ...certToRevoke, revoked: true });
      setCertificates(newCerts);
    } else {
      toast({
        variant: "destructive",
        title: "Revocation Failed",
        description: "No certificate found with the provided ID.",
      });
    }
  };

  return (
    <>
      <AppHeader onConnectWallet={handleConnectWallet} isAdmin={isAdmin} />
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="text-center mb-12">
          <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-primary">
            Trust, Verified on the Blockchain
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
            CertChain provides a tamper-proof solution for certificate issuance
            and verification using smart contracts and IPFS, eliminating fraud
            and ensuring authenticity.
          </p>
        </div>

        <Tabs defaultValue="verify" className="w-full max-w-2xl mx-auto">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="verify">
              <ShieldCheck className="mr-2" /> Verify Certificate
            </TabsTrigger>
            <TabsTrigger value="issue">
              <FileSignature className="mr-2" /> Issue & Manage
            </TabsTrigger>
          </TabsList>
          <TabsContent value="verify" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Verify a Certificate</CardTitle>
                <CardDescription>
                  Enter the transaction hash to check a certificate's
                  authenticity.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VerifyCertificateForm certificates={certificates} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="issue" className="mt-6">
            {isAdmin ? (
              <Card>
                <CardHeader>
                  <CardTitle>🎓 Issue New Certificate</CardTitle>
                  <CardDescription>
                    Fill in the details below to issue a new certificate on the
                    blockchain.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <IssueCertificateForm
                    onCertificateIssued={handleIssueCertificate}
                  />
                </CardContent>
                <Separator className="my-6" />
                <CardHeader>
                  <CardTitle>❌ Revoke Existing Certificate</CardTitle>
                  <CardDescription>
                    Enter the certificate ID to mark it as revoked.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <RevokeCertificateForm
                    onCertificateRevoked={handleRevokeCertificate}
                  />
                </CardContent>
                <Separator className="my-6" />
                <CardHeader>
                  <CardTitle>📜 View Issued Certificates</CardTitle>
                  <CardDescription>
                    Browse all certificates issued by your institution.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button disabled className="w-full">
                    <BookOpen className="mr-2" /> View All Certificates
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader className="text-center">
                  <div className="flex justify-center">
                    <AlertTriangle className="h-12 w-12 text-destructive" />
                  </div>
                  <CardTitle className="mt-4">🚫 Access Denied</CardTitle>
                  <CardDescription>
                    Only the issuing authority can perform this action. Please
                    connect an admin wallet.
                  </CardDescription>
                </CardHeader>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
