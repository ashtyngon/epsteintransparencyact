// Makes the 400px square photos for the wall on the home page.
// Usage: node scripts/make-thumbs.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const dir = 'public/images/people';
const out = path.join(dir, 'thumbs');
fs.mkdirSync(out, { recursive: true });
for (const file of fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))) {
  const target = path.join(out, file.replace(/\.\w+$/, '.webp'));
  await sharp(path.join(dir, file))
    .rotate()
    .resize(400, 400, { fit: 'cover', position: sharp.strategy.attention })
    .webp({ quality: 78 })
    .toFile(target)
    .catch((e) => console.error(file, e.message));
}
