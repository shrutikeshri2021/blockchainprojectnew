"use client";

import React, { useState, useEffect } from "react";
import {
  BookOpen,
  CheckCircle,
  ChevronLeft,
  FileCheck,
  FilePlus,
  Network,
  ShieldCheck,
  Award,
  Users,
  Fingerprint,
  Package,
  FileLock2,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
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
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

type ViewState = "landing" | "issuer" | "verifier";

export default function CertificatePage() {
  const [certificates, setCertificates] = useState<Map<string, Certificate>>(
    new Map()
  );
  const [idToHashMap, setIdToHashMap] = useState<Map<string, string>>(
    new Map()
  );
  const [viewState, setViewState] = useState<ViewState>("landing");
  const [isLoading, setIsLoading] = useState(true);

  const { toast } = useToast();

  // Load data from localStorage on initial client render
  useEffect(() => {
    setIsLoading(true);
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
      toast({
        variant: "destructive",
        title: "Could not load local data",
        description: "Your stored certificates could not be loaded. The data might be corrupted.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Persist certificates to localStorage whenever they change
  useEffect(() => {
    if (isLoading) return;
    try {
      window.localStorage.setItem(
        "certifyx_certificates",
        JSON.stringify(Array.from(certificates.entries()))
      );
    } catch (error) {
      console.error("Failed to save certificates to localStorage", error);
    }
  }, [certificates, isLoading]);

  // Persist idToHashMap to localStorage whenever it changes
  useEffect(() => {
    if (isLoading) return;
    try {
      window.localStorage.setItem(
        "certifyx_id_to_hash_map",
        JSON.stringify(Array.from(idToHashMap.entries()))
      );
    } catch (error) {
      console.error("Failed to save idToHashMap to localStorage", error);
    }
  }, [idToHashMap, isLoading]);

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

  const IssuerDashboard = () => {
    const revokedCount = Array.from(certificates.values()).filter(c => c.revoked).length;

    return (
      <div className="space-y-8">
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Certificates Issued
              </CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{certificates.size}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Revoked Certificates
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{revokedCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Blockchain Status</CardTitle>
              <Network className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-muted-foreground">Simulated Network: </span>
                <span className="font-bold">Active</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="issue">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="issue">Issue & Revoke</TabsTrigger>
            <TabsTrigger value="wallet">Issued Wallet</TabsTrigger>
          </TabsList>
          <TabsContent value="issue">
            <Card className="w-full mx-auto">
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
            </Card>
          </TabsContent>
          <TabsContent value="wallet">
            <Card>
              <CardHeader>
                <CardTitle>📜 Issued Certificates Wallet</CardTitle>
                <CardDescription>
                  Browse all certificates issued by your institution. Click a certificate to view it.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                   <div className="space-y-4">
                     <Skeleton className="h-24 w-full" />
                     <Skeleton className="h-24 w-full" />
                   </div>
                ) : certificates.size === 0 ? (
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
                            <CardContent className="px-6 pb-6 pt-2 text-sm space-y-4">
                              <div>
                                <div className="font-semibold flex items-center gap-2 text-muted-foreground">
                                  <Fingerprint size={16} /> <span>Certificate ID</span>
                                </div>
                                <p className="font-mono text-xs text-foreground/80 pt-1 pl-6">{cert.certificateId}</p>
                              </div>
                              <div>
                                <div className="font-semibold flex items-center gap-2 text-muted-foreground">
                                  <Package size={16} /> <span>IPFS Hash</span>
                                </div>
                                <p className="font-mono text-xs text-foreground/80 pt-1 pl-6 truncate">{cert.ipfsHash}</p>
                              </div>
                              <div>
                                <div className="font-semibold flex items-center gap-2 text-muted-foreground">
                                  <FileLock2 size={16} /> <span>SHA-256 Hash</span>
                                </div>
                                <p className="font-mono text-xs text-foreground/80 pt-1 pl-6 truncate">{cert.fileHash}</p>
                              </div>
                            </CardContent>
                          </Card>
                        </DialogTrigger>
                        <DialogContent className="max-w-5xl w-full p-0 border-0 sm:rounded-lg">
                          <DigitalCertificate certificate={cert} showQrCode={true} />
                        </DialogContent>
                      </Dialog>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    )
  };

  const VerificationPortal = () => (
    <Card className="w-full max-w-2xl mx-auto shadow-xl backdrop-blur-sm bg-card/60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck />
          Public Certificate Verification
        </CardTitle>
        <CardDescription>
          Enter the certificate ID or Transaction Hash to verify its status on the blockchain.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <VerifyCertificateForm
          certificates={certificates}
          idToHashMap={idToHashMap}
        />
      </CardContent>
    </Card>
  );

  const MainView = () => {
    if (viewState === "landing") {
      return (
        <div className="text-center animate-in fade-in-0 zoom-in-95 duration-500 flex flex-col items-center justify-center min-h-[70vh]">
          <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-neutral-300">
            Tamper-Proof Digital Certificates
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            CertifyX provides a secure and transparent platform for certificate issuance and verification using a simulated blockchain (localStorage) and IPFS, eliminating fraud and ensuring authenticity.
          </p>
          <div className="mt-8 flex gap-4">
            <Button size="lg" onClick={() => setViewState('issuer')} className="bg-primary/80 hover:bg-primary">
              <FilePlus className="mr-2" />
              Issue Certificate
            </Button>
            <Button size="lg" variant="secondary" onClick={() => setViewState('verifier')}>
              <FileCheck className="mr-2" />
              Verify Certificate
            </Button>
          </div>
        </div>
      );
    }
    return (
      <div key={viewState} className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto w-full">
        <Button variant="ghost" onClick={() => setViewState('landing')} className="mb-4">
          <ChevronLeft className="mr-2" />
          Back to Home
        </Button>
        {viewState === 'issuer' ? <IssuerDashboard /> : <VerificationPortal />}
      </div>
    );
  }

  return (
    <>
      <header className="border-b bg-transparent sticky top-0 z-40 transition-shadow duration-300">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setViewState('landing')}>
            <Award className="h-8 w-8 text-primary" />
            <h1 className="font-headline text-2xl font-bold text-primary">
              CertifyX
            </h1>
          </div>
          <Button variant="outline">Connect Wallet (Simulated)</Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 md:py-12 flex-grow flex flex-col">
        <MainView />
      </div>
    </>
  );
}
