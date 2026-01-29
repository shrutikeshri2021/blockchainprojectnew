"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Award, CheckCircle, Search, XCircle } from "lucide-react";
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

const formSchema = z.object({
  hash: z
    .string()
    .min(66, { message: "Transaction hash must be 66 characters." })
    .max(66, { message: "Transaction hash must be 66 characters." })
    .startsWith("0x", { message: "Hash must start with '0x'." }),
});

type VerifyCertificateFormProps = {
  certificates: Map<string, Certificate>;
};

type VerificationStatus = "idle" | "verifying" | "found" | "not_found";

export function VerifyCertificateForm({
  certificates,
}: VerifyCertificateFormProps) {
  const [status, setStatus] = useState<VerificationStatus>("idle");
  const [verifiedCertificate, setVerifiedCertificate] =
    useState<Certificate | null>(null);
  const { toast } = useToast();

  const certificateBg = PlaceHolderImages.find(
    (img) => img.id === "certificate-background"
  );

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hash: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    setStatus("verifying");
    setVerifiedCertificate(null);

    // Simulate network delay
    setTimeout(() => {
      const certificate = certificates.get(values.hash);
      if (certificate) {
        setVerifiedCertificate(certificate);
        setStatus("found");
      } else {
        setStatus("not_found");
        toast({
          variant: "destructive",
          title: "Verification Failed",
          description: "No certificate found with the provided hash.",
        });
      }
    }, 500);
  }

  const renderResult = () => {
    switch (status) {
      case "found":
        if (!verifiedCertificate) return null;
        return (
          <Card
            className={`mt-6 overflow-hidden border-2 shadow-lg ${
              verifiedCertificate.revoked
                ? "border-destructive"
                : "border-green-500"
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
              <div className="absolute bottom-0 p-6 w-full">
                {verifiedCertificate.revoked ? (
                  <Badge variant="destructive">
                    <XCircle className="mr-2" /> Revoked
                  </Badge>
                ) : (
                  <Badge variant="default" className="bg-green-600">
                    <CheckCircle className="mr-2" /> Verified
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-start gap-4">
                <Award className="h-12 w-12 text-primary mt-1" />
                <div>
                  <CardTitle className="font-headline text-2xl text-primary">
                    {verifiedCertificate.courseName}
                  </CardTitle>
                  <CardDescription>
                    Issued to{" "}
                    <span className="font-semibold text-foreground">
                      {verifiedCertificate.studentName}
                    </span>
                  </CardDescription>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <p>
                  <strong>Certificate ID:</strong>{" "}
                  {verifiedCertificate.certificateId}
                </p>
                <p>
                  <strong>Issuing Institution:</strong>{" "}
                  {verifiedCertificate.issuingInstitution}
                </p>
                <p>
                  <strong>Issue Date:</strong>{" "}
                  {format(new Date(verifiedCertificate.issueDate), "PPP")}
                </p>
                 <p className="break-all">
                  <strong>IPFS Hash:</strong> {verifiedCertificate.ipfsHash}
                </p>
              </div>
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
                  The hash did not correspond to a valid certificate.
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
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-4">
          <FormField
            control={form.control}
            name="hash"
            render={({ field }) => (
              <FormItem className="flex-grow">
                <FormLabel className="sr-only">Transaction Hash</FormLabel>
                <FormControl>
                  <Input
                    placeholder="0x..."
                    {...field}
                    className="font-mono"
                  />
                </FormControl>
                <FormMessage className="mt-2" />
              </FormItem>
            )}
          />
          <Button
            type="submit"
            className="self-start"
            disabled={status === "verifying"}
          >
            {status === "verifying" ? (
              <>
                <Search className="mr-2 animate-spin" /> Verifying...
              </>
            ) : (
              <>
                <Search className="mr-2" /> Verify
              </>
            )}
          </Button>
        </form>
      </Form>
      <div className="mt-4">{renderResult()}</div>
    </div>
  );
}
