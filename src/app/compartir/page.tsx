import React, { Suspense } from "react";
import type { Metadata } from "next";
import { HeartHandshake } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ShareMemoryForm } from "@/components/ShareMemoryForm";

export const metadata: Metadata = {
  title: "Compartir — Promoción 1996",
  description:
    "Comparte una foto para un álbum o un mensaje de texto para Recuerdos. Son dos envíos distintos.",
};

export default function CompartirPage() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory-paper">
      <Navbar />

      <main id="contenido-principal" className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#A52728]">
              <HeartHandshake className="h-4 w-4" />
              <span>Participación de exalumnos · El comité revisa antes de publicar</span>
            </div>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-[#142B53]">
              Compartir
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#111827]/80">
              Hay dos cosas distintas. Una foto va a un álbum. Un mensaje va a
              Recuerdos. No se envían las dos al mismo tiempo.
            </p>
          </div>

          <Suspense
            fallback={
              <p className="text-sm text-[#142B53]">Cargando el formulario…</p>
            }
          >
            <ShareMemoryForm />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
