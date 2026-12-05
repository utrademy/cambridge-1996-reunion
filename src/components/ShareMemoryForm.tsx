"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MessageSquareQuote,
  RotateCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  CATEGORIES_BY_YEAR,
  defaultCategoryForYear,
  GALLERY_YEARS,
} from "@/lib/galleryCatalog";
import {
  processImageForFreeTier,
  rotateDataUrl,
  type OptimizedImagePair,
} from "@/lib/imageOptimizer";
import { photoRotationStyle } from "@/lib/photoOrientation";
import type { GalleryYear, MediaCategory } from "@/types/cms";

type ShareMode = "foto" | "mensaje";

function readYear(value: string | null): GalleryYear {
  const year = Number(value);
  if (year === 1996 || year === 2016 || year === 2023 || year === 2026) {
    return year;
  }
  return 2026;
}

export function ShareMemoryForm() {
  const search = useSearchParams();
  const mode: ShareMode | null =
    search.get("tipo") === "foto"
      ? "foto"
      : search.get("tipo") === "mensaje"
        ? "mensaje"
        : null;
  const initialYear = readYear(search.get("anio"));

  if (!mode) {
    return <ShareChoice />;
  }

  return <ShareForm mode={mode} initialYear={initialYear} />;
}

function ShareChoice() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Link
        href="/compartir?tipo=foto"
        className="rounded-2xl border border-[#142B53]/15 bg-[#FCFBF7] p-6 shadow-md transition hover:-translate-y-0.5 hover:border-[#A52728]/40"
      >
        <Camera className="h-7 w-7 text-[#A52728]" />
        <h2 className="mt-3 font-serif text-2xl font-bold text-[#142B53]">
          Compartir una foto
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#111827]/80">
          La foto entra al álbum que elijas. Puedes agregar una nota corta,
          opcional, que solo se ve al abrir la foto en grande. No se publica
          como mensaje.
        </p>
      </Link>
      <Link
        href="/compartir?tipo=mensaje"
        className="rounded-2xl border border-[#142B53]/15 bg-[#FCFBF7] p-6 shadow-md transition hover:-translate-y-0.5 hover:border-[#A52728]/40"
      >
        <MessageSquareQuote className="h-7 w-7 text-[#A52728]" />
        <h2 className="mt-3 font-serif text-2xl font-bold text-[#142B53]">
          Compartir un mensaje
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#111827]/80">
          Un texto para Recuerdos y Mensajes: tu nombre, un título y el
          recuerdo. No lleva foto ni álbum.
        </p>
      </Link>
    </div>
  );
}

function ShareForm({
  mode,
  initialYear,
}: {
  mode: ShareMode;
  initialYear: GalleryYear;
}) {
  const [submitterName, setSubmitterName] = useState("");
  const [graduationInfo, setGraduationInfo] = useState("Promoción 1996");
  const [title, setTitle] = useState("");
  const [messageContent, setMessageContent] = useState("");
  const [photoNote, setPhotoNote] = useState("");
  const [yearSuggestion, setYearSuggestion] = useState<GalleryYear>(initialYear);
  const [categorySuggestion, setCategorySuggestion] = useState<MediaCategory>(
    defaultCategoryForYear(initialYear)
  );
  const [consentPublic, setConsentPublic] = useState(false);
  const [consentPrivacy, setConsentPrivacy] = useState(false);
  const [allowDownload, setAllowDownload] = useState(true);
  const [honeypot, setHoneypot] = useState("");
  const [optimizedImage, setOptimizedImage] =
    useState<OptimizedImagePair | null>(null);
  const [photoTurn, setPhotoTurn] = useState<0 | 90 | 180 | 270>(0);
  const [processingImage, setProcessingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const categories = useMemo(
    () => CATEGORIES_BY_YEAR[yearSuggestion],
    [yearSuggestion]
  );

  const handleYearChange = (yr: GalleryYear) => {
    setYearSuggestion(yr);
    const allowed = CATEGORIES_BY_YEAR[yr];
    if (!allowed.includes(categorySuggestion)) {
      setCategorySuggestion(defaultCategoryForYear(yr));
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    setProcessingImage(true);
    try {
      const result = await processImageForFreeTier(file);
      setPhotoTurn(0);
      setOptimizedImage(result);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Error al preparar la fotografía."
      );
    } finally {
      setProcessingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!consentPublic || !consentPrivacy) {
      setErrorMessage("Marca las dos autorizaciones para poder enviar.");
      return;
    }
    if (mode === "foto" && !optimizedImage) {
      setErrorMessage("Selecciona la fotografía que quieres compartir.");
      return;
    }
    if (mode === "foto" && processingImage) {
      setErrorMessage("Espera un momento: la fotografía todavía se está preparando.");
      return;
    }
    if (mode === "mensaje" && title.trim().length < 2) {
      setErrorMessage("Escribe un título para el mensaje.");
      return;
    }
    if (mode === "mensaje" && messageContent.trim().length < 3) {
      setErrorMessage("Escribe el mensaje que quieres compartir.");
      return;
    }

    setSubmitting(true);
    try {
      let previewUrl: string | undefined;
      let thumbUrl: string | undefined;
      if (mode === "foto" && optimizedImage) {
        previewUrl = optimizedImage.previewDataUrl;
        thumbUrl = optimizedImage.thumbDataUrl;
        if (photoTurn) {
          previewUrl = await rotateDataUrl(previewUrl, photoTurn);
          thumbUrl = await rotateDataUrl(thumbUrl, photoTurn);
        }
      }

      const submissionPayload =
        mode === "foto"
          ? {
              submission_type: "photo" as const,
              submitter_name: submitterName,
              submitter_graduation_info: graduationInfo,
              title: `Foto de ${submitterName.trim()}`,
              message_content: photoNote.trim(),
              category_suggestion: categorySuggestion,
              year_suggestion: yearSuggestion,
              media_preview_url: previewUrl,
              media_thumb_url: thumbUrl,
              consent_public_display: true as const,
              consent_privacy_policy: true as const,
              allow_download: allowDownload,
              honeypot,
            }
          : {
              submission_type: "story" as const,
              submitter_name: submitterName,
              submitter_graduation_info: graduationInfo,
              title,
              message_content: messageContent,
              category_suggestion: "Recuerdos" as const,
              year_suggestion: 1996 as const,
              consent_public_display: true as const,
              consent_privacy_policy: true as const,
              allow_download: false,
              honeypot,
            };

      const response = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "public_submission",
          payload: submissionPayload,
        }),
      });

      let data: { error?: string; submissionId?: string } = {};
      try {
        data = await response.json();
      } catch {
        setErrorMessage(
          "El servidor no pudo recibir el envío. Si la foto es muy pesada, intenta con otra."
        );
        return;
      }

      if (!response.ok) {
        setErrorMessage(data.error || "No se pudo completar el envío.");
        return;
      }

      setSuccessId(data.submissionId || "recibido");
    } catch {
      setErrorMessage("Error de red al enviar.");
    } finally {
      setSubmitting(false);
    }
  };

  if (successId) {
    return (
      <div className="rounded-2xl border-2 border-[#142B53]/20 bg-[#FCFBF7] p-8 text-center shadow-lg">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-900/10 text-emerald-800">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-4 font-serif text-2xl sm:text-3xl font-bold text-[#142B53]">
          {mode === "foto" ? "Fotografía recibida" : "Mensaje recibido"}
        </h2>
        <p className="mt-2 text-sm sm:text-base text-[#111827]/80 max-w-xl mx-auto">
          El comité lo revisa antes de publicarlo (
          <code className="rounded bg-[#142B53]/10 px-2 py-0.5 text-xs font-mono">
            {successId}
          </code>
          ).{" "}
          {mode === "foto"
            ? "Cuando lo aprueben, la foto aparece en el álbum que elegiste. Si escribiste una nota, se ve al abrir la foto en grande."
            : "Cuando lo aprueben, el mensaje aparece en Recuerdos y Mensajes."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={mode === "foto" ? `/galeria/${yearSuggestion}` : "/historias"}
            className="min-h-[44px] inline-flex items-center rounded-md bg-[#A52728] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8B1E1F]"
          >
            {mode === "foto" ? "Volver a la galería" : "Ver Recuerdos y Mensajes"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#142B53]/15 bg-[#FCFBF7] p-6 sm:p-8 shadow-md space-y-6"
    >
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="website_hp">No llenar este campo</label>
        <input
          id="website_hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="rounded-xl border border-[#142B53]/15 bg-[#F6F2E9] px-4 py-3 text-sm leading-relaxed text-[#142B53]">
        {mode === "foto" ? (
          <>
            <p className="font-bold">Cómo compartir una foto</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Escribe tu nombre.</li>
              <li>Elige la galería y el álbum.</li>
              <li>Selecciona la foto. Si quedó de lado, usa Girar.</li>
              <li>
                La nota es opcional. Si la escribes, solo aparece debajo de la
                foto cuando alguien la abre en grande. No es un mensaje.
              </li>
              <li>Marca las autorizaciones y envía.</li>
            </ol>
          </>
        ) : (
          <>
            <p className="font-bold">Cómo compartir un mensaje</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Escribe tu nombre.</li>
              <li>Pon un título.</li>
              <li>Escribe el recuerdo o el mensaje.</li>
              <li>Marca las autorizaciones y envía.</li>
            </ol>
            <p className="mt-2">
              Esto se publica en Recuerdos y Mensajes. No sube una fotografía.
            </p>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-[#142B53]" htmlFor="nombre">
            Tu nombre *
          </label>
          <input
            id="nombre"
            required
            value={submitterName}
            onChange={(e) => setSubmitterName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#142B53]/25 bg-white px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#142B53]" htmlFor="promo">
            Promoción
          </label>
          <input
            id="promo"
            required
            value={graduationInfo}
            onChange={(e) => setGraduationInfo(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#142B53]/25 bg-white px-3 py-2 text-sm"
          />
        </div>
      </div>

      {mode === "mensaje" ? (
        <>
          <div>
            <label className="block text-xs font-bold text-[#142B53]" htmlFor="titulo">
              Título del mensaje *
            </label>
            <input
              id="titulo"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#142B53]/25 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#142B53]" htmlFor="mensaje">
              Tu mensaje *
            </label>
            <textarea
              id="mensaje"
              required
              rows={6}
              value={messageContent}
              onChange={(e) => setMessageContent(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#142B53]/25 bg-white px-3 py-2 text-sm"
            />
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#142B53]" htmlFor="galeria">
                Galería *
              </label>
              <select
                id="galeria"
                value={yearSuggestion}
                onChange={(e) => handleYearChange(Number(e.target.value) as GalleryYear)}
                className="mt-1 w-full rounded-lg border border-[#142B53]/25 bg-white px-3 py-2 text-sm"
              >
                {GALLERY_YEARS.map((year) => (
                  <option key={year} value={year}>
                    Galería {year}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#142B53]" htmlFor="album">
                Álbum *
              </label>
              <select
                id="album"
                value={categorySuggestion}
                onChange={(e) => setCategorySuggestion(e.target.value as MediaCategory)}
                className="mt-1 w-full rounded-lg border border-[#142B53]/25 bg-white px-3 py-2 text-sm"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#142B53]">
              Fotografía *
            </label>
            <p className="mt-1 text-xs text-[#111827]/70">
              JPG, PNG o WebP. Se prepara antes de enviarla.
            </p>
            <label className="mt-2 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-md border border-[#142B53]/25 bg-white px-4 py-2 text-sm font-semibold text-[#142B53] hover:bg-[#F6F2E9]">
              <ImagePlus className="h-4 w-4" />
              Seleccionar imagen
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={handleFileChange}
              />
            </label>
            {processingImage && (
              <p className="mt-2 flex items-center gap-2 text-xs text-[#142B53]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Preparando la fotografía…
              </p>
            )}
            {optimizedImage && (
              <div className="mt-4 flex flex-col sm:flex-row items-center gap-4 rounded-lg border border-[#142B53]/15 bg-white p-3">
                <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded border border-[#142B53]/15">
                  <Image
                    src={optimizedImage.thumbDataUrl}
                    alt="Vista previa de la fotografía"
                    fill
                    unoptimized
                    style={photoRotationStyle(photoTurn)}
                    className="object-cover"
                  />
                </div>
                <div className="text-xs space-y-1">
                  <p className="font-bold text-[#142B53]">
                    {optimizedImage.originalName}
                  </p>
                  <p className="flex items-center gap-1 font-medium text-emerald-800">
                    <Sparkles className="h-3.5 w-3.5" />
                    Lista para enviar ({optimizedImage.previewSizeKb} KB)
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoTurn(
                        (current) => ((current + 90) % 360) as 0 | 90 | 180 | 270
                      )
                    }
                    className="mt-1 inline-flex items-center gap-1 rounded border border-[#142B53]/25 bg-[#F6F2E9] px-2 py-1 text-[11px] font-bold text-[#142B53]"
                  >
                    <RotateCw className="h-3 w-3" />
                    Girar para enderezar
                    {photoTurn ? ` · ${photoTurn}°` : ""}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#142B53]" htmlFor="nota">
              Nota de la foto (opcional)
            </label>
            <p className="mt-1 text-xs text-[#111827]/70">
              Puedes dejarla vacía y enviar solo la foto. Si escribes algo, se
              ve debajo de la foto al abrirla en grande. No se publica en
              Recuerdos y Mensajes.
            </p>
            <textarea
              id="nota"
              rows={3}
              value={photoNote}
              onChange={(e) => setPhotoNote(e.target.value)}
              className="mt-2 w-full rounded-lg border border-[#142B53]/25 bg-white px-3 py-2 text-sm"
            />
          </div>
        </>
      )}

      <div className="space-y-3 rounded-xl border border-[#142B53]/15 bg-[#F6F2E9] p-4 text-xs sm:text-sm text-[#111827]">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={consentPublic}
            onChange={(e) => setConsentPublic(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-[#142B53]"
          />
          <span>
            <strong>Autorización de publicación *:</strong> autorizo al comité
            a publicar {mode === "foto" ? "esta fotografía" : "este mensaje"} en
            el sitio después de revisarlo.
          </span>
        </label>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={consentPrivacy}
            onChange={(e) => setConsentPrivacy(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-[#142B53]"
          />
          <span>
            <strong>Aviso de privacidad *:</strong> el material es respetuoso
            con mis compañeros y acepto la{" "}
            <Link href="/privacidad" className="font-semibold text-[#A52728] underline">
              política de privacidad
            </Link>
            .
          </span>
        </label>
        {mode === "foto" && (
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={allowDownload}
              onChange={(e) => setAllowDownload(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-[#142B53]"
            />
            <span>
              Permitir que mis compañeros puedan descargar esta fotografía
              (opcional).
            </span>
          </label>
        )}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-[#A52728] bg-[#A52728]/10 px-4 py-3 text-sm font-medium text-[#A52728]"
        >
          {errorMessage}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="flex items-center gap-1.5 text-xs text-[#111827]/70">
          <ShieldCheck className="h-4 w-4 text-[#142B53]" />
          El comité revisa el envío antes de publicarlo.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-[#A52728] px-8 py-3 text-base font-semibold text-white shadow-md transition hover:bg-[#8B1E1F] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Enviando…
            </>
          ) : mode === "foto" ? (
            "Enviar foto"
          ) : (
            "Enviar mensaje"
          )}
        </button>
      </div>

      <p className="text-xs text-[#111827]/65">
        {mode === "foto" ? (
          <Link href="/compartir?tipo=mensaje" className="underline">
            Si lo que quieres es un mensaje de texto, entra aquí.
          </Link>
        ) : (
          <Link href="/compartir?tipo=foto" className="underline">
            Si lo que quieres es subir una foto, entra aquí.
          </Link>
        )}
      </p>
    </form>
  );
}
