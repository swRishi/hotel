// Makes the optimised website images from the two original photographs.
// Run only when a file in /photos changes:  npm run images
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const OUT = "src/assets/img";
const PHOTOS = [
  // Cropped to the balcony and sign: the cottage in front has since been removed
  { name: "guesthouse", file: "photos/guesthouse-original.jpg", crop: { left: 540, top: 4, width: 1200, height: 748 }, widths: [480, 800, 1200] },
  { name: "village", file: "photos/mansarovar-village.jpg", widths: [480, 800, 1200, 1600, 2126] },
];

await mkdir(OUT, { recursive: true });
for (const { name, file, crop, widths } of PHOTOS) {
  const source = crop ? await sharp(file).extract(crop).png().toBuffer() : file;
  for (const width of widths) {
    const img = sharp(source).resize({ width });
    await img.clone().avif({ quality: 55, effort: 6 }).toFile(`${OUT}/${name}-${width}.avif`);
    await img.clone().webp({ quality: 76 }).toFile(`${OUT}/${name}-${width}.webp`);
  }
  await sharp(source).resize({ width: 1200 }).jpeg({ quality: 80, mozjpeg: true }).toFile(`${OUT}/${name}-1200.jpg`);
}
await sharp(`${OUT}/guesthouse-1200.jpg`).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82, mozjpeg: true }).toFile(`${OUT}/share-guesthouse.jpg`);
console.log("Images ready in", OUT);
