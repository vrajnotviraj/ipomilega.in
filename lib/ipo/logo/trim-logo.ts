import sharp from "sharp";

const MAX_WIDTH = 180;
const MAX_HEIGHT = 56;
const AREA = 6200;
const WHITE = "#ffffff";
// JPEG logos often have an off-white background; everything from this level up turns white.
const NEAR_WHITE = 244;

/** The logo without its blank border, at double resolution. Every logo covers about the same area, so a wide name and a round badge look equally big. */
export async function trimLogo(original: ArrayBuffer): Promise<Buffer> {
  const onWhite = await sharp(original).flatten({ background: WHITE }).linear(255 / NEAR_WHITE, 0).toBuffer();
  const { data, info } = await sharp(onWhite).trim({ background: WHITE, threshold: 24 }).toBuffer({ resolveWithObject: true });

  const shape = info.width / info.height;
  const width = Math.min(MAX_WIDTH, MAX_HEIGHT * shape, Math.sqrt(AREA * shape));
  return sharp(data).resize(Math.round(width * 2), Math.round((width / shape) * 2), { fit: "fill" }).webp({ quality: 90 }).toBuffer();
}
