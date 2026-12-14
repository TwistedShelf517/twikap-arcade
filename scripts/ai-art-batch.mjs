// Génère en série les images listées dans art/prompts.json avec Gemini (secret GEMINI_API_KEY).
// Ne refait pas une image déjà présente dans art/raw/. Lancé par .github/workflows/ai-art-batch.yml.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const key = process.env.GEMINI_API_KEY;
if (!key) { console.error('❌ Secret GEMINI_API_KEY absent'); process.exit(1); }
const MODELS = ['gemini-3.1-flash-image-preview', 'gemini-3-pro-image-preview', 'gemini-2.5-flash-image'];
const list = JSON.parse(readFileSync('art/prompts.json', 'utf8'));
mkdirSync('art/raw', { recursive: true });
const style = ' Style: polished mobile casual game art, bright saturated colors, soft lighting, clean shapes, thick dark-brown outlines, no text, no letters, no watermark, no logo.';

async function gen(prompt, ar) {
  let last = '';
  for (const m of MODELS) {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt + style }] }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: ar || '1:1' } } }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { last = m + ' ' + r.status + ' ' + JSON.stringify(j.error || j).slice(0, 200); console.log('… ' + last); continue; }
    const part = (j.candidates?.[0]?.content?.parts || []).find(p => p.inlineData?.data);
    if (part) return { buf: Buffer.from(part.inlineData.data, 'base64'), model: m };
    last = m + ' : pas d’image'; console.log('… ' + last);
  }
  throw new Error(last);
}
let ok = 0, ko = 0;
for (const it of list) {
  const out = 'art/raw/' + it.name + '.png';
  if (existsSync(out)) continue;
  try { const { buf, model } = await gen(it.prompt, it.ar); writeFileSync(out, buf); ok++; console.log('✅ ' + it.name + ' (' + model + ', ' + Math.round(buf.length / 1024) + ' Ko)'); }
  catch (e) { ko++; console.log('❌ ' + it.name + ' : ' + e.message); }
}
console.log(ok + ' image(s) créée(s), ' + ko + ' échec(s)');
if (!ok && ko) process.exit(1);
