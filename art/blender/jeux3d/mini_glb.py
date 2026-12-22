# mini_glb.py <fichiers> : allège l'en-tête d'un GLB (matières réduites à leur nom : le jeu met les siennes)
import sys, json, struct
for f in sys.argv[1:]:
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); r = b[20+n:]
    j['materials'] = [{'name': m.get('name', '')} for m in j['materials']]; j['asset'] = {'version': '2.0'}; e = [x for x in j.get('extensionsUsed', []) if x == 'KHR_mesh_quantization']
    if e: j['extensionsUsed'] = j['extensionsRequired'] = e
    else: j.pop('extensionsUsed', None); j.pop('extensionsRequired', None)
    def court(x):
        if isinstance(x, float): return float('%.7g' % x)
        if isinstance(x, list): return [court(v) for v in x]
        if isinstance(x, dict): return {k: court(v) for k, v in x.items() if not (k == 'byteOffset' and v == 0) and k != 'extras'}
        return x
    s = json.dumps(court(j), separators=(',', ':')).encode(); s += b' '*(-len(s) % 4); o = struct.pack('<III', 0x46546C67, 2, 20+len(s)+len(r))+struct.pack('<II', len(s), 0x4E4F534A)+s+r; open(f, 'wb').write(o)
