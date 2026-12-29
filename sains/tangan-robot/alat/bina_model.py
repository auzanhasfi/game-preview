"""Bina model/tangan.bin.gz + tangan.json daripada fail ORCA Hand.
Sumber: orcahand_description v2 (MIT) dan orcahand_hardware 05_Spools (CC BY 4.0).
Guna: python bina_model.py <orcahand_description> <folder kili stl> <folder keluar>
"""
import sys, json, gzip, re, math
import numpy as np, trimesh, fast_simplification as fs
import xml.etree.ElementTree as ET
from pathlib import Path
SRC, KILI, OUT = map(Path, sys.argv[1:4])
HAD = {'R-Carpals.stl': 11000, 'TopTower-Model.stl': 9000, 'R-Carpals_Skin.stl': 4500, 'T-TP-R.stl': 3000, 'R-T-AP.stl': 2600, 'I-AP-R.stl': 3000, 'M-AP.stl': 3000, 'P-AP.stl': 3000,
       'BaseSpool.stl': 5000, 'SpoolCover.stl': 5000, 'ForeArmStructure-Model.stl': 900}
buf, bahagian = bytearray(), {}

def pecah(v, f, had=32):
    """Bahagi bucu di tepi tajam supaya lorekan kekal bersih."""
    t = trimesh.Trimesh(v, f, process=False); n, luas = t.face_normals, t.area_faces
    peta = [[] for _ in range(len(v))]
    for i, tri in enumerate(t.faces):
        for k, q in enumerate(tri): peta[q].append((i, k))
    V, N, F, c = [], [], t.faces.copy(), math.cos(math.radians(had))
    for q, L in enumerate(peta):
        sisa = list(L)
        while sisa:
            asas = max(sisa, key=lambda a: luas[a[0]])[0]
            g = [a for a in sisa if n[a[0]] @ n[asas] > c] or [sisa[0]]
            s = sum(n[a[0]] * luas[a[0]] for a in g); N.append(s / (np.linalg.norm(s) + 1e-12))
            for i, k in g: F[i, k] = len(V)
            V.append(v[q]); ambil = set(g); sisa = [a for a in sisa if a not in ambil]
    return np.array(V), np.array(N), F

def tulis(a):
    while len(buf) % 4: buf.append(0)
    o = len(buf); buf.extend(a.tobytes()); return o

def tambah(nama, fail):
    if nama in bahagian: return
    m = trimesh.load(fail); m.merge_vertices(); v, f = np.asarray(m.vertices, np.float32), np.asarray(m.faces, np.uint32); had = HAD.get(Path(fail).name, 2400)
    if len(f) > had: v, f = fs.simplify(v, f, target_count=had, agg=4)
    m = trimesh.Trimesh(v, f); m.update_faces(m.nondegenerate_faces()); m.remove_unreferenced_vertices(); v, n, f = pecah(np.asarray(m.vertices), np.asarray(m.faces))
    lo, hi = v.min(0), v.max(0); skala = float((hi - lo).max()) / 65535
    p = np.round((v - lo) / skala).astype(np.uint16); assert len(v) < 65536
    pp = np.zeros((len(v), 4), np.uint16); pp[:, :3] = p; nn = np.zeros((len(v), 4), np.int8); nn[:, :3] = np.round(n * 127)
    bahagian[nama] = dict(n=len(v), t=len(f), p=tulis(pp), nm=tulis(nn), i=tulis(f.astype(np.uint16)), lo=[round(float(x), 4) for x in lo], s=skala)

r = ET.parse(SRC / 'v2/models/urdf/orcahand_right.urdf').getroot(); vek = lambda s: [round(float(x), 7) for x in s.split()]
sendi, badan = [], {}
for j in r.findall('joint'):
    o, a, l = j.find('origin'), j.find('axis'), j.find('limit')
    d = dict(n=j.get('name')[6:], ibu=j.find('parent').get('link')[6:], anak=j.find('child').get('link')[6:], xyz=vek(o.get('xyz')), rpy=vek(o.get('rpy')))
    if a is not None: d.update(ax=vek(a.get('xyz')), had=[round(float(l.get('lower')), 5), round(float(l.get('upper')), 5)])
    sendi.append(d)
for l in r.findall('link'):
    V = []
    for v in l.findall('visual'):
        g = v.find('geometry/mesh'); fail = g.get('filename').split('/')[-1]; nama = Path(fail).stem; tambah(nama, SRC / 'v2/models/assets/right' / fail)
        V.append(dict(m=nama, xyz=vek(v.find('origin').get('xyz')), kulit='kin' in fail))
    mass = l.find('inertial/mass'); badan[l.get('name')[6:]] = dict(v=V, kg=float(mass.get('value')) if mass is not None else 0)
for f in ('BaseSpool', 'Ratchet', 'SpoolCover', 'SpoolTensioner'): tambah(f, KILI / (f + '.stl'))
(OUT / 'tangan.bin.gz').write_bytes(gzip.compress(bytes(buf), 9, mtime=0)); (OUT / 'tangan.json').write_text(json.dumps(dict(sendi=sendi, badan=badan, mesh=bahagian), separators=(',', ':')))
print(len(bahagian), 'mesh', sum(b['t'] for b in bahagian.values()), 'segi tiga', sum(b['n'] for b in bahagian.values()), 'bucu', (OUT / 'tangan.bin.gz').stat().st_size, 'bait'); print(sum(b['kg'] for b in badan.values()), 'kg')
