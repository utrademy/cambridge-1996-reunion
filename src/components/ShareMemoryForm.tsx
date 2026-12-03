"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Upload,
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

export function ShareMemoryForm() {
  const [attachPhoto, setAttachPhoto] = useState(false);
  const [submitterName, setSubmitterName] = useState("");
  const [graduationInfo, setGraduationInfo] = useState("Promoción 1996");
  const [title, setTitle] = useState("");
  const [messageContent, setMessageContent] = useState("");
  const [categorySuggestion, setCategorySuggestion] =
    useState<MediaCategory>("Reencuentro 2026");
  const [yearSuggestion, setYearSuggestion] = useState<GalleryYear>(2026);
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
  const [success, setSuccess] = useState<{
    id: string;
    withPhoto: boolean;
  } | null>(null);

  const handleYearChange = (yr: GalleryYear) => {
    setYearSuggestion(yr);
    const allowed = CATEGORIES_BY_YEAR[yr];
    if (!allowed.includes(categorySuggestion)) {
      setCategorySuggestion(defaultCategoryForYear(yr));
    }
  };

  const handleCategoryChange = (cat: MediaCategory) => {
    setCategorySuggestion(cat);
    const owner = GALLERY_YEARS.find((year) =>
      CATEGORIES_BY_YEAR[year].includes(cat)
    );
    if (owner) setYearSuggestion(owner);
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
          : "Error al optimizar la imagen localmente."
      );
    } finally {
      setProcessingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!consentPublic || !consentPrivacy) {
      setErrorMessage(
        "Marca las dos autorizaciones para poder enviar tu mensaje."
      );
      return;
    }

    if (attachPhoto && !optimizedImage) {
      setErrorMessage(
        "Selecciona la fotografía o desmarca «También quiero adjuntar una fotografía» para enviar solo el mensaje."
      );
      return;
    }

    if (attachPhoto && processingImage) {
      setErrorMessage("Espera un momento: la fotografía todavía se está preparando.");
      return;
    }

    setSubmitting(true);
    try {
      const withPhoto = attachPhoto && Boolean(optimizedImage);
      let previewUrl = optimizedImage?.previewDataUrl;
      let thumbUrl = optimizedImage?.thumbDataUrl;
      if (withPhoto && optimizedImage && photoTurn) {
        previewUrl = await rotateDataUrl(optimizedImage.previewDataUrl, photoTurn);
        thumbUrl = await rotateDataUrl(optimizedImage.thumbDataUrl, photoTurn);
      }
      const submissionPayload = {
        submission_type: withPhoto ? "both" : "story",
        submitter_name: submitterName,
        submitter_graduation_info: graduationInfo,
        title,
        message_content: messageContent,
        category_suggestion: withPhoto ? categorySuggestion : "Recuerdos",
        year_suggestion: withPhoto ? yearSuggestion : 1996,
        media_preview_url: withPhoto ? previewUrl : undefined,
        media_thumb_url: withPhoto ? thumbUrl : undefined,
        consent_public_display: consentPublic,
        consent_privacy_policy: consentPrivacy,
        allow_download: withPhoto ? allowDownload : false,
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
          "El servidor no pudo recibir el envío. Si adjuntaste una foto muy pesada, intenta con una más liviana."
        );
        return;
      }

      if (!response.ok) {
        setErrorMessage(data.error || "No se pudo completar el envío.");
        return;
      }

      setSuccess({ id: data.submissionId || "recibido", withPhoto });
    } catch {
      setErrorMessage("Error de red al enviar tu mensaje.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-2xl border-2 border-[#142B53]/20 bg-[#FCFBF7] p-8 text-center shadow-lg">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-900/10 text-emerald-800">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-4 font-serif text-2xl sm:text-3xl font-bold text-[#142B53]">
          {success.withPhoto
            ? "Mensaje y fotografía recibidos"
            : "Mensaje recibido"}
        </h2>
        <p className="mt-2 text-sm sm:text-base text-[#111827]/80 max-w-xl mx-auto">
          El comité lo revisa antes de publicarlo (
          <code className="rounded bg-[#142B53]/10 px-2 py-0.5 text-xs font-mono">
            {success.id}
          </code>
          ).{" "}
          {success.withPhoto
            ? "Cuando lo aprueben, el mensaje aparece en Recuerdos y la foto en la galería que elegiste."
            : "Cuando lo aprueben, el mensaje aparece en Recuerdos y Mensajes. No hace falta elegir una galería."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSuccess(null);
              setTitle("");
              setMessageContent("");
              setOptimizedImage(null);
              setAttachPhoto(false);
            }}
            className="min-h-[44px] rounded-md bg-[#A52728] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8B1E1F]"
          >
            Enviar otro mensaje
          </button>
          <Link
            href="/historias"
            className="min-h-[44px] inline-flex items-center rounded-md border border-[#142B53]/25 bg-white px-5 py-2.5 text-sm font-semibold text-[#142B53] hover:bg-[#142B53] hover:text-white"
          >
            Ver Recuerdos y Mensajes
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

      <p className="rounded-xl border border-[#142B53]/15 bg-[#F6F2E9] px-4 py-3 text-sm text-[#142B53]">
        Este formulario publica un mensaje en Recuerdos. La fotografía es
        opcional: solo si la adjuntas te pedimos en qué galería guardarla.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="submitterName"
            className="block text-sm font-bold text-[#142B53]"
          >
            Tu nombre completo *
          </label>
          <input
            id="submitterName"
            type="text"
            required
            value={submitterName}
            onChange={(e) => setSubmitterName(e.target.value)}
            placeholder="Ej. Juan Carlos Gómez"
            className="mt-1.5 w-full rounded-lg border border-[#142B53]/25 bg-white px-3.5 py-2.5 text-sm text-[#111827]"
          />
        </div>
        <div>
          <label
            htmlFor="graduationInfo"
            className="block text-sm font-bold text-[#142B53]"
          >
            Salón o referencia en 1996 *
          </label>
          <input
            id="graduationInfo"
            type="text"
            required
            value={graduationInfo}
            onChange={(e) => setGraduationInfo(e.target.value)}
            placeholder="Promoción 1996"
            className="mt-1.5 w-full rounded-lg border border-[#142B53]/25 bg-white px-3.5 py-2.5 text-sm text-[#111827]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="memoryTitle"
          className="block text-sm font-bold text-[#142B53]"
        >
          Título del mensaje *
        </label>
        <input
          id="memoryTitle"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej. Amistades que trascienden el tiempo"
          className="mt-1.5 w-full rounded-lg border border-[#142B53]/25 bg-white px-3.5 py-2.5 text-sm text-[#111827]"
        />
      </div>

      <div>
        <label
          htmlFor="messageContent"
          className="block text-sm font-bold text-[#142B53]"
        >
          Tu mensaje *
        </label>
        <textarea
          id="messageContent"
          rows={4}
          required
          value={messageContent}
          onChange={(e) => setMessageContent(e.target.value)}
          placeholder="Escribe el mensaje para tus compañeros de la Promoción 1996."
          className="mt-1.5 w-full rounded-lg border border-[#142B53]/25 bg-white px-3.5 py-2.5 text-sm text-[#111827]"
        />
      </div>

      <div className="rounded-xl border border-[#142B53]/15 bg-white p-4">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={attachPhoto}
            onChange={(e) => {
              setAttachPhoto(e.target.checked);
              setErrorMessage(null);
            }}
            className="mt-1 h-4 w-4 rounded border-[#142B53]"
          />
          <span>
            <strong className="text-sm text-[#142B53]">
              También quiero adjuntar una fotografía
            </strong>
            <span className="mt-0.5 block text-xs text-[#111827]/70">
              Opcional. Si no la marcas, se envía solo el mensaje.
            </span>
          </span>
        </label>

        {attachPhoto && (
          <div className="mt-4 space-y-4 border-t border-[#142B53]/10 pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="yearSuggestion"
                  className="block text-sm font-bold text-[#142B53]"
                >
                  Galería de la foto *
                </label>
                <select
                  id="yearSuggestion"
                  value={yearSuggestion}
                  onChange={(e) =>
                    handleYearChange(Number(e.target.value) as GalleryYear)
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#142B53]/25 bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                >
                  <option value={1996}>Galería 1996 · Archivo del colegio</option>
                  <option value={2016}>Galería 2016 · Encuentro 20 años</option>
                  <option value={2023}>Galería 2023 · Encuentro 27 años</option>
                  <option value={2026}>Galería 2026 · El gran reencuentro</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="categorySuggestion"
                  className="block text-sm font-bold text-[#142B53]"
                >
                  Álbum de la foto *
                </label>
                <select
                  id="categorySuggestion"
                  value={categorySuggestion}
                  onChange={(e) =>
                    handleCategoryChange(e.target.value as MediaCategory)
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#142B53]/25 bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                >
                  {CATEGORIES_BY_YEAR[yearSuggestion].map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-xl border-2 border-dashed border-[#142B53]/25 bg-[#F6F2E9]/60 p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[#142B53]">
                    <ImagePlus className="h-4 w-4 text-[#A52728]" />
                    <span>Fotografía</span>
                  </h3>
                  <p className="mt-1 text-xs text-[#111827]/75">
                    JPG, PNG o WebP. Se prepara una vista previa antes de
                    enviarla a moderación.
                  </p>
                </div>
                <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-md bg-[#142B53] px-4 py-2 text-xs font-semibold text-[#F6F2E9] hover:bg-[#1B396E] shrink-0">
                  <Upload className="h-4 w-4" />
                  <span>Seleccionar imagen</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>

              {processingImage && (
                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-[#142B53]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#A52728]" />
                  <span>Preparando la fotografía...</span>
                </div>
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
                  <div className="text-xs space-y-1 flex-1">
                    <p className="font-bold text-[#142B53]">
                      {optimizedImage.originalName} ({optimizedImage.width}×
                      {optimizedImage.height} px)
                    </p>
                    <p className="text-emerald-800 font-medium flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5" />
                      Lista para enviar ({optimizedImage.previewSizeKb} KB)
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setPhotoTurn((current) => ((current + 90) % 360) as 0 | 90 | 180 | 270)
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
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border border-[#142B53]/15 bg-[#F6F2E9] p-4 text-xs sm:text-sm text-[#111827]">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={consentPublic}
            onChange={(e) => setConsentPublic(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-[#142B53]"
          />
          <span>
            <strong>Consentimiento de publicación conmemorativa *:</strong>{" "}
            Autorizo al comité organizador de la Promoción 1996 a publicar este
            mensaje{attachPhoto ? " y la fotografía" : ""} en este portal una
            vez sea aprobado en moderación.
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
            <strong>Aviso de privacidad y derechos de imagen *:</strong> Declaro
            que el material compartido es respetuoso con mis compañeros y acepto
            la{" "}
            <Link
              href="/privacidad"
              className="font-semibold text-[#A52728] underline"
            >
              política de privacidad y retiro de contenido
            </Link>
            .
          </span>
        </label>

        {attachPhoto && (
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={allowDownload}
              onChange={(e) => setAllowDownload(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-[#142B53]"
            />
            <span>
              Permitir que mis compañeros de promoción puedan descargar esta
              fotografía desde el visor de galería (opcional).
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

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <p className="flex items-center gap-1.5 text-xs text-[#111827]/70">
          <ShieldCheck className="h-4 w-4 text-[#142B53]" />
          Los envíos son revisados por el comité organizador antes de
          publicarse.
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-[#A52728] px-8 py-3 text-base font-semibold text-white shadow-md transition hover:bg-[#8B1E1F] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Enviando a moderación...</span>
            </>
          ) : (
            <span>
              {attachPhoto
                ? "Enviar mensaje y foto para moderación"
                : "Enviar mensaje para moderación"}
            </span>
          )}
        </button>
      </div>
    </form>
  );
}
