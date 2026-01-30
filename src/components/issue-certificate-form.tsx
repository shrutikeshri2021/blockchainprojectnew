"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2, Upload } from "lucide-react";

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
import { useToast } from "@/hooks/use-toast";
import type { Certificate } from "@/types/certificate";
import React from "react";
import { generateSha256 } from "@/lib/crypto";

const formSchema = z.object({
  certificateId: z
    .string()
    .min(1, { message: "Unique Certificate ID is required." }),
  studentName: z
    .string()
    .min(2, { message: "Student name must be at least 2 characters." }),
  courseName: z
    .string()
    .min(5, { message: "Course name must be at least 5 characters." }),
  certificateFile: z
    .any()
    .refine(
      (files) => typeof window === "undefined" || files?.length === 1,
      "Certificate PDF is required."
    )
    .refine(
      (files) =>
        typeof window === "undefined" || files?.[0]?.type === "application/pdf",
      "Must be a PDF file."
    ),
});

type IssueCertificateFormProps = {
  onCertificateIssued: (
    hash: string,
    certificateId: string,
    data: Certificate,
    file: File
  ) => void;
};

export function IssueCertificateForm({
  onCertificateIssued,
}: IssueCertificateFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      certificateId: "",
      studentName: "",
      courseName: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    const certificateFile = values.certificateFile[0] as File;

    try {
      toast({
        title: "Processing Certificate...",
        description: "Generating hash and simulating blockchain transaction.",
      });
      // 1. Generate SHA-256 Hash from the actual file
      const fileHash = await generateSha256(certificateFile);

      // 2. Simulate transaction hash generation
      const transactionHash =
        "0x" +
        [...Array(64)]
          .map(() => Math.floor(Math.random() * 16).toString(16))
          .join("");

      // 3. Simulate IPFS hash generation
      const ipfsHash =
        "Qm" +
        [...Array(44)]
          .map(() => {
            const chars =
              "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
            return chars.charAt(Math.floor(Math.random() * chars.length));
          })
          .join("");

      const certificateData: Certificate = {
        certificateId: values.certificateId,
        studentName: values.studentName,
        courseName: values.courseName,
        fileHash: fileHash,
        issueDate: new Date().toISOString(),
        transactionHash: transactionHash,
        ipfsHash: ipfsHash,
        issuingInstitution: "Tech University",
      };

      // 4. "Send to blockchain" (and pass file to parent for simulation)
      onCertificateIssued(
        transactionHash,
        values.certificateId,
        certificateData,
        certificateFile
      );

      form.reset();

      toast({
        title: "✅ Certificate Issued Successfully!",
        description: (
          <div className="mt-2 w-full rounded-md bg-slate-950 p-4">
            <p className="text-white text-sm">
              Transaction sent to the blockchain for confirmation.
            </p>
            <p className="text-white mt-2 text-xs break-all">
              File Hash (Authenticity):{" "}
              <span className="font-mono text-green-400">{fileHash}</span>
            </p>
          </div>
        ),
      });
    } catch (error) {
      console.error("Issuance failed", error);
      toast({
        variant: "destructive",
        title: "Issuance Failed",
        description: "Could not issue the certificate.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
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
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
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
                  disabled={isSubmitting}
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
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="certificateFile"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <div className="flex items-center gap-2">
                  <Upload /> Original Certificate Document (PDF)
                </div>
              </FormLabel>
              <FormControl>
                <Input
                  type="file"
                  accept="application/pdf"
                  disabled={isSubmitting}
                  onChange={(e) => field.onChange(e.target.files)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          className="w-full bg-accent hover:bg-accent/90 mt-4"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 animate-spin" />
              Issuing...
            </>
          ) : (
            "🚀 Issue Certificate on Blockchain"
          )}
        </Button>
      </form>
    </Form>
  );
}
