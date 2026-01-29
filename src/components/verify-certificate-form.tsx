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
} from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Image from "next/image";
import { format } from "date-fns";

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

const studentSchema = z.object({
  certificateId: z.string().min(1, { message: "Certificate ID is required." }),
});

const verifierSchema = z.object({
  certificateId: z.string().min(1, { message: "Certificate ID is required." }),
  studentName: z
    .string()
    .min(2, { message: "Student Full Name is required." }),
  courseName: z
    .string()
    .min(5, { message: "Course / Program Name is required." }),
});

type VerifyCertificateFormProps = {
  certificates: Map<string, Certificate>;
  idToHashMap: Map<string, string>;
  role: "student" | "verifier";
};

type VerificationStatus = "idle" | "verifying" | "found" | "not_found";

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

  const isVerifier = role === "verifier";
  const formSchema = isVerifier ? verifierSchema : studentSchema;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      certificateId: "",
      ...(isVerifier ? { studentName: "", courseName: "" } : {}),
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    setStatus("verifying");
    setVerifiedCertificate(null);

    // Simulate network delay
    setTimeout(() => {
      const hash = idToHashMap.get(values.certificateId);
      const certificate = hash ? certificates.get(hash) : undefined;

      let isValid = false;
      if (isVerifier) {
        const verifierValues = values as z.infer<typeof verifierSchema>;
        if (
          certificate &&
          certificate.studentName.toLowerCase() ===
            verifierValues.studentName.toLowerCase() &&
          certificate.courseName.toLowerCase() ===
            verifierValues.courseName.toLowerCase()
        ) {
          isValid = true;
        }
      } else {
        if (certificate) {
          isValid = true;
        }
      }

      if (isValid && certificate) {
        setVerifiedCertificate(certificate);
        setStatus("found");
      } else {
        setStatus("not_found");
        toast({
          variant: "destructive",
          title: "Verification Failed",
          description: isVerifier
            ? "Student does not exist or details are incorrect."
            : "No certificate found with the provided ID.",
        });
      }
    }, 500);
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
            {role === "student" ? "Valid" : "Authentic & Valid"}
          </Badge>
        );

        return (
          <Card
            className={`mt-6 overflow-hidden border-2 shadow-lg ${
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm pt-4">
                <div>
                  <p className="font-semibold">Issuing Institution</p>
                  <p>{verifiedCertificate.issuingInstitution}</p>
                </div>
                <div>
                  <p className="font-semibold">
                    {role === "student" ? "Issue Date" : "Issued On"}
                  </p>
                  <p>
                    {format(new Date(verifiedCertificate.issueDate), "PPP")}
                  </p>
                </div>
                <div>
                  <p className="font-semibold">Certificate ID</p>
                  <p>{verifiedCertificate.certificateId}</p>
                </div>
                <div className="break-all">
                  <p className="font-semibold">IPFS Hash</p>
                  <p className="font-mono text-xs">
                    {verifiedCertificate.ipfsHash}
                  </p>
                </div>
              </div>

              <Separator className="my-4" />

              {role === "student" ? (
                <div className="space-y-4">
                  <div className="p-3 rounded-lg bg-muted border">
                    <h4 className="font-semibold flex items-center gap-2">
                      <Share2 className="text-primary" /> Share Certificate
                    </h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Share your Certificate ID (
                      {verifiedCertificate.certificateId}) with employers or
                      institutions for verification.
                    </p>
                  </div>
                  <Button className="w-full">
                    <Download className="mr-2" /> View / Download Original
                    Certificate
                  </Button>
                </div>
              ) : (
                <Button className="w-full" variant="secondary">
                  <Download className="mr-2" /> View Original Certificate
                  (IPFS)
                </Button>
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

  const formLabels = {
    student: {
      button: "Check Certificate Status",
    },
    verifier: {
      button: "Verify Certificate",
    },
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
                <FormLabel>
                  {isVerifier
                    ? "Enter Certificate ID provided by candidate"
                    : "Enter your Certificate ID"}
                </FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 12345" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {isVerifier && (
            <>
              <FormField
                control={form.control}
                name="studentName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Student Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} />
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
                <Search className="mr-2 animate-spin" /> Verifying...
              </>
            ) : (
              <>
                <Search className="mr-2" /> {formLabels[role].button}
              </>
            )}
          </Button>
        </form>
      </Form>
      <div className="mt-4">{renderResult()}</div>
    </div>
  );
}
