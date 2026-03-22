/**
 * CLI エントリポイント
 *
 * Usage:
 *   npx tsx src/index.ts <image> [--width N] [--tolerance N] [--output file.txt]
 *
 * Options:
 *   --width      出力画像の最大幅 (px)。省略時はリサイズなし
 *   --tolerance  隣接ピクセルの色差許容値 (0=完全一致, デフォルト0)
 *   --output     出力ファイルパス (デフォルト: 入力ファイル名.txt)
 */

import { readImage } from './image-reader.js';
import { assembleCSS } from './css-assembler.js';
import { writeFileSync } from 'fs';
import { resolve, basename } from 'path';

function parseArgs(argv: string[]) {
  const args = argv.slice(2);

  if (args.length === 0) {
    console.error(
      'Usage: npx tsx src/index.ts <image> [--width N] [--tolerance N] [--output file.txt]',
    );
    process.exit(1);
  }

  const inputPath = resolve(args[0]);
  let width: number | undefined;
  let tolerance = 0;
  let output: string | undefined;

  for (let i = 1; i < args.length; i++) {
    switch (args[i]) {
      case '--width':
        width = parseInt(args[++i], 10);
        break;
      case '--tolerance':
        tolerance = parseInt(args[++i], 10);
        break;
      case '--output':
        output = args[++i];
        break;
    }
  }

  if (!output) {
    output = resolve(basename(inputPath).replace(/\.[^.]+$/, '.txt'));
  }

  return { inputPath, width, tolerance, output };
}

async function main() {
  const { inputPath, width, tolerance, output } = parseArgs(process.argv);

  console.log(`Reading: ${inputPath}`);
  const imageData = await readImage(inputPath, width);
  console.log(`Size: ${imageData.width}x${imageData.height}`);

  console.log(`Generating CSS (tolerance=${tolerance})...`);
  const css = assembleCSS(imageData, tolerance);

  const sizeKB = (css.length / 1024).toFixed(1);
  console.log(`Output: ${sizeKB} KB (${css.length.toLocaleString()} chars)`);

  writeFileSync(output, css, 'utf-8');
  console.log(`Written: ${output}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
