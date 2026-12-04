export const AVATAR_ACCEPT = "image/jpeg,image/png,image/webp";

const ACCEPTED_TYPES = AVATAR_ACCEPT.split(",");
const MAX_INPUT_BYTES = 5 * 1024 * 1024;
const AVATAR_SIZE = 256;
const QUALITY = 0.85;

function canvasToBlob(canvas, type) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY));
}

export async function prepareAvatar(file) {
  if (!ACCEPTED_TYPES.includes(file.type))
    throw new Error("Escolhe uma imagem JPG, PNG ou WebP.");
  if (file.size > MAX_INPUT_BYTES)
    throw new Error("A imagem tem mais de 5 MB. Escolhe uma mais pequena.");

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Não foi possível ler esta imagem. Experimenta outra.");
  }

  const side = Math.min(bitmap.width, bitmap.height);
  const sx = (bitmap.width - side) / 2;
  const sy = (bitmap.height - side) / 2;

  const canvas = document.createElement("canvas");
  canvas.width = AVATAR_SIZE;
  canvas.height = AVATAR_SIZE;
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE);
  context.drawImage(bitmap, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
  bitmap.close();

  const webp = await canvasToBlob(canvas, "image/webp");
  if (webp?.type === "image/webp") return webp;

  return canvasToBlob(canvas, "image/jpeg");
}
