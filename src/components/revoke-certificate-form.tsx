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

const formSchema = z.object({
  certificateId: z.string().min(1, {
    message: "Certificate ID to revoke is required.",
  }),
});

type RevokeCertificateFormProps = {
  onCertificateRevoked: (certificateId: string) => void;
};

export function RevokeCertificateForm({
  onCertificateRevoked,
}: RevokeCertificateFormProps) {
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      certificateId: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    onCertificateRevoked(values.certificateId);
    toast({
      title: "⚠️ Certificate Revocation Submitted",
      description:
        "The transaction to revoke the certificate has been sent to the blockchain.",
    });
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
              <FormLabel>Enter Certificate ID to revoke</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 12345" {...field} />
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
