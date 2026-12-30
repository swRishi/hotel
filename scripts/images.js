// Makes the optimised website images from the files in /photos.
// Run only when a photo changes:  npm run images
// Give a new photo a new name, because browsers keep the old one for 30 days.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const OUT = "src/assets/img";
const WIDTHS = [640, 1000, 1600, 2400];
const PHOTOS = [
  // The guest house as it looks today: an edited photo, with the current sign
  { name: "hotel-current", file: "photos/hotel-current.jpg" },
  { name: "village-hd", file: "photos/village-hd.jpg" },
];

await mkdir(OUT, { recursive: true });
for (const { name, file } of PHOTOS) {
  for (const width of WIDTHS) {
    const img = sharp(file).resize({ width });
    await img.clone().avif({ quality: 55, effort: 6 }).toFile(`${OUT}/${name}-${width}.avif`);
    await img.clone().webp({ quality: 76 }).toFile(`${OUT}/${name}-${width}.webp`);
  }
  await sharp(file).resize({ width: 1600 }).jpeg({ quality: 78, mozjpeg: true }).toFile(`${OUT}/${name}-1600.jpg`);
}
await sharp(PHOTOS[0].file).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82, mozjpeg: true }).toFile(`${OUT}/share-hotel.jpg`);
console.log("Images ready in", OUT);
