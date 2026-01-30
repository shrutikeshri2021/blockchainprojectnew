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
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

type VerifyCertificateFormProps = {
  certificates: Map<string, Certificate>;
  idToHashMap: Map<string, string>;
  role: "student" | "verifier";
};

type VerificationStatus = "idle" | "verifying" | "found" | "not_found";

const createFormSchema = (role: "student" | "verifier") => {
  const baseSchema = z.object({
    certificateId: z.string().min(1, { message: "Certificate ID is required." }),
  });

  if (role === "verifier") {
    return baseSchema.extend({
      studentName: z
        .string()
        .min(2, { message: "Student name must be at least 2 characters." }),
      courseName: z
        .string()
        .min(5, { message: "Course name must be at least 5 characters." }),
    });
  }

  return baseSchema.extend({
    studentName: z.string().optional(),
    courseName: z.string().optional(),
  });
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
    defaultValues: { certificateId: "", studentName: "", courseName: "" },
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
      if (
        certificate &&
        values.studentName &&
        values.courseName &&
        certificate.studentName.trim().toLowerCase() ===
          values.studentName.trim().toLowerCase() &&
        certificate.courseName.trim().toLowerCase() ===
          values.courseName.trim().toLowerCase()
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

              {isRevoked && verifiedCertificate.revocationReason && (
                <Alert variant="destructive">
                  <Terminal className="h-4 w-4" />
                  <AlertTitle>Reason for Revocation</AlertTitle>
                  <AlertDescription>
                    {verifiedCertificate.revocationReason}
                  </AlertDescription>
                </Alert>
              )}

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
                    with your Certificate ID ({verifiedCertificate.certificateId}
                    ). They can use the Public Verifier portal to check its
                    status.
                  </p>
                </div>
              )}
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
