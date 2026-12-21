# un paquet par village : 30 longueurs (uint32) puis les 30 images, dans l'ordre emplacement > étape > (normal, cassé)
import os, struct, sys
S, D = sys.argv[1], sys.argv[2]; os.makedirs(D, exist_ok=True); tot = 0
for v in range(1, 40):
    L = [open(f'{S}/{v:02d}-{i}-{k}{x}.webp', 'rb').read() for i in range(5) for k in '123' for x in ('', 'x')]; assert len(L) == 30 and all(b[:4] == b'RIFF' and b[8:12] == b'WEBP' for b in L)
    b = struct.pack('<30I', *map(len, L))+b''.join(L); open(f'{D}/{v:02d}.bin', 'wb').write(b); tot += len(b)
print('39 paquets', round(tot/1e6, 1), 'Mo, moyenne', round(tot/39/1024), 'Ko')
