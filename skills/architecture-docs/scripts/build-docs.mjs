#!/usr/bin/env node
// Render generated diagram sources and assemble a single document (HTML, then PDF).
//
// Renderers are optional and used only when found:
//   mmdc  (@mermaid-js/mermaid-cli)  .mmd -> .svg
//   d2                               .d2  -> .svg
//   typst                            architecture.typ -> architecture.pdf
//   Chrome / Chromium / Edge         architecture.html -> architecture.pdf (headless print)
// Without renderers the document embeds the diagram sources as text.
// Nothing here downloads tools: install them yourself if you want rendered output.
//
// Usage: node build-docs.mjs [--project <dir>] [--generate] [--require-pdf]

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const HERE = dirname(fileURLToPath(import.meta.url));

export function which(cmd, project) {
  const local = join(project, 'node_modules', '.bin', cmd);
  if (existsSync(local)) return local;
  try {
    const out = execFileSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return out.split(/\r?\n/)[0].trim() || null;
  } catch {
    return null;
  }
}

// mermaid-cli drives a browser through Puppeteer. When Puppeteer has no browser of its own
// (its download is often blocked), point it at the one we found. --no-sandbox only on Linux,
// where CI runners and containers commonly lack the user namespaces Chrome's sandbox needs.
let puppeteerConfig;
function mmdcBrowserArgs() {
  if (puppeteerConfig === undefined) {
    const browser = findBrowser();
    puppeteerConfig = null;
    if (browser) {
      const cfg = { executablePath: browser, ...(process.platform === 'linux' ? { args: ['--no-sandbox'] } : {}) };
      puppeteerConfig = join(mkdtempSync(join(tmpdir(), 'kit-mmdc-')), 'puppeteer.json');
      writeFileSync(puppeteerConfig, JSON.stringify(cfg));
    }
  }
  return puppeteerConfig ? ['-p', puppeteerConfig] : [];
}

export function findBrowser() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  for (const c of candidates) if (existsSync(c)) return c;
  for (const c of ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge']) {
    const p = which(c, '.');
    if (p) return p;
  }
  return null;
}

/** Width / height of an SVG from its viewBox (or width/height attributes); 0 when unknown. */
export function aspectRatio(svg) {
  const vb = svg.match(/viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  if (vb && +vb[2] > 0) return +vb[1] / +vb[2];
  const w = svg.match(/<svg[^>]*\swidth="([\d.]+)/);
  const h = svg.match(/<svg[^>]*\sheight="([\d.]+)/);
  return w && h && +h[1] > 0 ? +w[1] / +h[1] : 0;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const TITLES = {
  'architecture.d2': 'Architettura di sistema',
  'dependencies.mmd': 'Grafo delle dipendenze',
  'er.mmd': 'Diagramma ER',
};

export function build(project, { requirePdf = false } = {}) {
  const out = join(project, 'docs', 'generated');
  if (!existsSync(out)) throw new Error(`${out} non esiste: esegui prima generate.mjs`);
  const log = [];
  const sources = readdirSync(out).filter((f) => /\.(mmd|d2)$/.test(f)).sort();

  const mmdc = which('mmdc', project);
  const d2 = which('d2', project);
  for (const f of sources) {
    const svg = join(out, f.replace(/\.(mmd|d2)$/, '.svg'));
    try {
      if (f.endsWith('.mmd') && mmdc) execFileSync(mmdc, ['-i', join(out, f), '-o', svg, '-q', ...mmdcBrowserArgs()], { stdio: 'ignore' });
      else if (f.endsWith('.d2') && d2) execFileSync(d2, [join(out, f), svg], { stdio: 'ignore' });
      else continue;
      log.push(`renderizzato ${f}`);
    } catch (err) {
      log.push(`render fallito per ${f}: ${err.message.split('\n')[0]}`);
    }
  }
  if (!mmdc) log.push('mmdc non trovato: i diagrammi Mermaid restano come sorgente nel documento');
  if (!d2) log.push('d2 non trovato: il diagramma D2 resta come sorgente nel documento');

  // HTML document
  const parts = [];
  const typ = ['#set page(paper: "a4", margin: 2cm)', '#set text(lang: "it")', '= Documentazione di architettura', ''];
  for (const f of sources) {
    const title = TITLES[f] || f;
    const svgName = f.replace(/\.(mmd|d2)$/, '.svg');
    const hasSvg = existsSync(join(out, svgName));
    const body = hasSvg ? readFileSync(join(out, svgName), 'utf8') : `<pre>${esc(readFileSync(join(out, f), 'utf8'))}</pre>`;
    // Diagrams much wider than tall (typical for dependency graphs) get a landscape page.
    const wide = hasSvg && aspectRatio(body) > 1.6;
    parts.push(`<section${wide ? ' class="wide"' : ''}><h2>${esc(title)}</h2><p class="src">Sorgente: <code>${f}</code></p>${body}</section>`);
    typ.push(`== ${title}`, hasSvg ? `#image("${svgName}", width: 100%)` : `#raw(read("${f}"), block: true)`, '');
  }
  const html = `<!doctype html>
<html lang="it"><head><meta charset="utf-8"><title>Documentazione di architettura</title>
<style>
body{font:14px/1.5 system-ui,sans-serif;margin:2rem auto;max-width:60rem;color:#111}
h1{font-size:1.6rem}h2{font-size:1.2rem;margin-top:2rem}section+section{break-before:page}
@page wide{size:A4 landscape;margin:1cm}section.wide{page:wide;max-width:none}
pre{background:#f5f5f5;padding:1rem;white-space:pre-wrap;font-size:11px}
svg{max-width:100%;height:auto;max-height:22cm;display:block;margin:0 auto}section.wide svg{max-height:15cm}section{break-inside:avoid}.src{color:#555;font-size:12px}
</style></head><body>
<h1>Documentazione di architettura</h1>
<p>Generata da <code>architecture-docs</code>. Non modificare a mano.</p>
${parts.join('\n')}
</body></html>
`;
  writeFileSync(join(out, 'architecture.html'), html);
  writeFileSync(join(out, 'architecture.typ'), typ.join('\n') + '\n');

  // PDF
  let pdf = null;
  const typst = which('typst', project);
  const browser = findBrowser();
  try {
    if (typst) {
      execFileSync(typst, ['compile', join(out, 'architecture.typ'), join(out, 'architecture.pdf')], { stdio: 'ignore' });
      pdf = 'typst';
    } else if (browser) {
      const args = ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${join(out, 'architecture.pdf')}`, pathToFileURL(join(out, 'architecture.html')).href];
      try {
        execFileSync(browser, args, { stdio: 'ignore', timeout: 120000 });
      } catch {
        // Some Linux hosts (containers, CI with restricted user namespaces) need --no-sandbox.
        // The page is a local file generated above, so the sandbox adds little here.
        execFileSync(browser, ['--no-sandbox', ...args], { stdio: 'ignore', timeout: 120000 });
      }
      pdf = 'browser';
    }
  } catch (err) {
    log.push(`creazione PDF fallita: ${err.message.split('\n')[0]}`);
    pdf = null;
  }
  if (pdf) {
    const file = join(out, 'architecture.pdf');
    const ok = existsSync(file) && readFileSync(file).subarray(0, 5).toString() === '%PDF-';
    if (!ok) {
      log.push(`il motore ${pdf} non ha prodotto un PDF valido`);
      pdf = null;
    }
  }
  if (pdf) log.push(`PDF creato con ${pdf}: docs/generated/architecture.pdf`);
  else {
    log.push('PDF non creato: installa Typst oppure Chrome/Chromium (o imposta CHROME_PATH). HTML disponibile in docs/generated/architecture.html');
    if (requirePdf) throw new Error('PDF richiesto (--require-pdf) ma nessun motore disponibile');
  }
  return log;
}

function cli() {
  const { values } = parseArgs({
    options: {
      project: { type: 'string', default: '.' },
      generate: { type: 'boolean', default: false },
      'require-pdf': { type: 'boolean', default: false },
    },
  });
  const project = resolve(values.project);
  const run = async () => {
    if (values.generate) {
      const { generate } = await import(pathToFileURL(join(HERE, 'generate.mjs')).href);
      generate(project, join(project, 'docs', 'generated'));
    }
    for (const line of build(project, { requirePdf: values['require-pdf'] })) console.log(`build-docs: ${line}`);
  };
  run().catch((err) => {
    console.error(`build-docs: errore: ${err.message}`);
    process.exit(1);
  });
}

if (isMain()) cli();

// True when this file is the entry script. Compares real paths so symlinked
// locations (e.g. /var -> /private/var on macOS, linked skill folders) still match.
function isMain() {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}
