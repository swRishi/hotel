// Makes the optimised website images from the two original photographs.
// Run only when a file in /photos changes:  npm run images
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const OUT = "src/assets/img";
const PHOTOS = [
  { name: "hotel", file: "photos/mansarovar-hotel.png", widths: [480, 800, 1200, 1672] },
  { name: "village", file: "photos/mansarovar-village.jpg", widths: [480, 800, 1200, 1600, 2126] },
];

await mkdir(OUT, { recursive: true });
for (const { name, file, widths } of PHOTOS) {
  for (const width of widths) {
    const img = sharp(file).resize({ width });
    await img.clone().avif({ quality: 55, effort: 6 }).toFile(`${OUT}/${name}-${width}.avif`);
    await img.clone().webp({ quality: 76 }).toFile(`${OUT}/${name}-${width}.webp`);
  }
  await sharp(file).resize({ width: 1200 }).jpeg({ quality: 80, mozjpeg: true }).toFile(`${OUT}/${name}-1200.jpg`);
}
await sharp(PHOTOS[0].file).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82, mozjpeg: true }).toFile(`${OUT}/share.jpg`);
console.log("Images ready in", OUT);
