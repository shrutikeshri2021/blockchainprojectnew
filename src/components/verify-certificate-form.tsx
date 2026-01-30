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
import { useToast } from "@/hooks/use-toast";
import type { Certificate } from "@/types/certificate";
import { DigitalCertificate } from "./digital-certificate";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

type VerifyCertificateFormProps = {
  certificates: Map<string, Certificate>;
  idToHashMap: Map<string, string>;
};

type VerificationStatus = "idle" | "verifying" | "found" | "not_found";

const formSchema = z.object({
  searchId: z.string().min(1, { message: "Certificate ID or Transaction Hash is required." }),
});

export function VerifyCertificateForm({
  certificates,
  idToHashMap,
}: VerifyCertificateFormProps) {
  const [status, setStatus] = useState<VerificationStatus>("idle");
  const [verifiedCertificate, setVerifiedCertificate] =
    useState<Certificate | null>(null);

  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      searchId: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setStatus("verifying");
    setVerifiedCertificate(null);

    await new Promise((resolve) => setTimeout(resolve, 500));

    let certificate: Certificate | undefined;
    const inputValue = values.searchId.trim();

    // Check if the input is a direct transaction hash (they typically start with "0x")
    if (inputValue.startsWith("0x") && certificates.has(inputValue)) {
      certificate = certificates.get(inputValue);
    } else {
      // Otherwise, assume it's a certificate ID and use the lookup map
      const hash = idToHashMap.get(inputValue);
      certificate = hash ? certificates.get(hash) : undefined;
    }

    if (certificate) {
      setVerifiedCertificate(certificate);
      setStatus("found");
      toast({
        variant: "default",
        title: "✅ On-chain Record Found",
        description: "Certificate details have been successfully verified.",
      });
    } else {
      setStatus("not_found");
      toast({
        variant: "destructive",
        title: "Verification Failed",
        description: "No certificate found with the provided ID or hash. Please check the value and try again.",
      });
    }
  }

  const renderResult = () => {
    switch (status) {
      case "found":
        if (!verifiedCertificate) return null;
        return <DigitalCertificate certificate={verifiedCertificate} />;
      case "not_found":
        return (
          <Alert variant="destructive" className="mt-8 animate-in fade-in-0">
            <XCircle className="h-4 w-4" />
            <AlertTitle>Verification Failed</AlertTitle>
            <AlertDescription>
              The ID or hash provided does not match any certificate on record. Please
              double-check the information and try again.
            </AlertDescription>
          </Alert>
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
            name="searchId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>🆔 Certificate ID or Transaction Hash</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g., TU-2024-12345 or 0x..."
                    {...field}
                    disabled={status === "verifying"}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full"
            disabled={status === "verifying"}
          >
            {status === "verifying" ? (
              <>
                <Loader2 className="mr-2 animate-spin" />
                Verifying on Blockchain...
              </>
            ) : (
              <>
                <Search className="mr-2" />
                Verify Certificate
              </>
            )}
          </Button>
        </form>
      </Form>
      <div className="mt-8">{renderResult()}</div>
    </div>
  );
}
