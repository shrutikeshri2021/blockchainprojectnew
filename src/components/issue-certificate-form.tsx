"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Calendar as CalendarIcon, Loader2 } from "lucide-react";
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
import { useToast } from "@/hooks/use-toast";
import type { Certificate } from "@/types/certificate";
import React from "react";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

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
  issueDate: z.date({
    required_error: "An issue date is required.",
  }),
});

type IssueCertificateFormProps = {
  onCertificateIssued: (
    hash: string,
    certificateId: string,
    data: Certificate
  ) => void;
  idToHashMap: Map<string, string>;
};

export function IssueCertificateForm({
  onCertificateIssued,
  idToHashMap,
}: IssueCertificateFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      certificateId: "",
      studentName: "",
      courseName: "",
      issueDate: undefined,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    if (idToHashMap.has(values.certificateId)) {
      form.setError("certificateId", {
        type: "manual",
        message: "This Certificate ID is already in use. Please choose another.",
      });
      setIsSubmitting(false);
      return;
    }

    try {
      toast({
        title: "Processing Certificate...",
        description: "Simulating transaction and generating hashes.",
      });

      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      // 1. Simulate SHA-256 Hash generation (since there's no file)
      const fileHash =
        "0x" +
        [...Array(64)]
          .map(() => Math.floor(Math.random() * 16).toString(16))
          .join("");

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
        fileHash: fileHash, // Store the simulated SHA-256 hash
        issueDate: values.issueDate.toISOString(),
        transactionHash: transactionHash,
        ipfsHash: ipfsHash,
        issuingInstitution: "Tech University",
      };

      // 4. "Send to blockchain"
      onCertificateIssued(
        transactionHash,
        values.certificateId,
        certificateData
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
        description:
          error instanceof Error
            ? error.message
            : "Could not issue the certificate.",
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
              <FormLabel>🆔 Unique Certificate ID</FormLabel>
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
              <FormLabel>👤 Student Full Name</FormLabel>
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
              <FormLabel>🎓 Course / Program Name</FormLabel>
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
          name="issueDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>📅 Issue Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                      disabled={isSubmitting}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date > new Date() || date < new Date("1900-01-01")
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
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
