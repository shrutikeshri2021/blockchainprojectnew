"use client";

import { useState } from "react";
import { FileSignature, ShieldCheck } from "lucide-react";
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

export default function CertificatePage() {
  const [certificates, setCertificates] = useState<Map<string, Certificate>>(
    new Map()
  );

  const handleIssueCertificate = (hash: string, data: Certificate) => {
    const newCerts = new Map(certificates);
    newCerts.set(hash, data);
    setCertificates(newCerts);
  };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-primary">
          Trust, Verified on the Blockchain
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
          CertChain provides a tamper-proof solution for certificate issuance
          and verification using smart contracts and IPFS, eliminating fraud and
          ensuring authenticity.
        </p>
      </div>

      <Tabs defaultValue="verify" className="w-full max-w-2xl mx-auto">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="verify">
            <ShieldCheck className="mr-2" /> Verify Certificate
          </TabsTrigger>
          <TabsTrigger value="issue">
            <FileSignature className="mr-2" /> Issue Certificate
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
          <Card>
            <CardHeader>
              <CardTitle>Issue a New Certificate</CardTitle>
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
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
