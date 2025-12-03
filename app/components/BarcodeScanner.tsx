"use client";

import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader, NotFoundException } from "@zxing/library";

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
}

export default function BarcodeScanner({ onScan }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string>("");
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);

  const startScanning = async () => {
    try {
      setError("");
      
      if (!codeReaderRef.current) {
        codeReaderRef.current = new BrowserMultiFormatReader();
      }

      const videoInputDevices = await codeReaderRef.current.listVideoInputDevices();
      
      if (videoInputDevices.length === 0) {
        setError("No camera found");
        return;
      }

      // Find the back camera (environment-facing camera)
      // On mobile, back camera usually has "back" or "environment" in the label
      const backCamera = videoInputDevices.find(
        (device) =>
          device.label.toLowerCase().includes("back") ||
          device.label.toLowerCase().includes("rear") ||
          device.label.toLowerCase().includes("environment")
      );

      // Use back camera if found, otherwise fall back to the last camera (usually back on mobile)
      const selectedDeviceId = backCamera
        ? backCamera.deviceId
        : videoInputDevices[videoInputDevices.length - 1].deviceId;

      setIsScanning(true);

      await codeReaderRef.current.decodeFromVideoDevice(
        selectedDeviceId,
        videoRef.current!,
        (result: any, err: any) => {
          if (result) {
            console.log("Barcode detected:", result.getText());
            onScan(result.getText());
            // Optionally stop scanning after successful scan
            // stopScanning();
          }
          if (err && !(err instanceof NotFoundException)) {
            console.error("Scan error:", err);
          }
        }
      );
    } catch (err) {
      console.error("Error starting scanner:", err);
      setError("Failed to start camera. Please allow camera access.");
      setIsScanning(false);
    }
  };

  const stopScanning = () => {
    if (codeReaderRef.current) {
      codeReaderRef.current.reset();
    }
    setIsScanning(false);
  };

  useEffect(() => {
    return () => {
      if (codeReaderRef.current) {
        codeReaderRef.current.reset();
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="relative w-full max-w-md aspect-video bg-black rounded-lg overflow-hidden">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          style={{ display: isScanning ? "block" : "none" }}
        />
        {!isScanning && (
          <div className="absolute inset-0 flex items-center justify-center text-white">
            Click "Start Scanning" to begin
          </div>
        )}
      </div>

      {error && (
        <div className="text-red-500 text-sm">{error}</div>
      )}

      <button
        onClick={isScanning ? stopScanning : startScanning}
        className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
      >
        {isScanning ? "Stop Scanning" : "Start Scanning"}
      </button>
    </div>
  );
}
