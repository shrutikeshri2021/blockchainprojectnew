"use client";

import React, { useRef } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import {
  Award,
  Download,
  ShieldCheck,
  XCircle,
  Terminal,
} from "lucide-react";
import { format } from "date-fns";
import QRCode from "react-qr-code";

import type { Certificate } from "@/types/certificate";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

export function DigitalCertificate({
  certificate,
  showQrCode = false,
}: {
  certificate: Certificate;
  showQrCode?: boolean;
}) {
  const certificateRef = useRef<HTMLDivElement>(null);
  const certificateBg = PlaceHolderImages.find(
    (img) => img.id === "certificate-background"
  );
  const isRevoked = certificate.revoked;

  const handleDownloadPdf = async () => {
    const element = certificateRef.current;
    if (!element) return;

    // Temporarily increase resolution for better quality PDF
    const scale = 2;
    const canvas = await html2canvas(element, {
      scale: scale,
      useCORS: true,
      backgroundColor: null, // Use transparent background
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "px",
      format: [canvas.width / scale, canvas.height / scale],
    });

    pdf.addImage(
      imgData,
      "PNG",
      0,
      0,
      canvas.width / scale,
      canvas.height / scale
    );
    pdf.save(`Certificate-${certificate.certificateId}.pdf`);
  };

  return (
    <div className="mt-8 flex flex-col items-center animate-in fade-in zoom-in-95 duration-500">
      <div
        ref={certificateRef}
        className={cn(
          "w-full max-w-4xl bg-card p-8 shadow-2xl relative border-2",
          isRevoked ? "border-destructive" : "border-primary/20"
        )}
        style={{ aspectRatio: "1.414 / 1" }}
      >
        {isRevoked && (
          <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
            <p className="text-9xl font-black text-destructive/20 transform -rotate-12 select-none">
              REVOKED
            </p>
          </div>
        )}

        {certificateBg && (
          <Image
            src={certificateBg.imageUrl}
            alt={certificateBg.description}
            fill
            style={{ objectFit: "cover" }}
            className="opacity-5 absolute inset-0 z-0 pointer-events-none"
            data-ai-hint={certificateBg.imageHint}
          />
        )}
        <div className="relative z-10 flex flex-col h-full">
          <div className="text-center mb-6">
            <Award className="h-16 w-16 text-primary mx-auto mb-4" />
            <h1 className="text-2xl font-bold tracking-wider uppercase text-foreground">
              {certificate.issuingInstitution}
            </h1>
            <p className="text-sm text-muted-foreground font-light tracking-widest">
              CERTIFICATE OF COMPLETION
            </p>
          </div>

          <div className="flex-grow text-center flex flex-col justify-center items-center my-4">
            <p className="text-lg text-muted-foreground mb-2">
              This is to certify that
            </p>
            <h2 className="font-headline text-5xl font-bold text-primary break-words">
              {certificate.studentName}
            </h2>
            <p className="text-lg text-muted-foreground mt-4">
              has successfully completed the program
            </p>
            <h3 className="text-3xl font-semibold text-foreground mt-2">
              {certificate.courseName}
            </h3>
          </div>

          <div className="mt-auto">
            <div className="flex justify-between items-end">
              <div className="text-center w-1/4">
                <p className="font-serif text-lg italic">Jane Doe</p>
                <hr className="my-1 border-foreground" />
                <p className="text-xs text-muted-foreground">Lead Instructor</p>
              </div>
              <div className="text-center w-1/2">
                {showQrCode && (
                  <div className="bg-white p-1 rounded-sm inline-block mb-4">
                    <QRCode value={certificate.certificateId} size={64} />
                  </div>
                )}
                <p className="text-sm font-semibold">
                  Issued On: {format(new Date(certificate.issueDate), "PPP")}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  ID: {certificate.certificateId}
                </p>
              </div>
              <div className="text-center w-1/4">
                <p className="font-serif text-lg italic">John Smith</p>
                <hr className="my-1 border-foreground" />
                <p className="text-xs text-muted-foreground">
                  Head of Department
                </p>
              </div>
            </div>
            <div className="mt-6 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
              {isRevoked ? (
                <XCircle className="h-4 w-4 text-destructive" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-green-600" />
              )}
              <p>
                {isRevoked
                  ? "This certificate record indicates it has been revoked."
                  : "This certificate has been verified on the Ethereum blockchain and is cryptographically secured."}
              </p>
            </div>
            {isRevoked && certificate.revocationReason && (
              <Alert variant="destructive" className="mt-4 text-left">
                <Terminal className="h-4 w-4" />
                <AlertTitle>Reason for Revocation</AlertTitle>
                <AlertDescription>
                  {certificate.revocationReason}
                </AlertDescription>
              </Alert>
            )}
          </div>
        </div>
        {/* Decorative border */}
        <div
          className={cn(
            "absolute inset-2 border-2 pointer-events-none",
            isRevoked ? "border-destructive/50" : "border-primary/50"
          )}
        ></div>
        <div
          className={cn(
            "absolute inset-4 border pointer-events-none",
            isRevoked ? "border-destructive/20" : "border-primary/20"
          )}
        ></div>
      </div>

      <Button
        onClick={handleDownloadPdf}
        className="mt-8 bg-accent hover:bg-accent/90"
      >
        <Download className="mr-2" />
        Download Certificate (PDF)
      </Button>
    </div>
  );
}
