import { useQuery } from "@tanstack/react-query";
import { ImageIcon, Loader2, Upload, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { mediaUrl } from "@/lib/media";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { useRouter } from "@tanstack/react-router";

export function MediaImage({
  bucket,
  path,
  alt,
  className = "",
  priority = false,
}: {
  bucket: string;
  path: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  const { data, error } = useQuery({
    queryKey: ["media", bucket, path],
    queryFn: () => mediaUrl(bucket, path),
    enabled: !!path,
    staleTime: 40 * 60 * 1000,
  });
  return (
    <div className={`overflow-hidden bg-muted ${className}`}>
      {data ? (
        <img
          src={data}
          alt={alt}
          width={800}
          height={600}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className="size-full object-cover"
        />
      ) : (
        <div className="flex size-full min-h-20 items-center justify-center text-muted-foreground">
          <ImageIcon className="size-7" />
          <span className="sr-only">{error ? "Photo unavailable" : "No photo"}</span>
        </div>
      )}
    </div>
  );
}
export function StatusBadge({ status }: { status: string | null }) {
  return (
    <Badge
      variant="secondary"
      className={
        status === "analyzing"
          ? "bg-primary/10 text-primary"
          : status === "ready"
            ? "bg-success/10 text-success"
            : ""
      }
    >
      <span className="mr-1.5 size-1.5 rounded-full bg-current" />
      {status === "analyzing" ? "Analyzing" : status === "ready" ? "Ready" : status || "Draft"}
    </Badge>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
            {eyebrow}
          </p>
        )}
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}
export function Dropzone({
  title,
  description,
  accept,
  multiple = false,
  onFiles,
  disabled = false,
}: {
  title: string;
  description: string;
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  disabled?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div
      className={`rounded-xl border-2 border-dashed transition-colors ${over ? "border-primary bg-primary/5" : "border-border bg-muted/20"}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!disabled) onFiles(Array.from(e.dataTransfer.files));
      }}
    >
      <input
        ref={input}
        aria-label={title}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          onFiles(Array.from(e.target.files || []));
          e.target.value = "";
        }}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => input.current?.click()}
        className="flex w-full flex-col items-center px-5 py-8 text-center disabled:opacity-50"
      >
        <span className="mb-3 rounded-xl border bg-card p-3 text-primary">
          <Upload className="size-5" />
        </span>
        <span className="text-sm font-semibold">{title}</span>
        <span className="mt-1 text-xs text-muted-foreground">{description}</span>
        <span className="mt-3 text-xs font-semibold text-primary">Browse files</span>
      </button>
    </div>
  );
}
export function FileTile({
  name,
  url,
  onRemove,
}: {
  name: string;
  url: string;
  onRemove: () => void;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative overflow-hidden rounded-lg border bg-card">
      {!url ? (
        <div className="aspect-[4/3] w-full bg-muted" />
      ) : failed ? (
        <div
          role="alert"
          className="flex aspect-[4/3] items-center justify-center bg-muted p-3 text-center text-xs text-destructive"
        >
          Preview couldn't load. Remove this photo and try a JPG or PNG.
        </div>
      ) : (
        <img
          src={url}
          alt={name}
          className="aspect-[4/3] w-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
      <button
        type="button"
        aria-label={`Remove ${name}`}
        onClick={onRemove}
        className="absolute right-2 top-2 rounded-full bg-card p-1 text-foreground shadow-sm"
      >
        <X className="size-4" />
      </button>
      <p className="truncate px-2 py-2 text-xs">{name}</p>
    </div>
  );
}
export function LoadingPage() {
  return (
    <div className="flex min-h-64 items-center justify-center gap-2 text-muted-foreground">
      <Loader2 className="size-5 animate-spin" />
      Loading your workspace…
    </div>
  );
}
export function PageError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="rounded-xl border bg-card p-8">
      <h2 className="font-semibold">This page couldn't be loaded</h2>
      <p className="my-3 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : "Please try again."}
      </p>
      <Button
        onClick={() => {
          router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}
export function MissingPage() {
  return (
    <div className="p-8">
      <h2 className="text-xl font-semibold">Campaign not found</h2>
      <p className="mt-2 text-muted-foreground">
        It may have been removed, or belongs to another account.
      </p>
    </div>
  );
}
