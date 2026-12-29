"""Bina rangka.bin.gz + rangka.json daripada BodyParts3D 4.0 (CC BY 4.0). Guna: python bina_model.py <folder obj> <isa_element_parts.txt> <folder hasil>"""
import sys,collections,json,gzip,re
import numpy as np, trimesh, fast_simplification as fs
OBJ,EL,OUT=sys.argv[1:4]
el=collections.defaultdict(list)
for l in open(EL).read().split('\n')[1:]:
    p=l.split('\t')
    if len(p)==3: el[p[1]].append(p[2])
def load(f,cap):
    n='';V=[];F=[]
    for l in open(f'{OBJ}/{f}.obj'):
        if l[:2]=='v ': V.append([float(x) for x in l.split()[1:4]])
        elif l[:2]=='f ': F.append([int(x.split('/')[0])-1 for x in l.split()[1:4]])
        elif l.startswith('# English name'): n=l.split(': ',1)[1].strip()
    v=np.array(V);f_=np.array(F)
    v=np.stack([v[:,0],v[:,2],-(v[:,1]+90)],1)/1000
    m=trimesh.Trimesh(v,f_,process=True); m.merge_vertices()
    v,f_=np.array(m.vertices,np.float32),np.array(m.faces,np.int32)
    if len(f_)>cap: v,f_=fs.simplify(v,f_,target_count=cap,agg=4)
    return n,np.array(v,float),np.array(f_,int)
def cap(n):
    n=n.lower()
    for k,c in dict(disk=200,phalanx=230,metatarsal=420,metacarpal=380,sternum=900,manubrium=700,xiph=200,hyoid=300,scapula=2000,rib=640,parietal=1500,frontal=2600,occipital=1900,temporal=2300,sphenoid=1800,ethmoid=700,vomer=250,concha=150,palatine=300,maxilla=3600,mandible=3800,vertebra=1200,atlas=1100,axis=1300,sacrum=2400,cartilage=300,tooth=200,femur=2800,humerus=2600).items():
        if k in n: return c
    return 4000
PELV,THOR,HEAD,HR,FR,TR,HL,FL,TL,PR,SR,KR,PL,SL,KL,CR,CL=range(17) # pelvis toraks kepala | lengan R,L | kaki R,L | skapula R,L
G='tengkorak mandibel vertebra rusuk sternum klavikel skapula humerus radius ulna tangan pelvis sakrum femur patela tibia fibula kaki rawan cakera hioid'.split()
def klas(n):
    l=n.lower(); R=l.startswith('right') or ' right ' in l; s=lambda r,k:r if R else k
    if 'tooth' in l: return ('mandibel' if 'lower' in l else 'tengkorak'),HEAD,2
    if 'costal cartilage' in l: return 'rawan',THOR,1
    if 'disk' in l: return 'cakera',None,1
    if 'mandible' in l: return 'mandibel',HEAD,0
    if 'hyoid bone' in l: return 'hioid',HEAD,0
    if 'vertebra' in l or l in('atlas','axis'): return 'vertebra',None,0
    if re.search(r'\brib\b',l): return 'rusuk',THOR,0
    if 'stern' in l or 'manub' in l or 'xiph' in l: return 'sternum',THOR,0
    for k,g,a,b in [('clavicle','klavikel',CR,CL),('scapula','skapula',CR,CL),('humerus','humerus',HR,HL),('radius','radius',FR,FL),('ulna','ulna',FR,FL),('hip bone','pelvis',PELV,PELV),('sacrum','sakrum',PELV,PELV),('femur','femur',PR,PL),('patella','patela',SR,SL),('tibia','tibia',SR,SL),('fibula','fibula',SR,SL)]:
        if k in l: return g,s(a,b),0
    if re.search('toe|metatarsal|calcaneus|talus|cuboid|cuneiform|foot',l): return 'kaki',s(KR,KL),0
    if re.search('finger|thumb|metacarpal|capitate|hamate|lunate|pisiform|scaphoid|trapez|triquet',l): return 'tangan',s(TR,TL),0
    return 'tengkorak',HEAD,0
parts=[]
fl=sorted(set(el['bone organ']+el['costal cartilage']+el['intervertebral disk']+el['tooth']+el['body of sternum']+el['manubrium']+el['xiphoid process']))
for f in fl:
    n,v,t=load(f,250 if f in el['tooth'] else 99999)
    c=cap(n) if f not in el['tooth'] else 200
    if len(t)>c: v,t=fs.simplify(np.array(v,np.float32),np.array(t,np.int32),target_count=c,agg=4); v=np.array(v,float)
    if f in el['tooth']: g,s,m=('mandibel' if 'lower' in n.lower() else 'tengkorak'),HEAD,2
    else: g,s,m=klas(n)
    parts.append(dict(n=n,g=g,s=s,m=m,v=v,f=np.array(t,int)))
B={p['n'].lower():p for p in parts}
def P(n): return B[n]['v']
def mid(v): return (v.min(0)+v.max(0))/2
def fit(v): # bola terbaik
    A=np.c_[2*v,np.ones(len(v))]; x=np.linalg.lstsq(A,(v**2).sum(1),rcond=None)[0]; return x[:3]
J={};ax={}
for S,sg in(('right',-1),('left',1)):
    fe=P(f'{S} femur'); top=fe[fe[:,1]>fe[:,1].max()-.05]; h=top[np.argsort(top[:,0]*sg)[:max(30,len(top)//3)]]; J['pinggul',S]=fit(h)
    lo=fe[fe[:,1]<fe[:,1].min()+.03]; J['lutut',S]=np.array([mid(lo)[0],fe[:,1].min()+.022,mid(lo)[2]-.004])
    ax['lutut',S]=np.array([1.,0,0])
    ta=P(f'{S} talus'); J['buku',S]=np.array([mid(ta)[0],ta[:,1].max()-.012,mid(ta)[2]-.004])
    hu=P(f'{S} humerus'); top=hu[hu[:,1]>hu[:,1].max()-.032]; h=top[np.argsort(top[:,0]*sg)[:len(top)*2//3]]; J['bahu',S]=fit(h)
    lo=hu[hu[:,1]<hu[:,1].min()+.022]; a=lo[np.argmin(lo[:,0]*sg)]; b=lo[np.argmax(lo[:,0]*sg)]; J['siku',S]=np.array([lo[:,0].mean(),hu[:,1].min()+.012,lo[:,2].mean()]); d=(b-a)*sg; ax['siku',S]=d/np.linalg.norm(d)
    J['tangan',S]=P(f'{S} lunate').mean(0)+[0,.008,0]
    cl=P(f'{S} clavicle'); J['selangka',S]=cl[np.argsort(cl[:,0]*sg)[:12]].mean(0)
J['leher','']=P('atlas').mean(0)+[0,.012,-.0]; J['pinggang','']=P('third lumbar vertebra').mean(0)+[0,0,.012]
# vertebra: toraks / pelvis / kepala dicampur
Yl=P('fifth lumbar vertebra').mean(0)[1]; Yt=P('twelfth thoracic vertebra').mean(0)[1]; Yc7=P('seventh cervical vertebra').mean(0)[1]; Ya=P('atlas').mean(0)[1]
sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def tulangbelakang(y):
    if y<Yt: return PELV,THOR,float(np.clip((y-Yl+.02)/(Yt-Yl+.02),0,1))
    if y>Yc7: return THOR,HEAD,float(np.clip((y-Yc7)/(Ya-Yc7),0,1))
    return THOR,THOR,0.
for p in parts:
    n=len(p['v'])
    if p['s'] is None: a,b,w=tulangbelakang(p['v'].mean(0)[1])
    else: a,b,w=p['s'],p['s'],0.
    p['A']=np.full(n,a);p['B']=np.full(n,b);p['w']=np.full(n,w);p['t']=np.zeros(n);p['u']=np.zeros(n)
    if 'patella' in p['n'].lower(): p['A'][:]=PR if a==SR else PL; p['w'][:]=.62
# ---- otot
M=[('trapezius',['descending part of {} trapezius','transverse part of {} trapezius','ascending part of {} trapezius'],'med'),
('deltoid',['clavicular part of {} deltoid','acromial part of {} deltoid','spinal part of {} deltoid'],'up'),
('pektoral',['clavicular part of {} pectoralis major','sternocostal part of {} pectoralis major','abdominal part of {} pectoralis major'],'med'),
('biseps',['long head of {} biceps brachii','short head of {} biceps brachii'],'up'),
('triseps',['long head of {} triceps brachii','lateral head of {} triceps brachii','medial head of {} triceps brachii'],'up'),
('brakialis',['{} brachialis'],'up'),
('oblik',['{} external oblique'],'up'),
('iliopsoas',['{} psoas major','{} iliacus'],'up'),
('gluteus',['{} gluteus maximus'],'med'),
('kuadriseps',['{} rectus femoris','{} vastus lateralis','{} vastus medialis','{} vastus intermedius'],'up'),
('hamstring',['long head of {} biceps femoris','short head of {} biceps femoris','{} semitendinosus','{} semimembranosus'],'up'),
('gastroknemius',['lateral head of {} gastrocnemius','medial head of {} gastrocnemius','{} calcaneal tendon'],'up'),
('soleus',['{} soleus'],'up'),
('tibialis',['{} tibialis anterior'],'up'),
('ekstensor',['{} longissimus thoracis','{} longissimus capitis','{} longissimus cervicis'],'down')]
CAP=dict(oblik=1700,gastroknemius=1300,pektoral=1400,trapezius=1300,deltoid=1100,gluteus=1500,soleus=1000,ekstensor=1500)
info={}
ml=[]
for name,els,ori in M:
    for S,sg in(('right',-1),('left',1)):
        q=[]
        for e in els:
            e=e.format(S); assert el[e],e
            for f in el[e]:
                nn,v,t=load(f,CAP.get(name,1150)); q.append(dict(n=nn,g=name,s=0,m=4 if 'tendon' in e else 3,v=v,f=t,S=S,ot=name))
        allv=np.concatenate([p['v'] for p in q]); c=allv.mean(0); _,_,vt=np.linalg.svd((allv-c)[::3],full_matrices=False); d=vt[0]
        sc=[PR,PL][S=='left'];R=S=='right'
        cr,hh,fo,th,sh,ft=(CR,HR,FR,PR,SR,KR) if R else (CL,HL,FL,PL,SL,KL)
        if name in('pektoral','trapezius'): d=np.array([sg*1.,(.35 if name=='pektoral' else .1),0]); d/=np.linalg.norm(d)
        if name=='gluteus': d=np.array([sg*.62,-.75,.1]);d/=np.linalg.norm(d)
        if name in('deltoid','oblik'): d=np.array([0.,-1,0])
        if ori=='up' and d[1]>0 or ori=='down' and d[1]<0 or ori=='med' and d[0]*sg<0: d=-d
        pr=(allv-c)@d; a,b=np.percentile(pr,1),np.percentile(pr,99); O=c+d*a; L=b-a; e2=vt[1] if abs(vt[1]@d)<.7 else vt[2]; e2=e2-d*(e2@d); e2/=np.linalg.norm(e2)
        w2=np.abs((allv-c)@e2).max()
        jt=lambda k:J[k,S]
        for p in q:
            v=p['v'];n=len(v); t=np.clip((v-O)@d/L,0,1); p['t']=t; p['u']=np.clip((v-c)@e2/w2*.5+.5,0,1)
            def sendi(jn,down,r): return sm(((v-jt(jn))@down)/(2*r)+.5)
            hd=jt('siku')-jt('bahu');hd/=np.linalg.norm(hd); fd=jt('tangan')-jt('siku');fd/=np.linalg.norm(fd)
            dn=np.array([0,-1.,0])
            A=np.zeros(n,int);Bb=np.zeros(n,int);w=np.zeros(n)
            def two(j1,j2):
                (a1,b1,w1),(a2,b2,w2_)=j1,j2; use=(w2_>0)&(w1>=.999)
                A[:]=np.where(use,a2,a1);Bb[:]=np.where(use,b2,b1);w[:]=np.where(use,w2_,w1)
            if name in('biseps','triseps'): two((cr,hh,sendi('bahu',hd,.03)),(hh,fo,sendi('siku',hd,.022)))
            elif name=='brakialis': A[:]=hh;Bb[:]=fo;w[:]=sendi('siku',hd,.022)
            elif name=='deltoid': A[:]=cr;Bb[:]=hh;w[:]=sm((t-.12)/.6)
            elif name=='pektoral': A[:]=THOR;Bb[:]=hh;w[:]=sm((t-.55)/.45)
            elif name=='trapezius':
                A[:]=THOR;Bb[:]=cr;w[:]=sm((t-.15)/.7)
                up=v[:,1]>J['leher',''][1]-.03; mw=(t<.35)&(v[:,1]>Yc7); Bb[mw]=HEAD; w[mw]=np.clip((v[mw,1]-Yc7)/(Ya-Yc7),0,1)
            elif name=='oblik': A[:]=PELV;Bb[:]=THOR;w[:]=np.clip((v[:,1]-Yl)/(Yt-Yl),0,1)
            elif name=='ekstensor':
                r=np.array([tulangbelakang(y) for y in v[:,1]]); A[:]=r[:,0];Bb[:]=r[:,1];w[:]=r[:,2]
            elif name=='iliopsoas': A[:]=PELV;Bb[:]=th;w[:]=sendi('pinggul',dn,.03)
            elif name=='gluteus': A[:]=PELV;Bb[:]=th;w[:]=sm((t-.35)/.6)
            elif name in('kuadriseps','hamstring'): two((PELV,th,sendi('pinggul',dn,.035)),(th,sh,sendi('lutut',dn,.03)))
            elif name=='gastroknemius': two((th,sh,sendi('lutut',dn,.025)),(sh,ft,sendi('buku',dn,.02)))
            elif name in('soleus','tibialis'): A[:]=sh;Bb[:]=ft;w[:]=sendi('buku',dn,.02)
            p.update(A=A,B=Bb,w=w,O=O.tolist(),D=(d*L).tolist())
        T=np.concatenate([p['t'] for p in q]);W=np.concatenate([np.stack([p['A'],p['B'],p['w']],1) for p in q])
        def titik(lo,hi):
            k=(T>=lo)&(T<=hi); i=np.where(k)[0]; c0=allv[i].mean(0); j=i[np.argmin(((allv[i]-c0)**2).sum(1))]; return dict(p=np.round(c0,4).tolist(),s=[int(W[j,0]),int(W[j,1]),round(float(W[j,2]),3)])
        info[f'{name}.{"R" if R else "L"}']=dict(o=titik(0,.07),i=titik(.93,1),m=titik(.42,.58))
        ml+=q
for p in ml: parts.append(p)
# ---- normal, AO, padat
Vs=[];off=0;scene_b=trimesh.util.concatenate([trimesh.Trimesh(p['v'],p['f'],process=False) for p in parts if p['m']<3]); scene_a=trimesh.util.concatenate([trimesh.Trimesh(p['v'],p['f'],process=False) for p in parts])
rng=np.random.default_rng(3);K=40;u=(np.arange(K)+.5)/K;ph=np.arange(K)*2.399963;loc=np.stack([np.sqrt(u)*np.cos(ph),np.sqrt(u)*np.sin(ph),np.sqrt(1-u)],1)
pos=[];nor=[];skin=[];ext=[];idx=[];meta=[]
for i,p in enumerate(parts):
    m=trimesh.Trimesh(p['v'],p['f'],process=False); N=np.array(m.vertex_normals); N[np.linalg.norm(N,axis=1)<.5]=[0,0,1]
    if m.is_watertight and m.volume<0: p['f']=p['f'][:,::-1];N=-N
    h=np.where(np.abs(N[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]]);T1=np.cross(h,N);T1/=np.linalg.norm(T1,axis=1,keepdims=True);T2=np.cross(N,T1)
    D=(T1[:,None]*loc[None,:,:1]+T2[:,None]*loc[None,:,1:2]+N[:,None]*loc[None,:,2:]).reshape(-1,3);Or=np.repeat(p['v']+N*.0012,K,0)
    sc=scene_b if p['m']<3 else scene_a
    lc,ri,_=sc.ray.intersects_location(Or,D,multiple_hits=False); dist=np.full(len(D),9.);dist[ri]=np.linalg.norm(lc-Or[ri],axis=1)
    ao=np.clip(dist/.12,0,1).reshape(-1,K).mean(1)
    n=len(p['v']); pos.append(p['v']);nor.append(N);skin.append(np.stack([p['A'],p['B'],np.round(p['w']*255),np.full(n,p['m'])],1)); ext.append(np.stack([np.round(ao*255),np.round(p['t']*255),np.round(p['u']*255),np.zeros(n)],1))
    idx.append(p['f']+off);off+=n
    c=mid(p['v']); e=dict(n=p['n'],g=p['g'],m=p['m'],c=np.round(c,4).tolist(),v=n)
    if p['m']>=3: e.update(O=np.round(p['O'],4).tolist(),D=np.round(p['D'],4).tolist(),S=p['S'][0].upper())
    else: e['s']=[int(p['A'][0]),int(p['B'][0]),round(float(p['w'][0]),3)]
    meta.append(e)
pos=np.concatenate(pos);lo=pos.min(0);hi=pos.max(0);pid=np.concatenate([np.full(e['v'],i) for i,e in enumerate(meta)])
Q=np.c_[np.round((pos-lo)/(hi-lo)*65535),pid].astype('<u2');N=np.c_[np.round(np.concatenate(nor)*127),np.zeros(len(pos))].astype('i1');S=np.concatenate(skin).astype('u1');E=np.concatenate(ext).astype('u1');I=np.concatenate(idx).astype('<u4')
raw=Q.tobytes()+N.tobytes()+S.tobytes()+E.tobytes()+I.tobytes()
open(f'{OUT}/rangka.bin.gz','wb').write(gzip.compress(raw,9))
js=dict(sumber='BodyParts3D 4.0, (c) The Database Center for Life Science, CC BY 4.0. Dipermudahkan, diberi berat sendi.',nv=len(pos),nt=len(I),lo=lo.tolist(),hi=hi.tolist(),sendi={(k[0]+('.'+k[1][0].upper() if k[1] else '')):np.round(v,4).tolist() for k,v in J.items()},paksi={k[0]+'.'+k[1][0].upper():np.round(v,4).tolist() for k,v in ax.items()},otot=info,bahagian=meta)
json.dump(js,open(f'{OUT}/rangka.json','w'),separators=(',',':'))
print('bucu',len(pos),'segi tiga',len(I),'bahagian',len(parts),'lo',lo,'hi',hi);print(js['sendi'],js['paksi']);print(json.dumps(info)[:1500])
print(collections.Counter(p['g'] for p in parts))
