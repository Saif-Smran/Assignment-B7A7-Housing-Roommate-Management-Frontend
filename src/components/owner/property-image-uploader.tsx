"use client";

import { ImagePlus, Loader2, Star, Trash2, UploadCloud, X } from "lucide-react";
import * as React from "react";
import { toast } from "react-toastify";
import {
  deletePropertyImage,
  uploadPropertyImages,
} from "@/api/properties.api";
import { Button } from "@/components/ui/button";
import type { PropertyImage } from "@/interfaces";

const MAX_FILES = 5;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

interface PendingPreview {
  id: string;
  file: File;
  previewUrl: string;
}

interface PropertyImageUploaderProps {
  /** Provided on edit page for immediate upload & delete; omit on create wizard. */
  propertyId?: string;
  existingImages?: PropertyImage[];
  onExistingImagesChange?: (images: PropertyImage[]) => void;
  pendingFiles?: File[];
  onPendingFilesChange?: (files: File[]) => void;
  disabled?: boolean;
}

export function PropertyImageUploader({
  propertyId,
  existingImages = [],
  onExistingImagesChange,
  pendingFiles,
  onPendingFilesChange,
  disabled = false,
}: PropertyImageUploaderProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [localFiles, setLocalFiles] = React.useState<File[]>(
    pendingFiles ?? [],
  );

  React.useEffect(() => {
    if (pendingFiles) {
      setLocalFiles(pendingFiles);
    }
  }, [pendingFiles]);

  const [previews, setPreviews] = React.useState<PendingPreview[]>([]);

  React.useEffect(() => {
    const next = localFiles.map((file, idx) => ({
      id: `${file.name}-${file.size}-${idx}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setPreviews(next);
    return () => {
      for (const item of next) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, [localFiles]);

  const remainingSlots = Math.max(
    0,
    MAX_FILES - existingImages.length - (propertyId ? 0 : localFiles.length),
  );

  const validateAndAddFiles = async (incoming: FileList | File[]) => {
    const candidates = Array.from(incoming);
    if (candidates.length === 0) return;

    const valid: File[] = [];
    for (const file of candidates) {
      if (!ACCEPTED_TYPES.has(file.type)) {
        toast.error(
          `${file.name}: Unsupported format. Use JPG, PNG, WebP, or AVIF.`,
        );
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        toast.error(`${file.name}: Exceeds 5MB file size limit.`);
        continue;
      }
      valid.push(file);
    }

    if (valid.length === 0) return;

    const maxToTake = propertyId
      ? Math.max(0, MAX_FILES - existingImages.length)
      : Math.max(0, MAX_FILES - localFiles.length);

    if (maxToTake === 0) {
      toast.warning(`Maximum of ${MAX_FILES} property images reached.`);
      return;
    }

    const accepted = valid.slice(0, maxToTake);
    if (accepted.length < valid.length) {
      toast.info(
        `Only ${accepted.length} image(s) added (max ${MAX_FILES} total).`,
      );
    }

    if (propertyId) {
      setIsUploading(true);
      try {
        const res = await uploadPropertyImages(propertyId, accepted);
        if (!res.success) {
          toast.error(res.message || "Failed to upload images.");
          return;
        }
        const uploaded = res.data ?? [];
        const merged = [...existingImages, ...uploaded];
        onExistingImagesChange?.(merged);
        toast.success(
          `${uploaded.length || accepted.length} image(s) uploaded to Cloudinary.`,
        );
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to upload images.",
        );
      } finally {
        setIsUploading(false);
      }
      return;
    }

    const updated = [...localFiles, ...accepted];
    setLocalFiles(updated);
    onPendingFilesChange?.(updated);
  };

  const removePendingFile = (index: number) => {
    const updated = localFiles.filter((_, idx) => idx !== index);
    setLocalFiles(updated);
    onPendingFilesChange?.(updated);
  };

  const handleDeleteExisting = async (imageId: string) => {
    if (!propertyId) return;
    setDeletingId(imageId);
    try {
      const res = await deletePropertyImage(propertyId, imageId);
      if (!res.success) {
        toast.error(res.message || "Unable to remove image.");
        return;
      }
      onExistingImagesChange?.(
        existingImages.filter((img) => img.id !== imageId),
      );
      toast.success("Image removed.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to remove image.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">
            Property Photos
          </p>
          <p className="text-xs text-muted-foreground">
            Upload up to {MAX_FILES} photos (JPG, PNG, WebP, or AVIF, max 5MB
            each).
          </p>
        </div>
        <span className="text-xs font-medium text-muted-foreground">
          {propertyId ? existingImages.length : localFiles.length} / {MAX_FILES}
        </span>
      </div>

      {/* Dropzone */}
      <section
        aria-label="Property image upload dropzone"
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled && !isUploading) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          if (disabled || isUploading) return;
          void validateAndAddFiles(event.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
          isDragging
            ? "border-indigo-500 bg-indigo-500/10"
            : "border-border/80 bg-muted/20 hover:border-indigo-500/50"
        }`}
      >
        <input
          ref={inputRef}
          id="property-image-upload-input"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          disabled={disabled || isUploading || remainingSlots === 0}
          onChange={(event) => {
            if (event.target.files) {
              void validateAndAddFiles(event.target.files);
              event.target.value = "";
            }
          }}
          className="sr-only"
          aria-label="Choose property images"
        />

        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
          {isUploading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <UploadCloud className="h-6 w-6" />
          )}
        </div>

        <p className="text-sm font-medium text-foreground">
          {isUploading
            ? "Uploading images to Cloudinary..."
            : remainingSlots === 0
              ? `Maximum ${MAX_FILES} images uploaded`
              : "Drag and drop property photos here"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Clear exterior, living space, and room photos attract up to 3x more
          viewings.
        </p>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || isUploading || remainingSlots === 0}
          onClick={() => inputRef.current?.click()}
          className="mt-4 gap-1.5 rounded-xl"
        >
          <ImagePlus className="h-4 w-4" />
          Select Photos
        </Button>
      </section>

      {/* Uploaded Cloudinary Images */}
      {existingImages.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {existingImages.map((image, idx) => (
            <div
              key={image.id}
              className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-muted"
            >
              <img
                src={image.url}
                alt={`Uploaded property gallery ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              {(image.isPrimary || idx === 0) && (
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white">
                  <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                  Cover
                </span>
              )}
              <button
                type="button"
                disabled={deletingId === image.id || disabled}
                onClick={() => void handleDeleteExisting(image.id)}
                aria-label={`Delete property photo ${idx + 1}`}
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-white opacity-90 transition hover:bg-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
              >
                {deletingId === image.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Local Pending Previews (Create Wizard) */}
      {!propertyId && previews.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {previews.map((item, idx) => (
            <div
              key={item.id}
              className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-muted"
            >
              <img
                src={item.previewUrl}
                alt={`Selected upload preview ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              {idx === 0 && (
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-indigo-600/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                  Cover
                </span>
              )}
              <button
                type="button"
                disabled={disabled}
                onClick={() => removePendingFile(idx)}
                aria-label={`Remove selected photo ${idx + 1}`}
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-white transition hover:bg-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
