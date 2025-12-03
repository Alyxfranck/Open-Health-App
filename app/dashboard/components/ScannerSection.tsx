"use client";

import { useState } from "react";
import BarcodeScanner from "@/app/components/BarcodeScanner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScanLine, X } from "lucide-react";

export default function ScannerSection() {
  const [isScanning, setIsScanning] = useState(false);
  const [scannedBarcode, setScannedBarcode] = useState<string>("");

  const handleScan = (barcode: string) => {
    setScannedBarcode(barcode);
    setIsScanning(false);
    // Here you would typically fetch nutritional data from an API
    console.log("Scanned barcode:", barcode);
  };

  return (
    <section className="relative h-[20vh] min-h-[200px] border-b border-zinc-800 bg-gradient-to-b from-zinc-900 to-zinc-950">
      <div className="container mx-auto flex h-full flex-col items-center justify-center px-6">
        {!isScanning ? (
          <div className="space-y-4 text-center">
            <h2 className="text-2xl font-semibold text-zinc-100">
              Scan a Product
            </h2>
            <p className="text-sm text-zinc-400">
              Point your camera at any barcode to get started
            </p>
            <Button
              size="lg"
              onClick={() => setIsScanning(true)}
              className="rounded-full bg-white text-zinc-900 hover:bg-zinc-200"
            >
              <ScanLine className="mr-2 h-5 w-5" />
              Start Scanning
            </Button>
          </div>
        ) : (
          <div className="relative w-full max-w-lg">
            <Card className="overflow-hidden border-zinc-800 bg-zinc-900">
              <div className="relative aspect-video">
                <BarcodeScanner onScan={handleScan} />
                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute right-2 top-2 rounded-full bg-zinc-950/80 text-white hover:bg-zinc-950"
                  onClick={() => setIsScanning(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </Card>
            <p className="mt-2 text-center text-xs text-zinc-500">
              Position the barcode within the frame
            </p>
          </div>
        )}

        {scannedBarcode && !isScanning && (
          <p className="mt-4 text-sm text-zinc-400">
            Last scanned: <span className="text-zinc-200">{scannedBarcode}</span>
          </p>
        )}
      </div>
    </section>
  );
}
