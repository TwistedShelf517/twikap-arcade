import re,json
B=open('/tmp/base.html',encoding='utf-8').read()
def sec(a,b): i=B.index(a); return B[i:B.index(b,i)+len(b)]
inst=re.sub(r'^<section[^>]*>\s*<h2>.*?</h2>','',sec('<section class="band" id="installer">','</section>'),flags=re.S)[:-10]
faq=re.search(r'<h2>Questions</h2>(.*?)</section>',B,re.S).group(1)
don=re.search(r'<h2 style="margin:0 0 6px">Soutenir le projet</h2><p>(.*?)</p>',B,re.S).group(1)
foot=sec('<footer>','</footer>'); scripts=B[B.index("{const ios="):]
head=B[:B.index('<style>')]
J=[ # id, nom, phrase, lien, x bureau %, x tel % (None = absent), largeur bureau, largeur tel, bas %, rangée
 ('coupe','Carnage','Course de combat 3D en ligne, jusqu’à 7 joueurs','#carnage',36,29,300,212,15,2),
 ('boss','Tongkitong','Plateformes 3D contre une tong géante','#tongkitong',71,76,250,168,17,2),
 ('coffre','TwikapMaster','Construis 40 villages et collectionne les cartes','#twikapmaster',55,55,170,104,12,3),
 ('fusee','Astro','Shoot spatial et boss','#tickets',20.5,None,128,0,24,1),
 ('serpent','Snake','Mange les pommes, évite ta queue','#tickets',17.5,14,160,92,12,3),
 ('cube2048','2048','Lâche les tuiles et fusionne','#tickets',83,None,130,0,14,3),
 ('monstre','Aventure','Saute, cours, bats les niveaux','#tickets',93.6,89,136,86,13,3),
 ('jeton','Puissance 4','Aligne 4 jetons, contre l’ordi ou un ami','#tickets',51,45,118,72,31,1),
 ('fiole','Fioles','Trie les couleurs','#tickets',61,None,98,0,26,1),
 ('lezard','Lézard','Mange les mouches, file au terrier','#tickets',7.4,None,170,0,13,3),
 ('tetris','Blocs','Complète les lignes','#tickets',89,92,140,84,36,1),
 ('fleche','Flèches','Libère la grille','#tickets',7,7,120,74,33,1)]
T=[('serpent','Snake','Mange les pommes, évite ta queue'),('jeep','Bolide','Grimpe les collines'),('jeton','Puissance 4','Aligne 4 jetons, contre l’ordi ou un ami'),('fiole','Fioles','Trie les couleurs'),('fusee','Astro','Shoot spatial et boss'),('monstre','Aventure','Saute, cours, bats les niveaux'),('fleche','Flèches','Libère la grille'),('blast','Block Blast','Place les pièces, vide les lignes'),('lezard','Lézard','Mange les mouches, file au terrier'),('cube2048','2048','Lâche les tuiles et fusionne'),('tetris','Blocs','Complète les lignes')]
jou=''.join(f'<button type="button" class="jouet r{r}{"" if xm is not None else " grand"}" data-i="{k}" tabindex="-1" style="--x:{x};--xm:{xm if xm is not None else x};--w:{w}px;--wm:{wm}px;--b:{b}%" aria-label="Attraper {n}"><img src="m/{i}.webp" alt=""></button>' for k,(i,n,p,h,x,xm,w,wm,b,r) in enumerate(J))
tick=''.join(f'<li><a href="play/" class="tk c{k%4}"><img src="m/{i}.webp" alt="" loading="lazy"><span><b>{n}</b>{p}</span></a></li>' for k,(i,n,p) in enumerate(T))
PADS=[(361,357),(180,470),(543,470),(361,474),(361,592)]
bat=''.join(f'<button type="button" class="bat" data-b="{b}" data-n="{n}" style="left:{x/7.2:.2f}%;top:{(y+44)/9.6:.2f}%" aria-label="Agrandir le bâtiment {b+1}"><img src="play/tm/b/00-{b}-{n}.webp" alt="" loading="lazy"></button>' for b,((x,y),n) in enumerate(zip(PADS,(1,3,2,1,2))))
css='''
@font-face{font-family:Rubik;font-display:swap;font-weight:300 900;src:url(rubik-latin-ext.woff2) format('woff2');unicode-range:U+0100-02BA,U+1E00-1EFF,U+20A0-20C0}
@font-face{font-family:Rubik;font-display:swap;font-weight:300 900;src:url(rubik-latin.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212}
@font-face{font-family:Bagel;font-display:swap;src:url(bagel-fat-one.woff2) format('woff2')}
:root{--rose:#ff2eaa;--rose2:#ff62bf;--prune:#2b0636;--prune2:#4a1160;--jaune:#ffd60a;--cyan:#17cdf2;--violet:#6a27e6;--pale:#ffe1f2;--g:max(5vw,18px)}
*{box-sizing:border-box;min-width:0}html{color-scheme:light;scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--rose);color:var(--prune);font:17px/1.5 Rubik,system-ui,sans-serif;overflow-x:clip;scrollbar-color:var(--prune) var(--rose)}
::selection{background:var(--prune);color:var(--jaune)}a{color:inherit;text-underline-offset:3px;text-decoration-thickness:2px}img{display:block;max-width:100%}
h1,h2,.bg{font-family:Bagel,Rubik,sans-serif;font-weight:400;letter-spacing:-.015em;text-wrap:balance}h2{font-size:clamp(46px,12.5vw,104px);line-height:.92;margin:0}p{margin:0}
:focus-visible{outline:4px solid var(--prune);outline-offset:3px;border-radius:10px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:58px;padding:4px 26px 0;border-radius:29px;font:400 20px/1.1 Bagel,Rubik,sans-serif;text-decoration:none;text-align:center;background:var(--jaune);color:var(--prune);border:0;box-shadow:inset 0 -5px 0 #e0a800,0 10px 18px -8px rgba(80,0,50,.55);transition:transform .12s,box-shadow .12s,background .15s;cursor:pointer}
.btn:hover{background:#ffe24d}.btn:active{transform:translateY(3px);box-shadow:inset 0 -2px 0 #e0a800,0 5px 10px -6px rgba(80,0,50,.55)}
.btn.alt{background:#fff;box-shadow:inset 0 -5px 0 #f0b6da,0 10px 18px -8px rgba(80,0,50,.55)}.btn.alt:hover{background:#fff3fa}
.age{font:400 17px/1 Bagel,sans-serif;background:var(--prune);color:var(--jaune);border-radius:9px;padding:5px 8px 3px;margin-right:6px;display:inline-block}
.invite{background:var(--prune);color:#fff;padding:16px var(--g)}.invite b{font:400 24px Bagel,sans-serif;color:var(--jaune);display:block}.invite em{font-style:normal;font-weight:800;color:var(--jaune)}
/* ---------- la machine ---------- */
.machine{padding:14px 12px 26px;background:linear-gradient(#ff57bb,var(--rose) 34%,#f0189a)}
.haut{text-align:center;color:#fff;padding:0 6px 12px}
h1{margin:0;white-space:nowrap;font-size:clamp(40px,12.6vw,116px);line-height:.9;color:var(--jaune);text-shadow:0 .055em 0 #b3006e,0 .12em .16em rgba(90,0,60,.45)}h1 span{color:#fff}
.haut p{color:var(--prune);font-weight:600;max-width:34em;margin:9px auto 0;text-wrap:balance;line-height:1.35}
.cadre{max-width:1180px;margin:0 auto;border-radius:34px;padding:15px;background:var(--jaune);box-shadow:inset 0 -7px 0 #dfa400,inset 0 4px 0 #ffee8a,0 22px 34px -16px rgba(90,0,60,.7);position:relative}
.amp{position:absolute;inset:4px;border-radius:30px;pointer-events:none}.amp i{position:absolute;width:8px;height:8px;border-radius:50%;background:#fffbe3;box-shadow:0 1px 3px rgba(150,90,0,.6);animation:amp 1.6s steps(1) infinite}.amp i:nth-child(2n){animation-delay:-.8s}
@keyframes amp{0%{background:#fffbe3}50%{background:#ff9d00}}
.vitre{position:relative;height:clamp(320px,43svh,470px);border-radius:22px;overflow:hidden;overflow:clip;background:#17cdf2;box-shadow:inset 0 0 0 4px var(--prune);touch-action:pan-y;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.vitre>.fond,.vitre>.avant{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 100%;pointer-events:none;max-width:none}
.vitre>.avant{z-index:6}
.jouet{position:absolute;left:calc(var(--xm)*1%);bottom:var(--b);width:var(--wm);margin-left:calc(var(--wm)/-2);padding:0;border:0;background:none;cursor:pointer;z-index:2}.jouet.r1{z-index:1}.jouet.r3{z-index:3}.jouet.grand{display:none}.jouet img{width:100%;filter:drop-shadow(0 10px 8px rgba(40,0,90,.38));pointer-events:none}
.jouet.pris{z-index:4}
.grue{position:absolute;left:0;top:0;width:0;height:100%;z-index:5;pointer-events:none}.rail{position:absolute;left:0;right:0;top:0;height:18px;background:linear-gradient(#f4f6ff,#aab0cc 55%,#7d83a3);z-index:4}
.chariot{position:absolute;left:-34px;top:4px;width:68px;height:26px;border-radius:9px;background:var(--prune);box-shadow:inset 0 -6px 0 #180020;z-index:5}
.bras{position:absolute;left:0;top:0;width:0}.fil{position:absolute;left:-3px;bottom:100%;margin-bottom:-52px;width:6px;height:900px;background:linear-gradient(90deg,#6d7291,#f2f4ff 45%,#8a90b0)}
.bras img{position:absolute;left:-62px;top:22px;width:124px;max-width:none;filter:drop-shadow(0 8px 6px rgba(0,40,80,.35))}.bras .ferme{visibility:hidden}.serre .ouvre{visibility:hidden}.serre .ferme{visibility:visible}
.reflet{position:absolute;inset:0;z-index:7;pointer-events:none;background:linear-gradient(112deg,transparent 8%,rgba(255,255,255,.24) 8.2%,rgba(255,255,255,.08) 20%,transparent 20.2%,transparent 24%,rgba(255,255,255,.14) 24.2%,rgba(255,255,255,.05) 28%,transparent 28.2%)}
.pupitre{max-width:1180px;margin:12px auto 0;display:grid;gap:14px}
.jeu{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center;background:var(--prune);border-radius:26px;padding:12px;box-shadow:inset 0 5px 0 #17001f}
.cmd{display:flex;gap:8px}.cmd button{border:0;cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none}
.fl{width:54px;height:60px;border-radius:18px;background:var(--cyan);box-shadow:inset 0 -6px 0 #068fb4;display:grid;place-items:center}.fl svg{width:26px;height:26px}.fl:active{box-shadow:inset 0 -2px 0 #068fb4;transform:translateY(3px)}
.go{border:0;cursor:pointer;height:60px;border-radius:30px;padding:3px 20px 0;font:400 20px/1 Bagel,sans-serif;color:#fff;background:#ff3b46;box-shadow:inset 0 -6px 0 #b80f24}.go:active{box-shadow:inset 0 -2px 0 #b80f24;transform:translateY(3px)}.go[disabled]{opacity:.55;transform:none}
.jeu :focus-visible{outline-color:var(--jaune)}
.ecran{color:#fff;min-height:104px;grid-column:1/-1;display:flex;flex-direction:column;justify-content:center;padding:0 6px 2px}.ecran b{font:400 22px/1.1 Bagel,sans-serif;color:var(--jaune);display:block;margin-bottom:4px}.ecran span{line-height:1.3;font-size:16px}.ecran a{color:var(--cyan);font-weight:700;margin-right:14px;white-space:nowrap}
.cta{display:grid;gap:10px}.cta p{font-weight:500;font-size:15.5px;line-height:1.4;padding:0 6px}
/* ---------- les gros lots ---------- */
.lot{position:relative;padding:64px var(--g) 0}.lot .tx{max-width:30em}.lot .tx p{font-size:19px;margin-top:12px;max-width:27em}.lot .tx a{font-weight:700}
#carnage{background:#ff8a1f;padding-bottom:0;overflow:clip}#carnage .im{margin:26px calc(-1*var(--g)) 0;position:relative}#carnage .cap{width:100%;height:clamp(250px,64vw,620px);object-fit:cover;object-position:46% 40%}
#carnage .v1{position:relative;width:min(104vw,820px);max-width:none;margin:-23vw 0 -3vw -2vw;filter:drop-shadow(0 26px 18px rgba(70,20,0,.5))}
#twikapmaster{background:#41a0dd;overflow:clip}#twikapmaster h2{color:#fff}#twikapmaster .tx p{color:#07203f;font-weight:500}
.ile{position:relative;margin:4px calc(-1*var(--g)) 0;aspect-ratio:720/960}.ile>img{width:100%;height:100%;object-fit:cover;-webkit-mask-image:linear-gradient(transparent,#000 13%,#000 86%,transparent);mask-image:linear-gradient(transparent,#000 13%,#000 86%,transparent)}
.bat{position:absolute;width:29%;aspect-ratio:1;transform:translate(-50%,-100%);border:0;background:none;padding:0;cursor:pointer}.bat img{width:100%;height:100%;transform-origin:50% 88%}.bat.pousse img{animation:pousse .55s cubic-bezier(.2,1.5,.4,1)}@keyframes pousse{0%{transform:scale(1.14,.62)}100%{transform:none}}
#tongkitong{background:#ffcf5c;overflow:clip}#tongkitong h2{color:#c2105f}
.quai{position:relative;height:min(158vw,720px);margin-top:20px}.tel{border:9px solid var(--prune);border-radius:38px;background:var(--prune);overflow:hidden}.tel img{border-radius:28px;width:100%;height:auto}
.quai .tel{position:absolute;width:min(62vw,300px);left:50%;top:min(56vw,262px);margin-left:calc(min(62vw,300px)/-2.6)}.quai .boss{position:absolute;width:min(94vw,470px);max-width:none;left:50%;top:-4%;transform:translateX(-47%);filter:drop-shadow(0 18px 14px rgba(110,40,0,.35));z-index:2}.quai .surf{position:absolute;width:min(46vw,230px);left:-3vw;bottom:-14px;z-index:3;filter:drop-shadow(0 14px 10px rgba(110,40,0,.35))}
/* ---------- les tickets ---------- */
#tickets{background:var(--prune);color:#fff;padding:70px var(--g) 74px}#tickets h2{color:var(--jaune)}#tickets>p{margin-top:12px;font-size:19px;color:#eed3f5}
.ruban{list-style:none;margin:30px 0 0;padding:0;display:grid}
.tk{display:grid;grid-template-columns:112px 1fr;align-items:center;gap:14px;height:112px;padding:0 22px 0 18px;color:var(--prune);text-decoration:none;position:relative;-webkit-mask:radial-gradient(circle 11px at 0 50%,#0000 97%,#000) 0/51% 100% no-repeat,radial-gradient(circle 11px at 100% 50%,#0000 97%,#000) 100%/51% 100% no-repeat;mask:radial-gradient(circle 11px at 0 50%,#0000 97%,#000) 0/51% 100% no-repeat,radial-gradient(circle 11px at 100% 50%,#0000 97%,#000) 100%/51% 100% no-repeat;transition:padding .25s cubic-bezier(.2,.9,.3,1)}
.tk:after{content:"";position:absolute;left:0;right:0;bottom:-2px;border-bottom:4px dotted var(--prune)}.ruban li:last-child .tk:after{display:none}
.tk img{width:104px;height:104px;object-fit:contain;filter:drop-shadow(0 6px 5px rgba(40,0,60,.3));transition:transform .3s cubic-bezier(.2,1.4,.4,1)}.tk:hover img,.tk:focus-visible img{transform:scale(1.12) rotate(-6deg)}.tk:hover{padding-left:28px}.tk:focus-visible{outline:0;box-shadow:inset 0 0 0 5px #fff}
.tk span{line-height:1.25;font-size:16px}.tk b{display:block;font:400 27px/1.05 Bagel,sans-serif;margin-bottom:5px}.c0{background:var(--jaune)}.c1{background:#5fe0f8}.c2{background:#ff8ccf}.c3{background:#c9a6ff}
/* ---------- entre amis ---------- */
#amis{background:var(--violet);color:#fff;padding:70px var(--g) 0;overflow:clip}#amis dl{display:grid;gap:18px;margin:24px 0 0}#amis dt{font:400 25px/1.1 Bagel,sans-serif;color:var(--jaune)}#amis dd{margin:5px 0 0;max-width:32em}
.duel{position:relative;margin-top:14px;padding-top:min(50vw,250px)}.duel .tel{position:relative;z-index:2;width:min(100%,440px);margin:0 auto;border-width:8px 8px 0;border-radius:34px 34px 0 0}.duel .tel img{border-radius:26px 26px 0 0}.duel>img{position:absolute;top:0;width:min(47vw,240px);filter:drop-shadow(0 14px 10px rgba(20,0,60,.45))}.duel .a{left:0}.duel .b{right:0}
/* ---------- le bas ---------- */
.pale{background:var(--pale);padding:70px var(--g)}.pale .in{max-width:1100px;margin:0 auto}.pale h2{color:#c2107f}
.calm{display:block;font-size:18px;margin:16px 0 22px;max-width:40em}.calm b{display:block;font:400 25px Bagel,sans-serif}
.steps{counter-reset:s;list-style:none;padding:0;margin:0;display:grid;gap:26px}.steps li{counter-increment:s;padding-left:62px;position:relative;max-width:34em}.steps li:before{content:counter(s);position:absolute;left:0;top:-3px;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--prune);color:var(--jaune);font:400 25px/1 Bagel,sans-serif;padding-top:3px}.steps b{font:400 23px/1.15 Bagel,sans-serif;display:block;margin-bottom:5px}
.mock{margin-top:12px;background:#fff;color:#222;border-radius:18px;padding:15px;font-size:15px;max-width:350px;box-shadow:0 12px 22px -14px rgba(80,0,60,.6)}.mock p{margin:0 0 12px}.mock b{font:700 16px Rubik,sans-serif}.mbtns{display:flex;justify-content:flex-end;gap:18px}.mbtns i{font-style:normal;color:#555;font-weight:700}.mbtns .hl{color:#0b57d0;outline:3px solid var(--rose);outline-offset:5px;border-radius:6px}.mock.tog{display:flex;align-items:center;justify-content:space-between;font-weight:600}.sw{width:44px;height:26px;border-radius:13px;background:#0b57d0;position:relative;outline:3px solid var(--rose);outline-offset:4px}.sw:after{content:"";position:absolute;right:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff}
.note{margin:22px 0 0;max-width:44em;font-size:16px}em{font-style:normal;font-weight:700}
#don{padding:70px var(--g)}.monnaie{max-width:1100px;margin:0 auto;background:linear-gradient(#54186c,var(--prune));color:#fff;border-radius:34px;padding:34px 24px 30px;display:grid;gap:22px;box-shadow:inset 0 4px 0 #8a3fa6,0 20px 30px -18px rgba(70,0,50,.8)}.monnaie h2{color:var(--jaune);font-size:clamp(42px,10.5vw,76px)}.monnaie p{margin-top:12px;max-width:34em}
.fente{position:relative;height:178px;width:178px;justify-self:center;overflow:hidden}.fente img{position:absolute;left:19px;width:140px;top:22px;transition:transform .5s cubic-bezier(.5,0,.3,1)}.fente:after{content:"";position:absolute;left:0;right:0;bottom:0;height:62px;border-radius:16px;background:linear-gradient(#12001a,#12001a) 50% 12px/150px 9px no-repeat,linear-gradient(#e8ebfa,#9aa1c2)}.monnaie:hover .fente img,.monnaie:focus-within .fente img{transform:translateY(58px)}
details{border-bottom:3px solid #ffb3dc;padding:4px 0}summary{font:400 23px/1.2 Bagel,sans-serif;cursor:pointer;padding:14px 40px 12px 0;position:relative;list-style:none}summary::-webkit-details-marker{display:none}summary:after{content:"";position:absolute;right:8px;top:50%;width:13px;height:13px;border:solid var(--prune);border-width:0 5px 5px 0;border-radius:3px;transform:translateY(-70%) rotate(45deg);transition:transform .25s}details[open] summary:after{transform:translateY(-20%) rotate(225deg)}details p{padding:0 0 16px;max-width:40em}
footer{background:var(--prune);color:#e9cdf2;font-size:15px;text-align:center;padding:34px 18px 44px;line-height:2}
@media(max-width:380px){.fl{width:46px}.go{padding:3px 14px 0;font-size:18px}}
@media(min-width:800px){.machine{padding:18px 28px 40px}.jouet{left:calc(var(--x)*1%);width:var(--w);margin-left:calc(var(--w)/-2)}.jouet.grand{display:block}.bras img{width:160px;left:-80px}.fil{margin-bottom:-60px}
.haut p{font-size:20px}.pupitre{grid-template-columns:1fr 1.12fr;align-items:center;gap:26px}.jeu{grid-template-columns:auto 1fr;gap:20px}.ecran{min-height:84px}.cta{grid-template-columns:auto auto;justify-content:start}.cta .btn{padding:4px 24px 0;font-size:19px;white-space:nowrap}.cta p{grid-column:1/-1}
.lot .tx p,#tickets>p{margin-top:26px}.lot{padding:110px max(5vw,calc((100vw - 1180px)/2)) 0}#carnage .tx{position:relative;z-index:2}#carnage .im{margin:34px 0 0;padding:0 0 60px 17%}#carnage .cap{height:min(43vw,540px);border-radius:30px}#carnage .v1{position:absolute;width:min(62vw,800px);left:-4%;bottom:26px;margin:0}
#twikapmaster:before{content:"";position:absolute;inset:-40px;background:url(play/tm/isl-00.webp) 0 0/6000% 100%;filter:blur(26px)}#twikapmaster>*{position:relative}#twikapmaster h2{font-size:min(6.4vw,84px)}#twikapmaster{display:grid;grid-template-columns:.8fr 1fr;align-items:center;padding-top:0;padding-bottom:0}.ile{margin:0;width:100%}.ile>img{-webkit-mask-image:linear-gradient(transparent,#000 13%,#000 86%,transparent),linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(transparent,#000 13%,#000 86%,transparent),linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask-composite:intersect}
#tongkitong{display:grid;grid-template-columns:1fr 1.15fr;padding-top:0}#tongkitong .tx{align-self:center;order:2;padding-left:70px}.quai{height:760px;margin-top:-34px;order:1}.quai .boss{width:590px;top:-6px;transform:translateX(-64%)}.quai .tel{width:300px;top:236px;margin-left:-20px}.quai .surf{width:225px;left:0}
#tickets,#amis{padding-left:max(5vw,calc((100vw - 1180px)/2));padding-right:max(5vw,calc((100vw - 1180px)/2))}#tickets{padding-top:110px;padding-bottom:120px}.ruban{grid-template-columns:repeat(3,1fr);column-gap:26px;grid-auto-flow:column;grid-template-rows:repeat(4,auto)}.ruban li:nth-child(4n) .tk:after{display:none}
#amis{display:grid;grid-template-columns:1fr 1.1fr;gap:20px;padding-top:110px}.duel{align-self:end;margin:0;padding-top:255px;max-width:600px;width:100%;justify-self:center}.duel .tel{width:460px}.duel>img{width:275px}.duel .a{left:0}.duel .b{right:0}#amis .tx{padding-bottom:90px}
.pale{padding:110px var(--g)}.steps{grid-template-columns:1fr 1fr;gap:40px 60px}.monnaie{grid-template-columns:1fr auto;padding:54px 60px;align-items:center}#don{padding:90px var(--g)}#faq h2{font-size:84px}#faq .in{display:grid;grid-template-columns:auto 1fr;gap:70px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}html{scroll-behavior:auto}}
'''
fl=lambda d:f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}" fill="none" stroke="#2b0636" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
html=head.replace('#0b0b14','#ff57bb')+'<meta property="og:type" content="website"><meta property="og:title" content="TWIKAP Arcade"><meta property="og:description" content="Treize jeux dans une seule appli, plus TwikapMaster. Attrape un jeu dans la machine à pince."><meta property="og:url" content="https://twistedshelf517.github.io/twikap-arcade/"><meta property="og:image" content="https://twistedshelf517.github.io/twikap-arcade/partage.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">\n<link rel="preload" href="bagel-fat-one.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="m/fond.webp" as="image">\n<style>'+css+f'''</style></head><body>
<div id="invite" class="invite" hidden><b>Un ami t’invite !</b>Installe l’appli et entre le code <em id="icode"></em> en créant ton compte : vous serez amis, et vous gagnerez tous les deux des Éclats quand tu auras joué quelques jours.</div>
<header class="machine">
 <div class="haut"><h1>TWIKAP <span>Arcade</span></h1><p>Treize jeux dans une seule appli, plus TwikapMaster et ses villages.</p></div>
 <div class="cadre"><div class="amp" aria-hidden="true"></div>
  <div class="vitre" id="vitre"><img class="fond" src="m/fond.webp" alt="">
   <div class="rail"></div>{jou}
   <div class="grue" id="grue"><div class="bras" id="bras"><div class="fil"></div><img class="ouvre" src="m/pince.webp" alt=""><img class="ferme" src="m/ferme.webp" alt=""></div><div class="chariot"></div></div>
   <img class="avant" src="m/avant.webp" alt=""><div class="reflet"></div></div></div>
 <div class="pupitre">
  <div class="jeu"><div class="cmd"><button type="button" class="fl" id="g" aria-label="Pince à gauche">{fl("M15 5 8 12l7 7")}</button><button type="button" class="fl" id="d" aria-label="Pince à droite">{fl("m9 5 7 7-7 7")}</button></div><button type="button" class="cmdgo go" id="go">Attrape !</button><div class="ecran" id="ecran" role="status"><b>Attrape un jeu</b><span>Déplace la pince, ou touche directement un jouet.</span></div></div>
  <div class="cta"><a class="btn" id="dl" href="twikap-arcade.apk" download>Télécharger pour Android</a><a class="btn alt" href="play/">Jouer dans le navigateur</a>
   <p><span class="age">18+</span>Réservée aux adultes : TwikapMaster contient un jeu d’argent simulé, sans argent réel à gagner.</p>
   <p><a href="#installer">Comment installer ?</a> Sur iPhone : ouvre « Jouer dans le navigateur » dans Safari, puis Partager › Sur l’écran d’accueil. <span id="ver">Chargement de la version…</span></p></div>
 </div>
</header>
<main>
<section class="lot" id="carnage"><div class="tx"><h2>Carnage</h2><p>Course de combat 3D, en solo ou en ligne jusqu’à 7 joueurs. Tu choisis ta voiture, tes armes, et tu fonces dans le tas.</p></div><div class="im"><img class="cap" src="photos/carnage-course.webp" alt="Une course dans Carnage" width="1040" height="480" loading="lazy"><img class="v1" src="m/coupe.webp" alt="" loading="lazy"></div></section>
<section class="lot" id="twikapmaster"><div class="tx"><h2>TwikapMaster</h2><p>Construis 40 villages, attaque ceux des autres et collectionne les cartes. Touche une cabane pour la faire grandir.</p></div><div class="ile"><img src="play/tm/isl-00.webp" alt="Le premier village de TwikapMaster, une île volante" width="720" height="960" loading="lazy">{bat}</div></section>
<section class="lot" id="tongkitong"><div class="tx"><h2>Tongkitong</h2><p>Une tong géante te lance des tonneaux. Grimpe les échelles, saute au bon moment et va la chercher tout en haut.</p></div><div class="quai"><img class="boss" src="m/boss.webp" alt="La tong géante" loading="lazy"><div class="tel"><img src="photos/tong.webp" alt="Un niveau de Tongkitong" width="480" height="1040" loading="lazy"></div><img class="surf" src="m/surf.webp" alt="" loading="lazy"></div></section>
<section id="tickets"><h2>Et onze autres</h2><p>Choisis un ticket pour y jouer dans ton navigateur.</p><ul class="ruban">{tick}</ul></section>
<section id="amis"><div class="tx"><h2>Entre amis</h2><dl><div><dt>« Bats mon score »</dt><dd>Envoie ton score à un ami et défie-le de faire mieux.</dd></div><div><dt>Partie du jour</dt><dd>Le même tirage pour tout le monde. Le meilleur score gagne.</dd></div><div><dt>Saisons, ligues et clubs</dt><dd>Gagne des points en jouant et monte en ligue.</dd></div><div><dt>Discussions et appels</dt><dd>Écris, envoie des photos et appelle tes amis dans l’appli.</dd></div></dl></div>
<div class="duel"><img class="a" src="m/heros.webp" alt="" loading="lazy"><div class="tel"><img src="photos/jour.webp" alt="La partie du jour et son classement" width="700" height="750" loading="lazy"></div><img class="b" src="m/neon.webp" alt="" loading="lazy"></div></section>
<section class="pale" id="installer"><div class="in"><h2>Installer sur Android</h2>{inst}</div></section>
<section id="don"><div class="monnaie"><div><h2>Une pièce ?</h2><p>{don}</p><p style="margin-top:20px"><a class="btn" href="https://ko-fi.com/twikap" target="_blank" rel="noopener">Faire un don sur Ko-fi</a></p><p style="font-size:15px;color:#e9cdf2">Dons et appli réservés aux 18 ans et plus.</p></div><div class="fente" aria-hidden="true"><img src="m/jetonj.webp" alt="" loading="lazy"></div></div></section>
<section class="pale" id="faq"><div class="in"><h2>Questions</h2><div>{faq}</div></div></section>
</main>
{foot}
<script>
{{
const J={json.dumps([[n,p,h] for i,n,p,h,*_ in J],ensure_ascii=False)};
const $=i=>document.getElementById(i),V=$('vitre'),R=$('grue'),A=$('bras'),E=$('ecran'),doux=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ampoules du cadre : une tous les 34 px
{{const c=document.querySelector('.amp'),pose=()=>{{const w=c.clientWidth,h=c.clientHeight,t=[],n=Math.round(w/34),m=Math.round(h/34);for(let i=1;i<n;i++)t.push([i*w/n,2],[i*w/n,h-4]);for(let i=1;i<m;i++)t.push([2,i*h/m],[w-3,i*h/m]);c.innerHTML=t.map(p=>'<i style="left:'+(p[0]-4)+'px;top:'+(p[1]-3)+'px"></i>').join('')}};pose();addEventListener('resize',pose)}}
let x=0,occupe=false,sens=0,touche=false,av=0;
const W=()=>V.clientWidth,marge=()=>W()<700?46:90,pose=()=>{{R.style.transform='translateX('+x+'px)'}},borne=v=>Math.max(marge(),Math.min(W()-marge(),v));
const attends=t=>new Promise(r=>setTimeout(r,t)),va=(el,de,a,t,e)=>el.animate([{{transform:de}},{{transform:a}}],{{duration:t,easing:e||'cubic-bezier(.45,0,.2,1)',fill:'forwards'}}).finished;
const centre=j=>j.offsetLeft+j.offsetWidth/2,vus=()=>[...V.querySelectorAll('.jouet')].filter(j=>j.offsetWidth);
function dit(i){{const j=J[i];E.innerHTML='<b></b><span></span><span><a href="play/">Y jouer</a><a href="'+j[2]+'">Voir le jeu</a></span>';E.children[0].textContent=j[0]+', attrapé !';E.children[1].textContent=j[1]+'.'}}
async function glisse(but){{but=borne(but);if(doux){{x=but;return pose()}}const d=x,t=Math.min(900,160+Math.abs(but-d)*1.6);x=but;await va(R,'translateX('+d+'px)','translateX('+but+'px)',t);pose();R.getAnimations().forEach(a=>a.cancel())}}
async function attrape(j){{
 if(occupe)return;occupe=true;$('go').disabled=true;
 j=j||vus().sort((a,b)=>Math.abs(centre(a)-x)-Math.abs(centre(b)-x))[0];
 if(doux){{x=borne(centre(j));pose();dit(j.dataset.i);occupe=false;$('go').disabled=false;return}}
 await glisse(centre(j));const dx=x-centre(j),h=j.querySelector('img').offsetHeight,haut=j.offsetTop+(j.offsetHeight-h),y=Math.max(40,haut-(W()<700?64:84)+Math.min(46,h*.24));
 await va(A,'translateY(0)','translateY('+y+'px)',620,'cubic-bezier(.5,0,.6,1)');A.classList.add('serre');await attends(170);j.classList.add('pris');
 const m=y-(W()<700?30:36),i=j.querySelector('img');i.style.transformOrigin='50% 6%';i.animate([{{transform:'rotate(0)'}},{{transform:'rotate(5deg)'}},{{transform:'rotate(-4deg)'}},{{transform:'rotate(2deg)'}},{{transform:'rotate(0)'}}],{{duration:1700,easing:'ease-in-out'}});
 await Promise.all([va(A,'translateY('+y+'px)','translateY('+(y-m)+'px)',800),va(j,'translate(0,0)','translate('+dx+'px,'+(-m)+'px)',800)]);
 dit(j.dataset.i);await attends(1100);A.classList.remove('serre');
 await Promise.all([va(j,'translate('+dx+'px,'+(-m)+'px)','translate(0,0)',520,'cubic-bezier(.5,0,.9,.6)'),va(A,'translateY('+(y-m)+'px)','translateY(0)',380)]);
 j.classList.remove('pris');i.animate([{{transform:'scale(1.09,.88)'}},{{transform:'none'}}],{{duration:300,easing:'cubic-bezier(.2,1.6,.4,1)'}});[j,A].forEach(e=>e.getAnimations().forEach(a=>a.cancel()));occupe=false;$('go').disabled=false}}
function pas(t){{if(!sens){{av=0;return}}if(av&&!occupe){{x=borne(x+sens*(t-av)*.42);pose()}}av=t;requestAnimationFrame(pas)}}
for(const [b,s] of [['g',-1],['d',1]]){{const e=$(b),on=v=>{{touche=true;v.preventDefault();sens=s;av=0;requestAnimationFrame(pas)}},off=()=>{{sens=0}};e.addEventListener('pointerdown',on);for(const n of ['pointerup','pointercancel','pointerleave'])e.addEventListener(n,off);e.addEventListener('contextmenu',v=>v.preventDefault());e.addEventListener('click',v=>{{if(v.detail===0&&!occupe){{touche=true;glisse(x+s*W()*.12)}}}})}}
$('go').addEventListener('click',()=>{{touche=true;attrape()}});
V.addEventListener('click',e=>{{touche=true;if(occupe)return;const j=e.target.closest('.jouet');if(j)attrape(j);else glisse(e.clientX-V.getBoundingClientRect().left)}});
x=W()*.5;pose();addEventListener('resize',()=>{{if(!occupe){{x=borne(x);pose()}}}});
if(!doux)addEventListener('load',()=>setTimeout(()=>{{if(!touche&&scrollY<200)attrape(V.querySelector('[data-i="0"]'))}},700));
for(const b of document.querySelectorAll('.bat'))b.addEventListener('click',()=>{{const n=b.dataset.n=b.dataset.n%3+1,i=b.firstChild,im=new Image();im.onload=()=>{{i.src=im.src;b.classList.remove('pousse');void b.offsetWidth;b.classList.add('pousse')}};im.src='play/tm/b/00-'+b.dataset.b+'-'+n+'.webp'}});
'''+scripts
open('site/index.html','w',encoding='utf-8').write(html); print(len(html))
