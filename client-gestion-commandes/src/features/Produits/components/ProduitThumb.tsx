interface Props {
  src: string | null;
  alt: string;
}

export function ProduitThumb({ src, alt }: Props) {
  if (!src)
    return (
      <div
        className="flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-400"
        aria-label="Aucun visuel"
      >
        —
      </div>
    );
  return (
    <img
      className="h-12 w-12 rounded-lg border border-slate-200 bg-white object-contain p-1"
      src={src}
      alt={alt}
      loading="lazy"
    />
  );
}
