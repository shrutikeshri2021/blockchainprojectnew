"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Award,
  CheckCircle,
  Search,
  XCircle,
  Share2,
  Loader2,
  Terminal,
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
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import type { Certificate } from "@/types/certificate";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Separator } from "./ui/separator";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

type VerifyCertificateFormProps = {
  certificates: Map<string, Certificate>;
  idToHashMap: Map<string, string>;
  role: "student" | "verifier";
};

type VerificationStatus = "idle" | "verifying" | "found" | "not_found";

const createFormSchema = (role: "student" | "verifier") => {
  const baseSchema = {
    certificateId: z.string().min(1, { message: "Certificate ID is required." }),
  };

  if (role === "verifier") {
    return z.object({
      ...baseSchema,
      studentName: z
        .string()
        .min(2, { message: "Student name must be at least 2 characters." }),
      courseName: z
        .string()
        .min(5, { message: "Course name must be at least 5 characters." }),
    });
  }

  return z.object(baseSchema);
};

export function VerifyCertificateForm({
  certificates,
  idToHashMap,
  role,
}: VerifyCertificateFormProps) {
  const [status, setStatus] = useState<VerificationStatus>("idle");
  const [verifiedCertificate, setVerifiedCertificate] =
    useState<Certificate | null>(null);

  const { toast } = useToast();

  const certificateBg = PlaceHolderImages.find(
    (img) => img.id === "certificate-background"
  );

  const formSchema = createFormSchema(role);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues:
      role === "verifier"
        ? { certificateId: "", studentName: "", courseName: "" }
        : { certificateId: "" },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setStatus("verifying");
    setVerifiedCertificate(null);

    await new Promise((resolve) => setTimeout(resolve, 500));

    const hash = idToHashMap.get(values.certificateId);
    const certificate = hash ? certificates.get(hash) : undefined;

    if (role === "student") {
      if (certificate) {
        setVerifiedCertificate(certificate);
        setStatus("found");
        toast({
          title: "Certificate Found",
          description: "Your certificate has been retrieved from the blockchain.",
        });
      } else {
        setStatus("not_found");
        toast({
          variant: "destructive",
          title: "Verification Failed",
          description: "No certificate found with the provided ID.",
        });
      }
    } else {
      // verifier
      const verifierValues = values as { studentName: string; courseName: string; certificateId: string; };
      if (
        certificate &&
        certificate.studentName.trim().toLowerCase() ===
          verifierValues.studentName.trim().toLowerCase() &&
        certificate.courseName.trim().toLowerCase() ===
          verifierValues.courseName.trim().toLowerCase()
      ) {
        setVerifiedCertificate(certificate);
        setStatus("found");
        toast({
          title: "Certificate Verified",
          description: "The certificate record and all details match.",
        });
      } else {
        setStatus("not_found");
        let description =
          "No certificate found with the provided details. Please check all fields and try again.";
        if (certificate) {
          description =
            "The Certificate ID is valid, but the Student Name or Course Name does not match the record.";
        }
        toast({
          variant: "destructive",
          title: "Verification Failed",
          description: description,
        });
      }
    }
  }

  const renderResult = () => {
    switch (status) {
      case "found":
        if (!verifiedCertificate) return null;

        const isRevoked = verifiedCertificate.revoked;

        return (
          <div
            className={`mt-8 border-2 ${
              isRevoked ? "border-destructive" : "border-green-600"
            } bg-card shadow-2xl rounded-lg`}
          >
            <div className="p-8 relative">
              {certificateBg && (
                <Image
                  src={certificateBg.imageUrl}
                  alt={certificateBg.description}
                  fill
                  style={{ objectFit: "cover" }}
                  className="opacity-10 rounded-lg pointer-events-none"
                  data-ai-hint={certificateBg.imageHint}
                />
              )}
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-8">
                  <div className="flex items-center gap-3">
                    <Award className="h-12 w-12 text-primary" />
                    <div>
                      <h3 className="font-bold text-lg">
                        {verifiedCertificate.issuingInstitution}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Official Certificate of Record
                      </p>
                    </div>
                  </div>
                  {isRevoked ? (
                    <Badge variant="destructive" className="text-base">
                      <XCircle className="mr-2" />
                      Certificate Revoked
                    </Badge>
                  ) : (
                    <Badge variant="default" className="bg-green-600 text-base">
                      <CheckCircle className="mr-2" />
                      Verified & Valid
                    </Badge>
                  )}
                </div>

                <div className="text-center my-12">
                  <p className="text-muted-foreground text-lg mb-2">
                    This is to certify that
                  </p>
                  <h1 className="font-headline text-5xl font-bold text-primary break-words">
                    {verifiedCertificate.studentName}
                  </h1>
                  <p className="text-muted-foreground text-lg mt-4">
                    has successfully completed the
                  </p>
                  <h2 className="text-2xl font-semibold text-foreground mt-2">
                    {verifiedCertificate.courseName}
                  </h2>
                </div>

                <div className="flex justify-between items-center text-sm">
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
                </div>

                {isRevoked && verifiedCertificate.revocationReason && (
                  <Alert variant="destructive" className="mt-8">
                    <Terminal className="h-4 w-4" />
                    <AlertTitle>Reason for Revocation</AlertTitle>
                    <AlertDescription>
                      {verifiedCertificate.revocationReason}
                    </AlertDescription>
                  </Alert>
                )}

                <Separator className="my-6" />

                <div className="space-y-4 text-xs text-muted-foreground">
                  <div className="break-all">
                    <p className="font-semibold text-foreground">
                      On-Chain SHA-256 Hash (Authenticity)
                    </p>
                    <p className="font-mono p-2 rounded-md bg-muted text-accent mt-1">
                      {verifiedCertificate.fileHash}
                    </p>
                  </div>
                  <div className="break-all">
                    <p className="font-semibold text-foreground">
                      IPFS Hash (File Location)
                    </p>
                    <p className="font-mono">{verifiedCertificate.ipfsHash}</p>
                  </div>
                  <div className="break-all">
                    <p className="font-semibold text-foreground">
                      Blockchain Transaction Hash
                    </p>
                    <p className="font-mono">
                      {verifiedCertificate.transactionHash}
                    </p>
                  </div>
                </div>

                {role === "student" && !isRevoked && (
                  <div className="mt-6 p-3 rounded-lg bg-muted border">
                    <h4 className="font-semibold flex items-center gap-2">
                      <Share2 className="text-primary" /> How to Share
                    </h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      To allow others to verify this certificate, provide them
                      with your Certificate ID (
                      {verifiedCertificate.certificateId}), your full name, and
                      the course name. They can use the Public Verifier portal
                      to check its status.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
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
                <FormLabel>Unique Certificate ID</FormLabel>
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

          {role === "verifier" && (
            <>
              <FormField
                control={form.control}
                name="studentName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Student Full Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="John Doe"
                        {...field}
                        disabled={status === "verifying"}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="courseName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course / Program Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Advanced Blockchain Development"
                        {...field}
                        disabled={status === "verifying"}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={status === "verifying"}
          >
            {status === "verifying" ? (
              <>
                <Loader2 className="mr-2 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <Search className="mr-2" />
                {role === "verifier"
                  ? "Verify Certificate Status"
                  : "Find My Certificate"}
              </>
            )}
          </Button>
        </form>
      </Form>
      <div className="mt-4">{renderResult()}</div>
    </div>
  );
}
