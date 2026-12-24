// CARNAGE — l'atelier du garage (c3d/c-garage.glb) : murs, outils, néon, lampes qui se balancent, ventilateur, étincelles de soudure
import * as THREE from 'three';
import { NOEL } from '../noel.js';
import { chargeNoel, objetN } from '../noel3d.js';
import { glb, lis, forme, vc } from '../glb3d.js';

const K = 10;
export async function monteAtelier(scene, socle) {
  let sc; try { sc = await glb('c-garage'); } catch (e) { return null; } // fichier absent : ancien garage
  const mat = vc('MeshStandardMaterial', { roughness: .72 }), lum = vc('MeshBasicMaterial', { fog: false }), met = vc('MeshStandardMaterial', { metalness: .8, roughness: .35 });
  const P = n => { const s = lis(sc.getObjectByName(n), {}), g = new THREE.Group(); for (const k in s) { const m = new THREE.Mesh(forme(s[k]), k === 'lum' ? lum : k === 'metal' ? met : mat); m.receiveShadow = k === 'mat'; g.add(m); } g.scale.setScalar(K); scene.add(g); return g; };
  scene.background.set('#120d12'); scene.fog = new THREE.Fog('#1a1218', 20, 46); if (socle) socle.visible = false;
  P('atelier'); const neon = P('neon'), nm = neon.children.find(m => m.material === lum); nm.material = lum.clone(); nm.material.userData.keep = true;
  scene.add(new THREE.HemisphereLight('#c9b8ff', '#5a3a28', .9));
  if (NOEL) chargeNoel().then(ok => { if (ok) for (const [n, x, z, a, s] of [['n_sapin', 3.7, -5.4, .3, .74], ['n_tas', 2.2, -4.7, .4, .8], ['n_cad1', 5.0, -4.1, .5, .75]]) { const o = objetN(n, s); o.position.set(x, 0, z); o.rotation.y = a; scene.add(o); } });
  const pl = (c, i, x, y, z, d = 16) => { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(x, y, z); scene.add(l); return l; };
  const lN = pl('#ff4f9a', 40, 3.4, 5.2, -5.4), lC = pl('#38dcff', 26, 6.4, 5, -5.2), lP = pl('#ff9a55', 70, -2.2, 3.2, -5.6, 20), lS = pl('#a8d8ff', 0, 6.2, 1.8, -2.4, 12); void lP;
  // lampes suspendues : elles se balancent, avec un cône de lumière
  const cg = new THREE.ConeGeometry(2.6, 5, 24, 1, true).translate(0, -4.4, 0), cm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, vertexShader: 'varying float y;varying vec3 n,v;void main(){y=(-position.y-1.9)/5.;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float y;varying vec3 n,v;void main(){float f=pow(abs(dot(n,v)),1.6);gl_FragColor=vec4(1.,.86,.6,.20*f*(1.-clamp(y,0.,1.)));}' });
  const lampes = [[0, 7, .4, 0], [-7.6, 7, -2.6, 2.1], [6.4, 7, -2.8, 4]].map(([x, y, z, ph]) => { const p = new THREE.Group(), l = P('lampe'); scene.remove(l); p.add(l, new THREE.Mesh(cg, cm)); p.position.set(x, y, z); scene.add(p); return { p, ph }; });
  // ventilateur devant la lucarne, palan
  const gr = P('grille'), he = P('helice'), pa = P('palan'); gr.position.set(-7.4, 5.2, -7.9); he.position.set(-7.4, 5.2, -7.86); pa.position.set(1.9, 6.7, -5);
  // poussière dans la lumière et étincelles de soudure
  const nD = 90, dp = new Float32Array(nD * 3); for (let i = 0; i < nD; i++) { dp[i * 3] = -10 + Math.random() * 18; dp[i * 3 + 1] = Math.random() * 6; dp[i * 3 + 2] = -7 + Math.random() * 12; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); scene.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: '#ffd9a0', size: .035, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending })));
  const nE = 70, ep = new Float32Array(nE * 3).fill(-9), ev = Array.from({ length: nE }, () => [0, 0, 0, 0]), eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(ep, 3)); const em = new THREE.Points(eg, new THREE.PointsMaterial({ color: '#ffd27a', size: .07, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); em.frustumCulled = false; scene.add(em);
  let t = 0, soude = 1.5, tour = 0; const S = [6.6, 1.95, -2.7];
  return dt => {
    t += dt; for (const l of lampes) { l.p.rotation.z = Math.sin(t * 1.1 + l.ph) * .045; l.p.rotation.x = Math.sin(t * .83 + l.ph) * .03; }
    he.rotation.z += dt * 5; pa.rotation.z = Math.sin(t * .9) * .05;
    const f = Math.sin(t * 31) + Math.sin(t * 2.3) > -1.55 ? 1 : .35; nm.material.color.setScalar(f); lN.intensity = 40 * f; lC.intensity = 26 * f;
    for (let i = 0; i < nD; i++) { dp[i * 3] += Math.sin(t * .3 + i) * dt * .12; dp[i * 3 + 1] += dt * .07; if (dp[i * 3 + 1] > 6) dp[i * 3 + 1] = 0; } dg.attributes.position.needsUpdate = true;
    soude -= dt; const on = soude < 0; if (soude < -1.6) soude = 2.5 + Math.random() * 4; lS.intensity = on ? 18 + Math.random() * 45 : 0;
    for (let i = 0; i < nE; i++) { const v = ev[i], j = i * 3; v[3] -= dt; if (v[3] <= 0) { if (!on || (tour++ % 5)) { if (v[3] < -.05) ep[j + 1] = -9; continue; } const a = Math.random() * 6.28, s = 1 + Math.random() * 2.6; ep[j] = S[0]; ep[j + 1] = S[1]; ep[j + 2] = S[2]; v[0] = Math.cos(a) * s; v[1] = 1.5 + Math.random() * 3; v[2] = Math.sin(a) * s + .8; v[3] = .5 + Math.random() * .6; }
      v[1] -= 9 * dt; ep[j] += v[0] * dt; ep[j + 1] += v[1] * dt; ep[j + 2] += v[2] * dt; if (ep[j + 1] < .05) { ep[j + 1] = .05; v[1] *= -.4; } } eg.attributes.position.needsUpdate = true;
  };
}
