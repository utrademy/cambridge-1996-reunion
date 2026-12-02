import React from "react";
import type { Metadata } from "next";
import { HeartHandshake } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ShareMemoryForm } from "@/components/ShareMemoryForm";

export const metadata: Metadata = {
  title: "Dejar un mensaje — Promoción 1996",
  description:
    "Deja un mensaje para la Promoción 1996. Si quieres, adjunta también una fotografía para la galería.",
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
              <span>Participación de Exalumnos · Moderación Previa</span>
            </div>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-[#142B53]">
              Dejar un mensaje
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#111827]/80">
              Escribe un mensaje para tus compañeros. No hace falta elegir
              álbum: los mensajes se publican en Recuerdos, después de que el
              comité los apruebe. Si también quieres compartir una foto, márcalo
              en el formulario y elige la galería solo para esa foto.
            </p>
          </div>

          <ShareMemoryForm />
        </div>
      </main>

      <Footer />
    </div>
  );
}
