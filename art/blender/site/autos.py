exec(compile(lire('trois_voitures.py'), 'trois_voitures.py', 'exec'), globals()) if 'lire' in globals() else lib('trois_voitures.py')
def photo_nue(path, j):
    # même voiture que dans le garage, sans le sol, pour la poser dans une page
    begin('s_'+j['key'], (0, 0, 0), 0); res = tuple(j['res'])
    try:
        sc = studio(res, 'CYCLES', j.get('ech', 40)); O, I = monte(j['v'], True, j.get('braque', 22), j.get('coul')); inscriptions(O, j['v']); vise(sc, O, j.get('az', 38), j.get('el', 13), 62, 1.02, res)
        lampe('cle', (4.5, -5.2, 5.6), (0, 0, .5), 430, 2.6, (1, .95, .87)); lampe('contre', (-3.6, 4.6, 4.2), (0, 0, .7), 420, 2.4, (.72, .84, 1)); lampe('face', (-4.5, -4.5, 1.6), (0, 0, .5), 90, 4., (1, .9, .8)); lampe('haut', (0, 0, 6.5), (0, 0, 0), 105, 5.); rend(sc, path, 94)
    finally: remet()
