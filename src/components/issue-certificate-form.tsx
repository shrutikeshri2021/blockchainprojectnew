"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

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
  ipfsHash: z.string().min(10, { message: "A valid IPFS hash is required." }),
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

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      certificateId: "",
      studentName: "",
      courseName: "",
      ipfsHash: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    // Simulate transaction hash generation
    const hash =
      "0x" +
      [...Array(64)]
        .map(() => Math.floor(Math.random() * 16).toString(16))
        .join("");

    const certificateData: Certificate = {
      ...values,
      issueDate: new Date().toISOString(),
      transactionHash: hash,
      issuingInstitution: "Tech University", // This would come from the admin's profile
    };

    onCertificateIssued(hash, values.certificateId, certificateData);

    form.reset();

    toast({
      title: "✅ Certificate Issued Successfully!",
      description: (
        <div className="mt-2 w-full rounded-md bg-slate-950 p-4">
          <p className="text-white text-sm">
            ⏳ Waiting for blockchain confirmation… Please approve in your
            wallet.
          </p>
          <p className="text-white mt-2">
            Transaction Hash:{" "}
            <span className="font-mono text-xs text-green-400 break-all">
              {hash}
            </span>
          </p>
        </div>
      ),
    });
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
                <Input placeholder="e.g., 12345" {...field} />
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
                <Input placeholder="Advanced Blockchain Development" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="ipfsHash"
          render={({ field }) => (
            <FormItem>
              <FormLabel>IPFS Hash of Certificate PDF</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Qm..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          className="w-full bg-accent hover:bg-accent/90 mt-4"
        >
          🚀 Issue Certificate on Blockchain
        </Button>
      </form>
    </Form>
  );
}
