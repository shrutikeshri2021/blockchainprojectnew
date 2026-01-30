"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Award,
  CheckCircle,
  Search,
  XCircle,
  Share2,
  Download,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  FileCheck2,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Image from "next/image";
import { format } from "date-fns";
import React from "react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import type { Certificate } from "@/types/certificate";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Separator } from "./ui/separator";
import { generateSha256 } from "@/lib/crypto";

// Schema for file upload, only used by verifier
const fileSchema = z
  .any()
  .refine(
    (files) => typeof window === "undefined" || files?.length === 1,
    "Certificate file is required."
  );

// Schema for student - only needs ID
const studentSchema = z.object({
  certificateId: z.string().min(1, { message: "Certificate ID is required." }),
});

// Schema for verifier - needs ID and file
const verifierSchema = z.object({
  certificateId: z.string().min(1, { message: "Certificate ID is required." }),
  certificateFile: fileSchema,
});

type VerifyCertificateFormProps = {
  certificates: Map<string, Certificate>;
  idToHashMap: Map<string, string>;
  ipfsFiles: Map<string, File>;
  role: "student" | "verifier";
};

type VerificationStatus = "idle" | "verifying" | "found" | "not_found";
type HashComparisonStatus = "idle" | "checking" | "match" | "mismatch";

export function VerifyCertificateForm({
  certificates,
  idToHashMap,
  ipfsFiles,
  role,
}: VerifyCertificateFormProps) {
  const [status, setStatus] = useState<VerificationStatus>("idle");
  const [verifiedCertificate, setVerifiedCertificate] =
    useState<Certificate | null>(null);
  const [hashStatus, setHashStatus] = useState<HashComparisonStatus>("idle");

  const { toast } = useToast();

  const certificateBg = PlaceHolderImages.find(
    (img) => img.id === "certificate-background"
  );

  const isVerifier = role === "verifier";
  const formSchema = isVerifier ? verifierSchema : studentSchema;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { certificateId: "" },
  });

  const handleDownload = (ipfsHash: string) => {
    const file = ipfsFiles.get(ipfsHash);
    if (file) {
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else {
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "The original file could not be found in this simulation. It may have been created in a previous session.",
      });
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setStatus("verifying");
    setVerifiedCertificate(null);
    setHashStatus("idle");

    // Safely access certificateFile only for verifiers
    const certificateFile = isVerifier
      ? (values as z.infer<typeof verifierSchema>).certificateFile[0]
      : null;

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const hash = idToHashMap.get(values.certificateId);
    const certificate = hash ? certificates.get(hash) : undefined;

    if (certificate) {
      setVerifiedCertificate(certificate);
      setStatus("found");

      // Only perform hash check if a file was uploaded (i.e., for verifiers)
      if (certificateFile) {
        setHashStatus("checking");
        try {
          const calculatedHash = await generateSha256(certificateFile);
          if (calculatedHash === certificate.fileHash) {
            setHashStatus("match");
            toast({
              title: "Authenticity Verified",
              description: "The certificate file is authentic and untampered.",
              className: "bg-green-600 text-white",
            });
          } else {
            setHashStatus("mismatch");
            toast({
              variant: "destructive",
              title: "Authenticity Check Failed",
              description:
                "Warning: The uploaded file's hash does not match the on-chain record.",
            });
          }
        } catch (error) {
          setHashStatus("idle");
          toast({
            variant: "destructive",
            title: "Error",
            description: "Could not process the certificate file.",
          });
        }
      }
    } else {
      setStatus("not_found");
      toast({
        variant: "destructive",
        title: "Verification Failed",
        description: "No certificate found with the provided ID.",
      });
    }
  }

  const renderAuthenticityCheck = () => {
    // This is only relevant for verifiers who upload a file.
    if (!isVerifier) return null;

    let content;
    switch (hashStatus) {
      case "match":
        content = (
          <div className="flex items-center gap-2 text-green-600">
            <ShieldCheck className="h-5 w-5" />
            <span className="font-semibold">
              ✅ Certificate Authentic and Untampered
            </span>
          </div>
        );
        break;
      case "mismatch":
        content = (
          <div className="flex items-center gap-2 text-destructive">
            <ShieldAlert className="h-5 w-5" />
            <span className="font-semibold">
              ⚠️ Warning: File hash does not match on-chain record.
            </span>
          </div>
        );
        break;
      case "checking":
        content = (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Comparing file hash with on-chain data...</span>
          </div>
        );
        break;
      default:
        // Don't show anything if no file has been checked yet
        return null;
    }

    return (
      <div className="p-4 mt-4 rounded-lg bg-muted border space-y-3">
        <h4 className="font-semibold flex items-center gap-2">
          <FileCheck2 className="text-primary" /> Authenticity Verification
        </h4>
        {content}
      </div>
    );
  };

  const renderResult = () => {
    switch (status) {
      case "found":
        if (!verifiedCertificate) return null;

        const isRevoked = verifiedCertificate.revoked;
        const statusBadge = isRevoked ? (
          <Badge variant="destructive" className="text-base">
            <XCircle className="mr-2" />
            {role === "student" ? "Revoked" : "Certificate Revoked"}
          </Badge>
        ) : (
          <Badge variant="default" className="bg-green-600 text-base">
            <CheckCircle className="mr-2" />
            {role === "student" ? "Valid" : "Record Found & Valid"}
          </Badge>
        );

        return (
          <Card
            className={`mt-6 overflow-hidden shadow-lg border-2 ${
              isRevoked ? "border-destructive" : "border-green-500"
            }`}
          >
            <CardHeader className="p-0 relative h-32">
              {certificateBg && (
                <Image
                  src={certificateBg.imageUrl}
                  alt={certificateBg.description}
                  fill
                  style={{ objectFit: "cover" }}
                  className="opacity-20"
                  data-ai-hint={certificateBg.imageHint}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
              <div className="absolute top-4 right-4">{statusBadge}</div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-start gap-4">
                <Award className="h-12 w-12 text-primary mt-1" />
                <div>
                  <CardTitle className="font-headline text-2xl text-primary">
                    {verifiedCertificate.courseName}
                  </CardTitle>
                  <CardDescription>
                    {role === "student" ? "Issued to" : "Certificate Holder:"}{" "}
                    <span className="font-semibold text-foreground">
                      {verifiedCertificate.studentName}
                    </span>
                  </CardDescription>
                </div>
              </div>

              {renderAuthenticityCheck()}

              <Separator className="my-4" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm pt-4">
                <div>
                  <p className="font-semibold">Issuing Institution</p>
                  <p>{verifiedCertificate.issuingInstitution}</p>
                </div>
                <div>
                  <p className="font-semibold">Issued On</p>
                  <p>
                    {format(new Date(verifiedCertificate.issueDate), "PPP")}
                  </p>
                </div>
                <div>
                  <p className="font-semibold">Certificate ID</p>
                  <p>{verifiedCertificate.certificateId}</p>
                </div>
                <div className="break-all">
                  <p className="font-semibold">IPFS Hash (File Location)</p>
                  <p className="font-mono text-xs">
                    {verifiedCertificate.ipfsHash}
                  </p>
                </div>
              </div>
              <div className="break-all text-sm">
                <p className="font-semibold">
                  On-Chain SHA-256 Hash (Authenticity)
                </p>
                <p className="font-mono text-xs">
                  {verifiedCertificate.fileHash}
                </p>
              </div>

              <Separator className="my-4" />

              {role === "student" && !isRevoked && (
                <div className="p-3 rounded-lg bg-muted border">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Share2 className="text-primary" /> How to Share
                  </h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    To allow others to verify this certificate, provide them
                    with your Certificate ID ({verifiedCertificate.certificateId})
                    and the original PDF file you received. They can use the
                    Public Verifier portal.
                  </p>
                </div>
              )}
              <Button
                className="w-full"
                variant="secondary"
                onClick={() => handleDownload(verifiedCertificate.ipfsHash)}
              >
                <Download className="mr-2" /> View/Download Original from IPFS
              </Button>
            </CardContent>
            <CardFooter className="bg-muted px-6 py-3">
              <p className="text-xs text-muted-foreground break-all">
                <strong>Tx Hash:</strong> {verifiedCertificate.transactionHash}
              </p>
            </CardFooter>
          </Card>
        );
      case "not_found":
        return (
          <Card className="mt-6 border-destructive">
            <CardHeader className="flex-row items-center gap-4">
              <XCircle className="h-8 w-8 text-destructive" />
              <div>
                <CardTitle>Certificate Not Found</CardTitle>
                <CardDescription>
                  The details provided do not match any certificate on record.
                  Please check and try again.
                </CardDescription>
              </div>
            </CardHeader>
          </Card>
        );
      default:
        return null;
    }
  };

  return (
    <div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="certificateId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Enter Certificate ID</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g., 12345"
                    {...field}
                    disabled={status === "verifying"}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {isVerifier && (
            <FormField
              control={form.control}
              name="certificateFile"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Certificate Document (PDF)</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      accept="application/pdf"
                      disabled={status === "verifying"}
                      onChange={(e) => field.onChange(e.target.files)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={status === "verifying"}
          >
            {status === "verifying" ? (
              <>
                <Loader2 className="mr-2 animate-spin" />
                {isVerifier ? "Searching & Verifying..." : "Searching..."}
              </>
            ) : (
              <>
                <Search className="mr-2" />
                {isVerifier ? "Verify Certificate" : "Find My Certificate"}
              </>
            )}
          </Button>
        </form>
      </Form>
      <div className="mt-4">{renderResult()}</div>
    </div>
  );
}
