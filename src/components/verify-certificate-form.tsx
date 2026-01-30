"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Search,
  XCircle,
  Loader2,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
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
import { useToast } from "@/hooks/use-toast";
import type { Certificate } from "@/types/certificate";
import { DigitalCertificate } from "./digital-certificate";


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
        return <DigitalCertificate certificate={verifiedCertificate} />;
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
