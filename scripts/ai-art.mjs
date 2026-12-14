// Génère une image (graphismes) avec Gemini ou ChatGPT, lancé à la main depuis GitHub Actions (workflow « Graphismes IA »).
// Les clés ne sont JAMAIS dans le code : secrets GitHub GEMINI_API_KEY et OPENAI_API_KEY.
// Usage : node scripts/ai-art.mjs <gemini|openai> "<description>" <nom-fichier> [modèle]
import { mkdirSync, writeFileSync } from 'node:fs';

const [provider = 'gemini', prompt = '', name = 'image', model] = process.argv.slice(2);
const safe = String(name).toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').slice(0, 40) || 'image';
const style = ' Style : jeu mobile cartoon, couleurs vives, contours bruns épais, fond transparent ou uni, sans texte.';
if (!prompt.trim()) { console.error('❌ Il manque la description de l’image.'); process.exit(1); }

async function gemini() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('Secret GEMINI_API_KEY absent : ajoute-le dans GitHub > Settings > Secrets > Actions.');
  const m = model || 'gemini-3.1-flash-image-preview';
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt + style }] }], generationConfig: { responseModalities: ['IMAGE'] } }) });
  const j = await r.json();
  if (!r.ok) throw new Error('Gemini ' + r.status + ' : ' + JSON.stringify(j.error || j).slice(0, 300));
  const part = (j.candidates?.[0]?.content?.parts || []).find(p => p.inlineData?.data);
  if (!part) throw new Error('Gemini n’a pas renvoyé d’image.');
  return Buffer.from(part.inlineData.data, 'base64');
}
async function openai() {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error('Secret OPENAI_API_KEY absent : ajoute-le dans GitHub > Settings > Secrets > Actions.');
  const m = model || 'gpt-image-2';
  const r = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({ model: m, prompt: prompt + style, size: '1024x1024', n: 1 }) });
  const j = await r.json();
  if (!r.ok) throw new Error('OpenAI ' + r.status + ' : ' + JSON.stringify(j.error || j).slice(0, 300));
  const b64 = j.data?.[0]?.b64_json;
  if (b64) return Buffer.from(b64, 'base64');
  if (j.data?.[0]?.url) return Buffer.from(await (await fetch(j.data[0].url)).arrayBuffer());
  throw new Error('OpenAI n’a pas renvoyé d’image.');
}

try {
  const img = provider === 'openai' ? await openai() : await gemini();
  mkdirSync('ai-art', { recursive: true });
  const out = 'ai-art/' + safe + '.png'; writeFileSync(out, img);
  console.log('✅ Image créée : ' + out + ' (' + Math.round(img.length / 1024) + ' Ko)');
} catch (e) { console.error('❌ ' + e.message); process.exit(1); }
