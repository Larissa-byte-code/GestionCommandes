interface Props {
  src: string | null;
  alt: string;
}

export function ProduitThumb({ src, alt }: Props) {
  if (!src)
    return (
      <div className="thumb thumb--empty" aria-label="Aucun visuel">
        —
      </div>
    );
  return <img className="thumb" src={src} alt={alt} loading="lazy" />;
}
