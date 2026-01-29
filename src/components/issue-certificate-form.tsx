"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon, FileSignature } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import type { Certificate } from "@/types/certificate";

const formSchema = z.object({
  recipientName: z.string().min(2, {
    message: "Recipient name must be at least 2 characters.",
  }),
  certificateTitle: z.string().min(5, {
    message: "Certificate title must be at least 5 characters.",
  }),
  issuingInstitution: z.string().min(3, {
    message: "Institution name must be at least 3 characters.",
  }),
  issueDate: z.date({
    required_error: "An issue date is required.",
  }),
});

type IssueCertificateFormProps = {
  onCertificateIssued: (hash: string, data: Certificate) => void;
};

export function IssueCertificateForm({
  onCertificateIssued,
}: IssueCertificateFormProps) {
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      recipientName: "",
      certificateTitle: "",
      issuingInstitution: "",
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
      issueDate: values.issueDate.toISOString(),
      transactionHash: hash,
    };

    onCertificateIssued(hash, certificateData);

    form.reset();

    toast({
      title: "Certificate Issued Successfully!",
      description: (
        <div className="mt-2 w-[340px] rounded-md bg-slate-950 p-4">
          <p className="text-white">
            Transaction Hash:{" "}
            <span className="font-mono text-xs text-green-400 break-all">{hash}</span>
          </p>
        </div>
      ),
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="recipientName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Recipient Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="certificateTitle"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Certificate Title</FormLabel>
              <FormControl>
                <Input placeholder="Advanced Blockchain Development" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="issuingInstitution"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Issuing Institution</FormLabel>
              <FormControl>
                <Input placeholder="Tech University" {...field} />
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
              <FormLabel>Issue Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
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
        <Button type="submit" className="w-full bg-accent hover:bg-accent/90">
          <FileSignature className="mr-2" /> Issue Certificate
        </Button>
      </form>
    </Form>
  );
}
