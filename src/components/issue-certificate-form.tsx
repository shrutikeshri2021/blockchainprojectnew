"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2 } from "lucide-react";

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
import { generateSha256 } from "@/lib/crypto";
import React from "react";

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
    .refine((files) => files?.length === 1, "Certificate file is required."),
});

type IssueCertificateFormProps = {
  onCertificateIssued: (
    hash: string,
    certificateId: string,
    data: Certificate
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

  // Since react-hook-form doesn't play nicely with file inputs out of the box,
  // we create a ref for the file input to pass to the form registration.
  const fileRef = form.register("certificateFile");

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    const certificateFile = values.certificateFile[0];

    if (!certificateFile) {
      toast({
        variant: "destructive",
        title: "File Error",
        description: "Please select a certificate file to upload.",
      });
      setIsSubmitting(false);
      return;
    }

    try {
      toast({
        title: "Processing Certificate...",
        description: "Generating SHA-256 hash for the file.",
      });
      // 1. Generate SHA-256 Hash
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
        ...values,
        fileHash: fileHash, // The crucial authenticity hash
        issueDate: new Date().toISOString(),
        transactionHash: transactionHash,
        ipfsHash: ipfsHash,
        issuingInstitution: "Tech University", // This would come from the admin's profile
      };

      // 4. "Send to blockchain"
      onCertificateIssued(transactionHash, values.certificateId, certificateData);

      form.reset();

      toast({
        title: "✅ Certificate Issued Successfully!",
        description: (
          <div className="mt-2 w-full rounded-md bg-slate-950 p-4">
            <p className="text-white text-sm">
              Transaction sent to the blockchain for confirmation.
            </p>
            <p className="text-white mt-2 text-xs break-all">
              File Hash (SHA-256):{" "}
              <span className="font-mono text-green-400">{fileHash}</span>
            </p>
          </div>
        ),
      });
    } catch (error) {
      console.error("Hashing failed", error);
      toast({
        variant: "destructive",
        title: "Hashing Failed",
        description: "Could not generate a hash for the selected file.",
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
                <Input placeholder="e.g., 12345" {...field} disabled={isSubmitting}/>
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
                <Input placeholder="John Doe" {...field} disabled={isSubmitting}/>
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
          render={() => (
            <FormItem>
              <FormLabel>Certificate Document (PDF)</FormLabel>
              <FormControl>
                <Input
                  type="file"
                  accept="application/pdf"
                  {...fileRef}
                  disabled={isSubmitting}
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
