# icone.py <glb> <nœud> <sortie.webp> <yaw> <pitch> [taille] : photo d'une pièce dans le moteur du jeu, fond transparent
import asyncio, sys, base64, io
from playwright.async_api import async_playwright
from PIL import Image
async def main():
    g,n,out,yaw,pit=sys.argv[1:6]; T=int(sys.argv[6]) if len(sys.argv)>6 else 160
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=await b.new_page()
        pg.on('pageerror', lambda e: print('ERR', e)); await pg.goto('http://localhost:5400/banc.html?jeu=tong'); await pg.wait_for_function('window.__banc')
        u=await pg.evaluate('''async([g,n,yaw,pit])=>{const T3=await import('/@id/three');const {glb,lis,forme,vc}=await import('/src/games/glb3d.js');const {RoomEnvironment}=await import('/@id/three/examples/jsm/environments/RoomEnvironment.js');
        const r=new T3.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(512,512);r.toneMapping=T3.ACESFilmicToneMapping;const s=new T3.Scene();s.environment=new T3.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.7;
        const sc=await glb(g),sac={};lis(n==='*'?sc:sc.getObjectByName(n),sac);const o=new T3.Group();for(const k in sac)o.add(new T3.Mesh(forme(sac[k]),k==='lum'?vc('MeshBasicMaterial',{}):vc('MeshStandardMaterial',k==='metal'?{metalness:.85,roughness:.3}:{roughness:.55})));
        s.add(o);const L=new T3.DirectionalLight('#fff',2.6);L.position.set(3,6,5);s.add(L,new T3.HemisphereLight('#fff','#456',1));o.rotation.y=+yaw;o.updateMatrixWorld(true);const B=new T3.Box3().setFromObject(o),c=B.getCenter(new T3.Vector3()),q=B.getBoundingSphere(new T3.Sphere()).radius;
        const cam=new T3.PerspectiveCamera(24,1,.01,200),d=q/Math.sin(.209)*.98;cam.position.set(c.x,c.y+Math.sin(+pit)*d,c.z+Math.cos(+pit)*d);cam.lookAt(c);r.render(s,cam);return r.domElement.toDataURL()}''',[g,n,yaw,pit])
        im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))); im=im.crop(im.getbbox()); m=max(im.size); o=Image.new('RGBA',(m,m)); o.paste(im,((m-im.width)//2,(m-im.height)//2)); o.resize((T,T),Image.LANCZOS).save(out,quality=86); await b.close()
asyncio.run(main())
