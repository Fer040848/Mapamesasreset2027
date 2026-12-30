"""Baja de Poly Haven (CC0) lo que usa render_realista.py: plantas, objetos y suelos. Uso: python bajar_recursos.py"""
import json, os, urllib.request as u
from concurrent.futures import ThreadPoolExecutor
AQUI = os.path.dirname(os.path.abspath(__file__)); H = {"User-Agent": "asset-fetch/1.0"}
MODELOS = {"plantas": ["pachira_aquatica_01", "anthurium_botany_01", "calathea_orbifolia_01", "fern_02", "shrub_02"], "objetos": ["wooden_lantern_01", "wine_bottles_01"]}
TEXTURAS = {"rough_linen": "1k", "hessian_230": "1k", "wood_table_worn": "1k", "forest_leaves_03": "2k", "leaves_forest_ground": "2k", "park_dirt": "2k"}
MAPAS = {"Diffuse": "color", "Rough": "rugosidad", "nor_gl": "normal"}
api = lambda i: json.load(u.urlopen(u.Request(f"https://api.polyhaven.com/files/{i}", headers=H), timeout=30))
def baja(url, ruta):
    if os.path.exists(ruta): return
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    for intento in range(4):   # se escribe completo o no se escribe
        try: datos = u.urlopen(u.Request(url, headers=H), timeout=25).read(); break
        except OSError:
            if intento == 3: raise
    with open(ruta + ".tmp", "wb") as f: f.write(datos)
    os.replace(ruta + ".tmp", ruta)
tareas = []
for carpeta, ids in MODELOS.items():
    for i in ids:
        g = api(i)["gltf"]["1k"]["gltf"]; d = os.path.join(AQUI, carpeta, i)
        tareas.append((g["url"], os.path.join(d, i + ".gltf"))); tareas += [(v["url"], os.path.join(d, k)) for k, v in g["include"].items()]
for i, res in TEXTURAS.items():
    f = api(i)
    for k, n in MAPAS.items(): tareas.append((f[k][res]["jpg"]["url"], os.path.join(AQUI, "texturas", i, n + ".jpg")))
with ThreadPoolExecutor(8) as e: list(e.map(lambda t: baja(*t), tareas))
print(len(tareas), "archivos")
