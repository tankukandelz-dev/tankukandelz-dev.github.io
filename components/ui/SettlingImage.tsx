"use client";
import Image from "next/image";
import { motion } from "framer-motion";

/** Photograph that settles gently into its frame the first time it is seen. */
export function SettlingImage({ src, alt, sizes, className = "" }: { src: string; alt: string; sizes: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-burgundy-deep ${className}`}>
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.07 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      </motion.div>
    </div>
  );
}
