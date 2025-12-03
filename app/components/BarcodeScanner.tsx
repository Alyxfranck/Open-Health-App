"use client";

import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader, NotFoundException } from "@zxing/library";
import { motion, AnimatePresence } from "motion/react";
import { ScanLine, Camera } from "lucide-react";

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  autoStart?: boolean;
}

export default function BarcodeScanner({ onScan, autoStart = false }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string>("");
  const [scanSuccess, setScanSuccess] = useState(false);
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
      const backCamera = videoInputDevices.find(
        (device) =>
          device.label.toLowerCase().includes("back") ||
          device.label.toLowerCase().includes("rear") ||
          device.label.toLowerCase().includes("environment")
      );

      // Use back camera if found, otherwise fall back to the last camera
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
            setScanSuccess(true);
            setTimeout(() => setScanSuccess(false), 500);
            onScan(result.getText());
          }
          if (err && !(err instanceof NotFoundException)) {
            // Only log errors that aren't "not found" errors during continuous scanning
            if (err.name !== 'IndexSizeError') {
              console.error("Scan error:", err);
            }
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
    if (autoStart) {
      startScanning();
    }
    return () => {
      if (codeReaderRef.current) {
        codeReaderRef.current.reset();
      }
    };
  }, [autoStart]);

  return (
    <div className="relative h-full w-full">
      {/* Video Feed */}
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ display: isScanning ? "block" : "none" }}
        playsInline
        muted
      />

      {/* Camera Not Active State */}
      {!isScanning && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center gap-4"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-zinc-800">
              <Camera className="h-10 w-10 text-zinc-400" />
            </div>
            <p className="text-sm text-zinc-500">Camera ready to scan</p>
          </motion.div>
        </div>
      )}

      {/* Scanning Overlay */}
      {isScanning && (
        <div className="pointer-events-none absolute inset-0">
          {/* Corner brackets */}
          <div className="absolute left-8 top-8 h-12 w-12 border-l-4 border-t-4 border-white" />
          <div className="absolute right-8 top-8 h-12 w-12 border-r-4 border-t-4 border-white" />
          <div className="absolute bottom-8 left-8 h-12 w-12 border-b-4 border-l-4 border-white" />
          <div className="absolute bottom-8 right-8 h-12 w-12 border-b-4 border-r-4 border-white" />

          {/* Scanning line animation */}
          <motion.div
            className="absolute left-8 right-8 h-0.5 bg-gradient-to-r from-transparent via-white to-transparent"
            animate={{
              top: ["20%", "80%", "20%"],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear",
            }}
          />

          {/* Center scan icon */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <ScanLine className="h-8 w-8 text-white opacity-60" />
          </div>
        </div>
      )}

      {/* Success Flash */}
      <AnimatePresence>
        {scanSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-green-500"
          />
        )}
      </AnimatePresence>

      {/* Error Message */}
      {error && (
        <div className="absolute inset-x-0 bottom-4 mx-4 rounded-lg bg-red-500/90 px-4 py-2 text-center text-sm text-white backdrop-blur-sm">
          {error}
        </div>
      )}
    </div>
  );
}
