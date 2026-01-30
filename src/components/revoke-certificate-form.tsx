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
import { Textarea } from "@/components/ui/textarea";

const formSchema = z.object({
  certificateId: z.string().min(1, {
    message: "Certificate ID to revoke is required.",
  }),
  revocationReason: z.string().min(10, {
    message: "A revocation reason of at least 10 characters is required.",
  }),
});

type RevokeCertificateFormProps = {
  onCertificateRevoked: (certificateId: string, reason: string) => void;
};

export function RevokeCertificateForm({
  onCertificateRevoked,
}: RevokeCertificateFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      certificateId: "",
      revocationReason: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    onCertificateRevoked(values.certificateId, values.revocationReason);
    form.reset();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="certificateId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>🆔 Enter Certificate ID to revoke</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 12345" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="revocationReason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reason for Revocation</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="e.g., The certificate was issued in error to the wrong individual."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" variant="destructive" className="w-full">
          ❌ Revoke Certificate
        </Button>
      </form>
    </Form>
  );
}
