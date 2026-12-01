import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ffmpegPath = require('ffmpeg-static');

if (!ffmpegPath) {
  console.error('ffmpeg-static binary not found.');
  process.exit(1);
}

const rootDir = process.cwd();
const inputVideo = path.join(rootDir, process.argv[2] || '1201.mp4');
const outputDir = path.join(rootDir, 'public', 'frames');
const manifestPath = path.join(rootDir, 'src', 'data', 'framesManifest.json');

if (!fs.existsSync(inputVideo)) {
  console.error(`Input video not found: ${inputVideo}`);
  process.exit(1);
}

fs.mkdirSync(outputDir, { recursive: true });
fs.mkdirSync(path.dirname(manifestPath), { recursive: true });

// Clean previous extracted frames
for (const file of fs.readdirSync(outputDir)) {
  if (file.endsWith('.webp')) {
    fs.unlinkSync(path.join(outputDir, file));
  }
}

// Probe source dimensions and duration using ffmpeg stderr output
const probe = spawnSync(ffmpegPath, ['-i', inputVideo], { encoding: 'utf8' });
const probeLog = probe.stderr || '';
const streamMatch = probeLog.match(/Video:.*?(\d{2,5})x(\d{2,5}).*?(\d+(?:\.\d+)?)\s*fps/);
const durationMatch = probeLog.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);

const sourceWidth = streamMatch ? Number(streamMatch[1]) : 1920;
const sourceHeight = streamMatch ? Number(streamMatch[2]) : 1080;
const sourceFps = streamMatch ? Number(streamMatch[3]) : 30;
const durationSeconds = durationMatch
  ? Number(durationMatch[1]) * 3600 + Number(durationMatch[2]) * 60 + Number(durationMatch[3])
  : 15;

// Cap at 24 fps & 1600px max width for crisp visuals with fast progressive loading
const targetFps = Math.min(24, Math.round(sourceFps));
const maxWidth = Math.min(1600, sourceWidth);

console.log(
  `Extracting ${path.basename(inputVideo)} (${sourceWidth}x${sourceHeight} @ ${sourceFps}fps, ${durationSeconds.toFixed(2)}s) -> ${targetFps}fps, maxWidth=${maxWidth}px WebP...`
);

const ffmpegArgs = [
  '-y',
  '-i',
  inputVideo,
  '-vf',
  `fps=${targetFps},scale='min(${maxWidth},iw)':-2:flags=lanczos`,
  '-c:v',
  'libwebp',
  '-q:v',
  '80',
  '-compression_level',
  '4',
  '-an',
  path.join(outputDir, 'frame-%04d.webp'),
];

const result = spawnSync(ffmpegPath, ffmpegArgs, { stdio: 'inherit' });

if (result.status !== 0) {
  console.error('ffmpeg extraction failed.');
  process.exit(result.status ?? 1);
}

const frames = fs
  .readdirSync(outputDir)
  .filter((f) => /^frame-\d+\.webp$/.test(f))
  .sort();

let totalBytes = 0;
for (const f of frames) {
  totalBytes += fs.statSync(path.join(outputDir, f)).size;
}

const manifest = {
  sourceFile: path.basename(inputVideo),
  frameCount: frames.length,
  fps: targetFps,
  durationSeconds: Number(durationSeconds.toFixed(2)),
  width: maxWidth,
  height: Math.round((maxWidth / sourceWidth) * sourceHeight),
  totalSizeMB: Number((totalBytes / (1024 * 1024)).toFixed(2)),
  pattern: '/frames/frame-%04d.webp',
};

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`Done! Extracted ${frames.length} frames (${manifest.totalSizeMB} MB).`);
