// Préparation de l'image de fond avant l'envoi : décodée par le navigateur (PNG, JPEG, GIF,
// WebP, SVG…), réduite si elle est très grande ou trop lourde, convertie dans un format
// accepté par l'intégration image_upload de Home Assistant.

/** Plus grand côté gardé (px) : assez fin pour un plan, léger à charger sur une tablette. */
export const MAX_SIDE = 3000;
/** Poids maximal envoyé : image_upload refuse au-delà de 10 Mo (marge pour l'enveloppe). */
export const MAX_BYTES = 9.5 * 1024 * 1024;
/** Formats acceptés tels quels par image_upload. */
const ACCEPTED = ["image/png", "image/jpeg", "image/gif"];
/** Image sans taille propre (SVG sans largeur ni hauteur) : taille de dessin. */
const DEFAULT_SIDE = 2000;

/** Taille après réduction : le plus grand côté ramené à `max`, proportions gardées. */
export const targetSize = (width: number, height: number, max = MAX_SIDE): [number, number] => {
  const k = Math.min(1, max / Math.max(width, height));
  return [Math.max(1, Math.round(width * k)), Math.max(1, Math.round(height * k))];
};

export interface PreparedImage {
  blob: Blob;
  width: number;
  height: number;
  name: string;
}

export class UnreadableImage extends Error {}
export class ImageTooLarge extends Error {}

type Encode = (width: number, height: number, type: "image/png" | "image/jpeg") => Promise<Blob | null>;

/**
 * Encode l'image sous le poids maximal : PNG d'abord pour un plan (traits nets, transparence),
 * JPEG s'il est trop lourd (ou pour une photo), puis de plus en plus petit.
 */
export const encodeWithin = async (encode: Encode, width: number, height: number, png: boolean, maxBytes = MAX_BYTES): Promise<PreparedImage> => {
  let [w, h] = [width, height];
  for (let attempt = 0; attempt < 6; attempt++) {
    for (const type of png && attempt === 0 ? (["image/png", "image/jpeg"] as const) : (["image/jpeg"] as const)) {
      const blob = await encode(w, h, type);
      if (!blob) throw new UnreadableImage();
      if (blob.size <= maxBytes) return { blob, width: w, height: h, name: type === "image/png" ? "plan.png" : "plan.jpg" };
    }
    [w, h] = [Math.max(1, Math.round(w * 0.75)), Math.max(1, Math.round(h * 0.75))];
  }
  throw new ImageTooLarge();
};

export const prepareImage = async (file: File): Promise<PreparedImage> => {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
    } catch {
      throw new UnreadableImage(file.name);
    }
    const width = img.naturalWidth || DEFAULT_SIDE;
    const height = img.naturalHeight || DEFAULT_SIDE;
    const [w, h] = targetSize(width, height);
    if (w === width && h === height && ACCEPTED.includes(file.type) && file.size <= MAX_BYTES) return { blob: file, width, height, name: file.name };
    const encode: Encode = (cw, ch, type) => {
      const canvas = document.createElement("canvas");
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext("2d");
      // JPEG sans transparence : fond blanc (sinon les parties transparentes d'un plan deviennent noires).
      if (ctx && type === "image/jpeg") {
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, cw, ch);
      }
      ctx?.drawImage(img, 0, 0, cw, ch);
      return new Promise((resolve) => canvas.toBlob(resolve, type, 0.85));
    };
    // Photo : JPEG directement ; plan, dessin, SVG : PNG si son poids le permet.
    return await encodeWithin(encode, w, h, file.type !== "image/jpeg");
  } finally {
    URL.revokeObjectURL(url);
  }
};
