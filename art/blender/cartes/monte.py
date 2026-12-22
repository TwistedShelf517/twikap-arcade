# monte.py <sortie> <series,…> : assemble base + outils + animaux + modules en un seul fichier, et ecrit la liste des travaux (vues par carte)
import re, json, sys
D = '/home/claude/work/cartes/'
MOD = ['base', 'animaux', 'outils', 's02_05', 'badges', 's06_09', 's10_13', 's14_17', 's18_20']
import os
src = '\n'.join(open(D+m+'.py', encoding='utf-8').read() for m in MOD if os.path.exists(D+m+'.py')); compile(src, 'cartes', 'exec'); open(D+'cartes_tout.py', 'w', encoding='utf-8').write(src)
VUE = json.load(open(D+'vues.json')); noms = re.findall(r'(?m)^def k_(\w+)\(', src); assert len(set(noms)) == len(noms), [n for n in noms if noms.count(n) > 1]
q = sys.argv[2].split(','); J = []
for n in noms:
    if not any(n == a or (len(a) < 4 and n.startswith(a)) for a in q): continue
    b = n[0] == 's'; y, e, m = (VUE.get(n) or ([0, 0, 1.055] if b else [-14, 12, 1.03])); J.append(dict(mod='cartes_tout.py', fn='carte', key=n, args=[n], res=512 if b else 320, yaw=y, ev=e, marge=m, q=95))
json.dump(J, open(D+sys.argv[1], 'w')); print(len(J), 'travaux', len(noms), 'modeles en tout')
