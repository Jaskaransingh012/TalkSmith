'use client';
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Shield } from "lucide-react";

const CameraFeed = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Camera access denied:", err);
      }
    };

    startCamera();

    return () => {
      // cleanup camera on unmount
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
      className="rounded-2xl bg-zinc-900/40 backdrop-blur-md border border-white/10 overflow-hidden shadow-xl"
    >
      {/* Header */}
      <div className="bg-zinc-900/60 px-4 py-2 border-b border-white/10 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
        <span className="text-sm font-medium text-zinc-300 font-mono flex items-center gap-1">
          <Shield className="w-3 h-3" />
          Your Battle Feed
        </span>
      </div>

      {/* Camera Feed */}
      <div className="relative aspect-video bg-black">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
      </div>
    </motion.div>
  );
};

export default CameraFeed;