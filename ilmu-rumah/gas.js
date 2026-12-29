/* Simulasi sebaran di dalam rumah: difusi + daya apung pada kisi sel. arah 1 = turun, -1 = naik. */
export function ruang(W,H,padat){const c=new Float32Array(W*H),n=new Float32Array(W*H);
 return{W,H,c,padat,kosong(){c.fill(0)},rata(){let s=0,j=0;for(let i=0;i<c.length;i++)if(!padat[i]){s+=c[i];j++}return s/j},
 langkah(arah,D=.2,V=.03){n.set(c);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(padat[i])continue;
   if(x+1<W&&!padat[i+1]){const f=(c[i]-c[i+1])*D;n[i]-=f;n[i+1]+=f}
   if(y+1<H&&!padat[i+W]){let f=(c[i]-c[i+W])*D;f+=arah>0?c[i]*V:-c[i+W]*V;n[i]-=f;n[i+W]+=f}}c.set(n)}}}
