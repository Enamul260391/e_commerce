"use client";
import { useState, type MouseEvent } from "react";
import Image from "next/image";
import { ZoomIn } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { cn } from "@repo/ui";
import type { Product } from "@repo/types";

export function ProductGallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0);
  const [origin, setOrigin] = useState("50% 50%");
  const [zoom, setZoom] = useState(false);
  const [lightbox, setLightbox] = useState(false);

  const onMove = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setLightbox(true)}
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={onMove}
        aria-label={`${product.name} — বড় ছবি দেখুন`}
        className="relative block aspect-square w-full overflow-hidden rounded-card bg-line/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <Image src={product.images[active]} alt={product.name} fill priority sizes="(max-width:768px) 100vw, 50vw"
          className={cn("object-cover transition-transform duration-base motion-reduce:transform-none", zoom && "scale-150")}
          style={{ transformOrigin: origin }} />
        <span className="absolute bottom-3 right-3 rounded-full bg-black/50 p-2 text-white"><ZoomIn size={18} /></span>
      </button>
      <div className="flex gap-2 overflow-x-auto">
        {product.images.map((src, i) => (
          <button key={src} type="button" onClick={() => setActive(i)} aria-label={`${i + 1} নম্বর ছবি`} aria-pressed={active === i}
            className={cn("relative h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand", active === i ? "border-brand" : "border-transparent")}>
            <Image src={src} alt="" fill sizes="64px" className="object-cover" />
          </button>
        ))}
      </div>

      <Dialog.Root open={lightbox} onOpenChange={setLightbox}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80" />
          <Dialog.Content className="fixed inset-4 z-50 flex items-center justify-center focus:outline-none">
            <Dialog.Title className="sr-only">{product.name}</Dialog.Title>
            <Image src={product.images[active]} alt={product.name} fill sizes="100vw" className="object-contain" />
            <Dialog.Close aria-label="বন্ধ করুন" className="absolute right-4 top-4 rounded-full bg-white/20 px-3 py-1 text-white">✕</Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
