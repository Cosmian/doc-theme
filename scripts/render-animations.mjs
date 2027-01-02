#!/usr/bin/env bun
// Dev-only: validate the scenario data, or render each scenario of js/eviden-anim-scenarios.js to MP4.
//   bun scripts/render-animations.mjs --check
//   bun scripts/render-animations.mjs --product kms [--scenario hyok] --out <dir> [--fps 30] [--crf 28] [--scale 1]
// Needs puppeteer-core (bun add puppeteer-core@24, or NODE_PATH pointing to it), Google Chrome and ffmpeg.
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const args = process.argv.slice(2);
const arg = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const root = resolve(arg('root', join(dirname(fileURLToPath(import.meta.url)), '..')));
const fps = Number(arg('fps', 30)), crf = String(arg('crf', 28)), scale = Number(arg('scale', 1));
const ffmpeg = process.env.FFMPEG || 'ffmpeg';

function chromePath() {
    const p = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    if (existsSync(p)) return p;
    for (const name of ['google-chrome', 'chromium']) {
        const r = spawnSync('which', [name], { encoding: 'utf8' });
        if (r.status === 0 && r.stdout.trim()) return r.stdout.trim();
    }
    console.error('Chrome not found: set CHROME_PATH');
    process.exit(2);
}

const server = Bun.serve({
    port: 0,
    fetch(req) {
        const path = decodeURIComponent(new URL(req.url).pathname);
        const file = resolve(join(root, path));
        if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) return new Response('not found', { status: 404 });
        return new Response(Bun.file(file));
    }
});
const base = `http://localhost:${server.port}/animations/render.html`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--font-render-hinting=none'] });

try {
    const page = await browser.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: scale });

    if (args.includes('--check')) {
        await page.goto(base, { waitUntil: 'load' });
        const res = await page.evaluate(() => ({
            errs: EvidenAnim.validate(window.EVIDEN_ANIM),
            n: Object.values(window.EVIDEN_ANIM).reduce((s, p) => s + p.scenarios.length, 0)
        }));
        const all = res.errs.concat(errors);
        if (all.length) { all.forEach((e) => console.error(e)); process.exitCode = 1; }
        else console.log(`OK ${res.n} scenarios`);
    } else {
        const product = arg('product'), only = arg('scenario'), out = resolve(arg('out', '.'));
        if (!product) throw new Error('--product or --check is required');
        mkdirSync(out, { recursive: true });
        await page.goto(base, { waitUntil: 'load' });
        const ids = await page.evaluate((p) => (window.EVIDEN_ANIM[p] || { scenarios: [] }).scenarios.map((s) => s.id), product);
        if (!ids.length) throw new Error('unknown product ' + product);
        for (const id of ids.filter((x) => !only || x === only)) {
            await page.goto(`${base}?product=${product}&scenario=${id}`, { waitUntil: 'load' });
            await page.evaluate(() => EvidenAnim.ready);
            const total = await page.evaluate((p, s) => EvidenAnim.videoDuration(p, s), product, id);
            const file = join(out, `${product}-${id}.mp4`);
            const ff = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file],
                { stdio: ['pipe', 'ignore', 'pipe'] });
            let stderr = '';
            ff.stderr.on('data', (d) => { stderr += d; });
            const done = new Promise((res) => ff.on('close', res));
            const frames = Math.round(total * fps);
            for (let i = 0; i < frames; i++) {
                await page.evaluate((t) => EvidenAnim.renderVideoFrame(t), i / fps);
                const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1280, height: 720 } });
                if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
            }
            ff.stdin.end();
            const code = await done;
            if (code !== 0) throw new Error(`ffmpeg exited ${code}: ${stderr}`);
            console.log(`${file} ${total}s ${Math.round(statSync(file).size / 1024)}KB`);
        }
        if (errors.length) { errors.forEach((e) => console.error(e)); process.exitCode = 1; }
    }
} finally {
    await browser.close();
    server.stop(true);
}
// Bun can keep the process alive after browser.close() when several renderers run in parallel.
process.exit(process.exitCode ?? 0);
