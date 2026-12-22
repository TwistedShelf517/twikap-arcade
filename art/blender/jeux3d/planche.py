# planche.py <sortie.jpg> <yaw> <pitch> glb:noeud … : planche-contact dans le moteur du jeu
import asyncio, sys, base64, io
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
async def main():
    out,yaw,pit=sys.argv[1:4]; Lx=sys.argv[4:]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=await b.new_page()
        pg.on('pageerror', lambda e: print('ERR', e)); await pg.goto('http://localhost:5400/banc.html?jeu=tong'); await pg.wait_for_function('!!window.__banc')
        us=await pg.evaluate('''async([L,yaw,pit])=>{const T3=await import('/@id/three');const {glb,lis,forme,vc}=await import('/src/games/glb3d.js');const {RoomEnvironment}=await import('/@id/three/examples/jsm/environments/RoomEnvironment.js');
        const r=new T3.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(420,420);r.toneMapping=T3.ACESFilmicToneMapping;const env=new T3.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture,R=[];
        for(const e of L){const [g,ns]=e.split(':'),s=new T3.Scene();s.background=new T3.Color('#8d9aa8');s.environment=env;s.environmentIntensity=.55;const sc=await glb(g),sac={};for(const n of ns.split('+'))lis(n==='*'?sc:sc.getObjectByName(n.replace('!','')),sac,{mir:n.endsWith('!')?1:0});const o=new T3.Group();for(const k in sac)o.add(new T3.Mesh(forme(sac[k]),k==='lum'?vc('MeshBasicMaterial',{}):vc('MeshStandardMaterial',k==='metal'?{metalness:.85,roughness:.3}:{roughness:.8,side:2})));
        s.add(o);const D=new T3.DirectionalLight('#ffe2b8',2.6);D.position.set(-3,5,6);s.add(D,new T3.HemisphereLight('#cfe0ff','#654',.9));o.rotation.y=+yaw;o.updateMatrixWorld(true);const B=new T3.Box3().setFromObject(o),c=B.getCenter(new T3.Vector3()),q=B.getBoundingSphere(new T3.Sphere()).radius;
        const cam=new T3.PerspectiveCamera(28,1,.01,900),d=q/Math.sin(.244)*.93;cam.position.set(c.x,c.y+Math.sin(+pit)*d,c.z+Math.cos(+pit)*d);cam.lookAt(c);r.render(s,cam);R.push(r.domElement.toDataURL('image/jpeg',.9))}return R}''',[Lx,yaw,pit])
        n=min(6,len(us)); o=Image.new('RGB',(n*300,-(-len(us)//n)*300))
        for i,(u,e) in enumerate(zip(us,Lx)): im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).resize((300,300)); ImageDraw.Draw(im).text((6,6),e.split(':')[1],fill='#fff'); o.paste(im,((i%n)*300,i//n*300))
        o.save(out,quality=88); await b.close()
asyncio.run(main())
