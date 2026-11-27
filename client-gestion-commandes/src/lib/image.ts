export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Lecture impossible."));
    reader.onerror = () => reject(new Error("Lecture du fichier impossible."));
    reader.readAsDataURL(file);
  });
}

export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith("image/"))
    return "Le fichier doit être une image (PNG, JPEG, WebP…).";
  if (file.size > MAX_IMAGE_BYTES)
    return `L'image est trop lourde (max ${MAX_IMAGE_BYTES / 1024 / 1024} Mo).`;
  return null;
}
