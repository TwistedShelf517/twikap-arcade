# oeil.py <map> <préfixe> f:hauteur:cap°:site°[:décalage] ou lune:f:h,… → t.jpg (planche 2 colonnes)
import asyncio, sys, json, os; from playwright.async_api import async_playwright; import car
from PIL import Image
OEIL='''([f,h,y,p,off,lune])=>{const C=__c3d,W=C.world,T=W.T,k=Math.round(f*T.n)%T.n,cam=C.cam;cam.fov=68;cam.updateProjectionMatrix();const x=T.px[k]+T.tz[k]*off,z=T.pz[k]-T.tx[k]*off;cam.position.set(x,h,z);
 let a=Math.atan2(T.tx[k],T.tz[k])+y*Math.PI/180,b=p*Math.PI/180;if(lune){const d=W.sunDir;a=Math.atan2(d.x,d.z)+y*Math.PI/180;b=Math.asin(d.y)+p*Math.PI/180}cam.lookAt(x+Math.sin(a)*Math.cos(b),h+Math.sin(b),z+Math.cos(a)*Math.cos(b));
 const s=W.sun;s.target.position.set(x+Math.sin(a)*20,0,z+Math.cos(a)*20);s.position.copy(s.target.position).addScaledVector(W.sunDir,200);
 if(W.anime){for(let q=0;q<2;q++){C.tt=(C.tt||TT0)+1;W.anime(.016,C.tt,x,z,null)}}if(C.composer)for(const q of C.composer.passes)if(q.uniforms&&q.uniforms.hit)q.uniforms.hit.value=0;
 const r=C.R3;r.info.autoReset=false;r.info.reset();if(C.composer)C.composer.render();else r.render(C.scene,cam);const g=r.getContext(),u=new Uint8Array(4);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,u);return {k,appels:r.info.render.calls,tri:r.info.render.triangles}}'''
async def main():
    m=int(sys.argv[1]); pre=sys.argv[2]; I=[]
    async with async_playwright() as p:
        b,pg=await car.ouvre(p,m); await pg.evaluate('()=>{const R=__c3d.race();for(let k=0;k<200;k++)R.step(1/60);document.querySelectorAll(".c3ui").forEach(e=>e.style.visibility="hidden")}')
        for k,a in enumerate(sys.argv[3].split(',')):
            q=a.split(':'); lu=q[0]=='lune'; q=[float(v) for v in (q[1:] if lu else q)]; q+= [0]*(5-len(q)); 
            for _ in range(2): r=await pg.evaluate(OEIL.replace('TT0',os.environ.get('TT','1000')),q[:5]+[lu])
            print(a,json.dumps(r)); await pg.screenshot(path=f'{pre}{k}.png'); I.append(f'{pre}{k}.png')
        await b.close()
    w,h,n=760,351,1 if len(I)==1 else 2; o=Image.new('RGB',(w*n,h*(-(-len(I)//n))))
    for k,i in enumerate(I): o.paste(Image.open(i).convert('RGB').resize((w,h)),((k%n)*w,(k//n)*h))
    o.save('t.jpg',quality=88)
asyncio.run(main())
