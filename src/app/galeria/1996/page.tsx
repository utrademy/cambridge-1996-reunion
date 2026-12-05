import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Camera, Plus } from "lucide-react";
import { Footer } from "@/components/Footer";
import { InteractiveGallery } from "@/components/InteractiveGallery";
import { Navbar } from "@/components/Navbar";
import { contentRepository } from "@/lib/contentRepository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Galería 1996 — Anuario y Recuerdos",
  description:
    "Recuerdos del colegio en 1996: anuario, compañeros y el campus de la Promoción 1996 del New Cambridge School.",
};

export default async function Galeria1996Page() {
  const assets = await contentRepository.getMediaByYear(1996);

  return (
    <div className="min-h-screen flex flex-col bg-ivory-paper">
      <Navbar />

      <main id="contenido-principal" className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {/* Interior Editorial Header matching V2 Right Top Panel */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#142B53]/15 pb-6 mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#A52728]">
                <Camera className="h-4 w-4" />
                <span>Archivo Histórico · Class of 1996</span>
              </div>
              <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-[#142B53]">
                Galería 1996
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[#111827]/80 max-w-2xl">
                Recuerdos del colegio en 1996, los de nuestra promoción.
                Rostros, salones y ceremonias que siguen en la memoria, treinta
                años después.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/galeria/2026"
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#142B53]/25 bg-[#FCFBF7] px-4 py-2 text-sm font-semibold text-[#142B53] hover:bg-[#142B53] hover:text-white transition"
              >
                Ver Galería 2026 →
              </Link>
              <Link
                href="/compartir?tipo=foto&anio=1996"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md bg-[#A52728] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#8B1E1F] transition"
              >
                <Plus className="h-4 w-4" />
                <span>Compartir foto</span>
              </Link>
            </div>
          </div>

          <InteractiveGallery year={1996} initialAssets={assets} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
