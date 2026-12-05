import React from "react";
import Link from "next/link";
import { Camera, Film, HeartHandshake, ShieldCheck } from "lucide-react";
import {
  ClassOf1996HeroEmblem,
  NewCambridgeNavbarLogo,
} from "./BrandLogos";

export function Footer() {
  return (
    <footer className="relative z-30 bg-[#0E1E38] text-[#F6F2E9]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-8 border-b border-white/15 pb-8">
          {/* Left: New Cambridge School emblem */}
          <div className="flex flex-col items-center md:items-start gap-2">
            <NewCambridgeNavbarLogo />
            <p className="text-xs text-[#F6F2E9]/75 text-center md:text-left max-w-xs mt-1">
              Calle 32 #22-140, Cañaveral, Floridablanca · Sábado, 19 de
              diciembre de 2026 (1:15 p. m. Colegio · 6:00 p. m. Salón Andalucía, Club Campestre)
            </p>
          </div>

          {/* Center: Class of 1996 — 30 Years Reunion */}
          <div className="flex flex-col items-center justify-center">
            <ClassOf1996HeroEmblem compact />
          </div>

          {/* Right: Quick Action Icons & Navigation matching V2 Footer */}
          <div className="flex flex-col items-center md:items-end gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/galeria/1996"
                aria-label="Galería 1996"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/5 text-[#F6F2E9] transition hover:border-[#D9B875] hover:bg-white/15"
              >
                <Camera className="h-4 w-4" />
              </Link>
              <Link
                href="/videos/historia"
                aria-label="Videos Conmemorativos"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/5 text-[#F6F2E9] transition hover:border-[#D9B875] hover:bg-white/15"
              >
                <Film className="h-4 w-4" />
              </Link>
              <Link
                href="/historias"
                aria-label="Recuerdos y mensajes"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/5 text-[#F6F2E9] transition hover:border-[#D9B875] hover:bg-white/15"
              >
                <HeartHandshake className="h-4 w-4" />
              </Link>
            </div>
            <div className="flex flex-wrap justify-center md:justify-end gap-x-4 gap-y-1 text-xs text-[#F6F2E9]/80">
              <Link href="/galeria/1996" className="hover:text-white underline-offset-4 hover:underline">
                Galería 1996
              </Link>
              <Link href="/galeria/2016" className="hover:text-white underline-offset-4 hover:underline">
                Galería 2016
              </Link>
              <Link href="/galeria/2023" className="hover:text-white underline-offset-4 hover:underline">
                Galería 2023
              </Link>
              <Link href="/galeria/2026" className="hover:text-white underline-offset-4 hover:underline">
                Galería 2026
              </Link>
              <Link href="/historias" className="hover:text-white underline-offset-4 hover:underline">
                Recuerdos
              </Link>
              <Link href="/privacidad" className="inline-flex items-center gap-1 hover:text-white underline-offset-4 hover:underline">
                <ShieldCheck className="h-3.5 w-3.5 text-[#D9B875]" />
                Privacidad
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between text-center sm:text-left">
          <p className="max-w-xl text-sm leading-relaxed text-[#F6F2E9]/90">
            <span className="block font-semibold text-[#F6F2E9]">
              © 2026 Luis Alfredo Betancourt y el Comité Organizador.
            </span>
            <span className="mt-1 block text-[#F6F2E9]/75">
              Página creada para uso exclusivo del reencuentro de la Promoción
              1996. Todos los derechos reservados.
            </span>
          </p>
          <p className="shrink-0 text-sm font-semibold tracking-wide text-[#D9B875]">
            1996 – 2026 · 30 Years Reunion
          </p>
        </div>
      </div>
    </footer>
  );
}
