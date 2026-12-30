"""Renders del tema «Ultrarrealista» del mapa de mesas de RESET 2027.

Parte de la escena Cycles del evento (reset2027_v3_opcionP4.blend) SIN modificarla: viste las 8 mesas, despeja la vegetación que
tapa la cámara y exporta (a) la órbita aérea y (b) una vista panorámica sentada en cada mesa.

  blender -b <escena.blend> --python render_realista.py -- orbita|asiento <salida> [--desde N --hasta N] [--prueba]

Las constantes ORBITA y ASIENTO tienen que coincidir con src/themes/ultra/camera.ts.
FerchX · ferchx.com · IG @ferchx_bhdp
"""
import argparse, math, os, random, sys, time
import bpy
from mathutils import Vector, noise

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import muebles, servicios

ORBITA = dict(objetivo=(8.0, 38.6, 0.4), radio=29.0, altura=19.0, az0=26.0, az1=84.0, cuadros=41, lente_v=36.0, w=1600, h=1200)
ASIENTO = dict(altura=1.35, atras=1.15, lon=100.0, lat_min=-38.0, lat_max=52.0, w=4000, h=1800)
MESAS = {"B1": (1, 37.7, "oro"), "B2": (7, 37.7, "oro"), "B3": (13, 37.7, "plata"), "B4": (4, 41.4, "plata"), "B5": (10, 41.4, "plata"),
         "B6": (16, 41.4, "plata"), "B7": (7, 45.1, "bronce"), "B8": (13, 45.1, "bronce")}
PAR_BACKSTAGE = [(-1.2, 36.2), (15.0, 35.4), (-1.2, 39.9), (17.4, 40.2), (-1.2, 43.5), (17.4, 43.8), (-1.2, 47.1), (17.4, 47.1)]  # layout final, 15-dic

ap = argparse.ArgumentParser()
ap.add_argument("modo", choices=["orbita", "asiento"]); ap.add_argument("salida")
ap.add_argument("--desde", type=int, default=0); ap.add_argument("--hasta", type=int, default=999); ap.add_argument("--prueba", action="store_true")
A = ap.parse_args(sys.argv[sys.argv.index("--") + 1:])
scene = bpy.context.scene
random.seed(2027)


def material(nombre, color, rug=0.8, metal=0.0, emision=0.0, tela=False, trans=0.0):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rug; b.inputs["Metallic"].default_value = metal
    if emision:
        b.inputs["Emission Color"].default_value = (*color, 1); b.inputs["Emission Strength"].default_value = emision
    if trans:
        b.inputs["Transmission Weight"].default_value = trans
    if tela:
        ruido = nt.nodes.new("ShaderNodeTexNoise"); ruido.inputs["Scale"].default_value = 260; ruido.inputs["Detail"].default_value = 4
        rel = nt.nodes.new("ShaderNodeBump"); rel.inputs["Strength"].default_value = 0.35; rel.inputs["Distance"].default_value = 0.004
        nt.links.new(ruido.outputs[0], rel.inputs["Height"]); nt.links.new(rel.outputs["Normal"], b.inputs["Normal"])
        b.inputs["Sheen Weight"].default_value = 0.35
    return m


def luz(tipo, pos, energia, color, **k):
    d = bpy.data.lights.new("lounge_luz", tipo); d.energy = energia; d.color = color
    for a, v in k.items(): setattr(d, a, v)
    o = bpy.data.objects.new("lounge_luz", d); scene.collection.objects.link(o); o.location = pos
    return o


def vestir_mesas():
    for o in bpy.data.objects:
        if o.name.startswith(("sofa_B", "mesa_B", "luz_mesa")): o.hide_render = True
    t = muebles.Taller()
    for mx, my, zona in MESAS.values():
        t.sala(mx, my, zona)
        for s in (-1, 1): luz("AREA", (mx + s * 1.2, my, 3.4), 9, (1.0, 0.66, 0.38), size=0.9)   # guirnalda cálida, fuera de cuadro
    for x, y in PAR_BACKSTAGE:   # PAR LED del layout final, en cálido, de piso hacia el follaje
        hacia = Vector((7 - x, 0.0, 0)).normalized() * -0.35 + Vector((0, 0, 1))
        o = luz("SPOT", (x, y, 0.3), 520, (1.0, 0.38, 0.22) if y < 41 else (0.1, 0.75, 0.85), spot_size=math.radians(50), spot_blend=0.7, shadow_soft_size=0.08)
        o.rotation_mode = "QUATERNION"; o.rotation_quaternion = hacia.to_track_quat("-Z", "Y")


def suelos():
    """Tierra compactada en el backstage y agua de cenote: así las velas mandan y el agua se lee como agua."""
    tierra = muebles.textura("tierra_backstage", "park_dirt", 0.42, brillo=0.62, mundo=True, relieve=2.2); nt = tierra.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); piso = b.inputs["Base Color"].links[0].from_socket; geo = next(n for n in nt.nodes if n.type == "NEW_GEOMETRY")
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (0.5,) * 3; nt.links.new(geo.outputs["Position"], mp.inputs[0])
    hojas = nt.nodes.new("ShaderNodeTexImage"); hojas.projection = "BOX"; hojas.image = bpy.data.images.load(os.path.join(muebles.AQUI, "texturas", "forest_leaves_03", "color.jpg"), check_existing=True); nt.links.new(mp.outputs[0], hojas.inputs[0])
    r = nt.nodes.new("ShaderNodeTexNoise"); r.inputs["Scale"].default_value = 0.55; r.inputs["Detail"].default_value = 8; nt.links.new(geo.outputs["Position"], r.inputs["Vector"])
    m = nt.nodes.new("ShaderNodeValToRGB"); m.color_ramp.elements[0].position = 0.50; m.color_ramp.elements[1].position = 0.64; nt.links.new(r.outputs[0], m.inputs[0])
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; e = [k for k in mx.inputs if k.type == "RGBA"]; nt.links.new(m.outputs[0], mx.inputs[0]); nt.links.new(piso, e[0]); nt.links.new(hojas.outputs[0], e[1]); nt.links.new(next(k for k in mx.outputs if k.type == "RGBA"), b.inputs["Base Color"])
    agua = material("agua_back", (0.0, 0.10, 0.12), 0.05, tela=False)
    ab = next(n for n in agua.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); ab.inputs["Emission Color"].default_value = (0.0, 0.42, 0.46, 1); ab.inputs["Emission Strength"].default_value = 0.03
    nt = agua.node_tree; co = nt.nodes.new("ShaderNodeNewGeometry"); on = nt.nodes.new("ShaderNodeTexNoise"); on.inputs["Scale"].default_value = 0.55; on.inputs["Detail"].default_value = 3; on.inputs["Distortion"].default_value = 0.5
    bu = nt.nodes.new("ShaderNodeBump"); bu.inputs["Strength"].default_value = 0.35; bu.inputs["Distance"].default_value = 0.08
    ra = nt.nodes.new("ShaderNodeValToRGB"); ra.color_ramp.elements[0].position = 0.25; ra.color_ramp.elements[0].color = (0.0, 0.10, 0.09, 1); ra.color_ramp.elements[1].position = 0.8; ra.color_ramp.elements[1].color = (0.02, 0.40, 0.36, 1)
    nt.links.new(co.outputs["Position"], on.inputs["Vector"]); nt.links.new(on.outputs[0], bu.inputs["Height"]); nt.links.new(bu.outputs[0], ab.inputs["Normal"]); nt.links.new(on.outputs[0], ra.inputs[0]); nt.links.new(ra.outputs[0], ab.inputs["Emission Color"])
    for nombre, mat in (("piso_backstage", tierra), ("cenote_back", agua)):
        o = bpy.data.objects[nombre]; o.data.materials.clear(); o.data.materials.append(mat)


def hojarasca():
    """Hojas sueltas de verdad (una malla con miles de hojas) sobre tierra oscura, en lugar de la textura moteada."""
    import numpy as np
    base = muebles.textura("tierra_selva", "forest_leaves_03", 0.45, brillo=0.7, mundo=True, relieve=2)
    for o in bpy.data.objects:
        if o.type == "MESH":
            for i, m in enumerate(o.data.materials):
                if m and m.name == "suelo_hojarasca": o.data.materials[i] = base
    rng = np.random.default_rng(2027)
    x = rng.uniform(-22, 40, 260000); y = rng.uniform(18, 68, 260000)
    dentro = (x > -3.7) & (x < 17.8) & (y > 35.4) & (y < 52.4); pista = (y < 34.6) & (x > 1.5) & (x < 12.5); agua = (x > 17.7) & (x < 24.1) & (y > 29.4) & (y < 36.9)
    sobra = pista | agua | (dentro & (rng.random(260000) > 0.035))
    x, y = x[~sobra], y[~sobra]; n = len(x)
    ang = rng.uniform(0, 2 * np.pi, n); largo = rng.uniform(0.022, 0.06, n); ancho = largo * rng.uniform(0.3, 0.5, n); alza = rng.uniform(0.0, 0.018, (n, 4))
    ux, uy = np.cos(ang), np.sin(ang); z = rng.uniform(0.008, 0.016, n)
    v = np.empty((n, 4, 3))
    for k, (a, b) in enumerate(((-1, 0), (0, -1), (1, 0), (0, 1))):
        v[:, k, 0] = x + ux * largo * a - uy * ancho * b; v[:, k, 1] = y + uy * largo * a + ux * ancho * b; v[:, k, 2] = z + alza[:, k]
    me = bpy.data.meshes.new("hojas_suelo"); me.from_pydata(v.reshape(-1, 3).tolist(), [], np.arange(n * 4).reshape(-1, 4).tolist())
    for i, c in enumerate(((0.12, 0.062, 0.024), (0.07, 0.036, 0.016), (0.17, 0.105, 0.04), (0.05, 0.055, 0.02))): me.materials.append(material(f"hoja_seca{i}", c, 0.75))
    me.polygons.foreach_set("material_index", rng.integers(0, 4, n).astype(np.int32)); me.update()
    scene.collection.objects.link(bpy.data.objects.new("hojas_suelo", me))


def poner_servicios():
    """Cambia los volúmenes de la carpa y los baños por los modelos detallados de servicios.py."""
    for o in bpy.data.objects:
        p = o.matrix_world.translation
        if o.type == "MESH":   # techo viejo: su origen no está sobre la carpa, así que se busca por volumen
            q = [o.matrix_world @ Vector(k) for k in o.bound_box]
            if min(k.z for k in q) > 2 and all(1.2 < k.x < 8.8 and 47 < k.y < 52.6 for k in q): o.hide_render = True
        if o.type == "MESH" and (o.name.startswith(("bano_backstage", "greenroom")) or (o.name.startswith("pata_carpa") and 1.5 < p.x < 8.5 and 47.3 < p.y < 52.4)): o.hide_render = True
        if o.type == "LIGHT":
            if 1.5 < p.x < 8.5 and 47.3 < p.y < 52.2: o.data.energy *= 0.30; o.data.color = (1.0, 0.62, 0.32)
            if -4.5 < p.x < -1.6 and 38.5 < p.y < 45 and not o.name.startswith("luz_mesa"): o.data.energy *= 0.05
    servicios.construir()
    for x, y in servicios.BANOS: luz("POINT", (x + 0.05, y, 2.02), 2.2, (1.0, 0.85, 0.62), shadow_soft_size=0.1); luz("SPOT", (x + 1.7, y, 2.9), 26, (1.0, 0.72, 0.45), spot_size=1.0, spot_blend=0.8, shadow_soft_size=0.15).rotation_euler = (Vector((x, y, 1.1)) - Vector((x + 1.7, y, 2.9))).to_track_quat("-Z", "Y").to_euler()


def selva():
    """Plantas tropicales de Poly Haven (CC0): islas bajas entre salas y selva cerrada alrededor. No tapan ninguna mesa."""
    base = os.path.join(os.path.dirname(os.path.abspath(__file__)), "plantas"); grupos = {}
    for carpeta in sorted(os.listdir(base)):
        antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(base, carpeta, carpeta + ".gltf"))
        for o in set(bpy.data.objects) - antes:
            if o.type == "MESH": grupos.setdefault(carpeta + "_" + o.name.split(".")[0][-1], []).append(o)
            o.hide_render = True
    clave = lambda *p: [k for k in sorted(grupos) if k.startswith(p)]
    bajas, medias, altas = clave("fern", "calathea_orbifolia_01_a", "calathea_orbifolia_01_b", "anthurium_botany_01_a", "anthurium_botany_01_b"), clave("anthurium_botany_01_a", "anthurium_botany_01_b", "pachira_aquatica_01_c", "calathea_orbifolia_01_a"), clave("pachira_aquatica_01_a", "pachira_aquatica_01_d", "pachira_aquatica_01_c", "shrub")
    rnd = random.Random(5); col = bpy.data.collections.new("selva_baja"); scene.collection.children.link(col); n = 0
    def planta(k, x, y, alto):
        nonlocal n; g = grupos[k]; e = alto / max(o.dimensions.z for o in g); rot = rnd.uniform(0, math.tau)
        for o in g: c = bpy.data.objects.new("planta", o.data); c.location = (x, y, 0); c.scale = (e,) * 3; c.rotation_mode = "XYZ"; c.rotation_euler = (0, 0, rot); col.objects.link(c); n += 1
    ISLAS = [(4, 37.7), (10, 37.7), (16.2, 37.9), (1, 41.4), (7, 41.4), (13, 41.4), (4, 45.0), (10, 45.1), (16.3, 45.1), (0.4, 45.3)]
    for x, y in ISLAS:
        planta(rnd.choice(altas[:3]), x, y, rnd.uniform(1.15, 1.5))
        for _ in range(3): planta(rnd.choice(medias), x + rnd.uniform(-0.42, 0.42), y + rnd.uniform(-0.6, 0.6), rnd.uniform(0.6, 0.85))
        for _ in range(7): a = rnd.uniform(0, math.tau); planta(rnd.choice(bajas), x + math.cos(a) * 0.62, y + math.sin(a) * 0.85, rnd.uniform(0.34, 0.55))
        luz("SPOT", (x + 0.3, y + 0.9, 0.12), 34, (1.0, 0.66, 0.36), spot_size=2.0, spot_blend=1, shadow_soft_size=0.05).rotation_euler = (math.radians(150), 0, 0)
    for _ in range(1500):   # orilla de la selva, más alta conforme se aleja de las salas
        x, y = rnd.uniform(-14, 31), rnd.uniform(35.6, 64)
        dentro = -4.3 < x < 17.9 and y < 47.6 or 0.2 < x < 9.8 and 45 < y < 53.2
        if dentro or (17.7 < x < 24.2 and 29.2 < y < 37.1) or (x < -4 and y < 38.5) or (7.5 < x < 10.5 and y < 50): continue
        d = max(x - 17.9, y - 47.6, -4.3 - x, 0.0) if not (y < 47.6 and x > 17.9) else x - 17.9
        planta(rnd.choice(bajas + medias if d < 1.4 or rnd.random() < 0.55 else altas), x, y, min(2.3, rnd.uniform(0.45, 0.8) + d * rnd.uniform(0.05, 0.22)))
    for x, y in ((19.5, 40), (19.8, 45), (15.5, 49.5), (12, 50.5), (22, 51), (18, 55), (9.5, 57)):
        luz("SPOT", (x, y, 0.15), 130, (0.55, 1.0, 0.62) if int(x) % 2 else (1.0, 0.7, 0.4), spot_size=2.3, spot_blend=1, shadow_soft_size=0.1).rotation_euler = (math.radians(165), 0, rnd.uniform(0, 6))
    print("I plantas", n, flush=True)


def orilla():
    """El agua queda rodeada de piedra caliza y helechos en vez de un brocal liso; caminos y pista con suelo fotografiado."""
    for o in bpy.data.objects:
        if o.type != "MESH" or o.name == "cenote_back": continue
        q = [o.matrix_world @ Vector(k) for k in o.bound_box]
        if all(17.2 < k.x < 24.6 and 28.9 < k.y < 37.4 and k.z < 1.3 for k in q): o.hide_render = True
        for i, m in enumerate(o.data.materials):
            if m and m.name in ("grava_caliza", "sascab"): o.data.materials[i] = muebles.textura("grava_foto", "park_dirt", 0.6, brillo=0.8, mundo=True, relieve=2.2)
    bpy.data.objects["pista_grava"].hide_render = True   # la grava clara se leía azul bajo la luna: ahí sigue la hojarasca de la selva
    piedra = muebles.textura("piedra_caliza", "park_dirt", 1.1, brillo=1.25, relieve=3); rnd = random.Random(9); moldes = []
    for k in range(6):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=0.5); o = bpy.context.object; o.hide_render = True; me = o.data; f = Vector((rnd.uniform(0, 90), k * 7, 3))
        for v in me.vertices: n = v.co.normalized(); v.co = n * (0.42 + 0.16 * noise.noise(n * 1.3 + f) + 0.07 * noise.noise(n * 3.4 + f) + 0.02 * noise.noise(n * 11 + f))
        me.materials.append(piedra); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); moldes.append(me)
    q = bpy.data.objects["cenote_back"]; borde = [q.matrix_world @ v.co for v in q.data.vertices]; c = sum(borde, Vector()) / len(borde); borde.sort(key=lambda p: math.atan2(p.y - c.y, p.x - c.x))
    for a, b in zip(borde, borde[1:] + borde[:1]):
        n = max(2, int((b - a).length / 0.34))
        for i in range(n):
            for fila, (fuera, e0, e1) in enumerate(((0.02, 0.55, 1.0), (0.42, 0.35, 0.8))):
                p = a.lerp(b, (i + rnd.random() * 0.6) / n); p += (p - c).normalized() * (fuera + rnd.uniform(-0.12, 0.12)); e = rnd.uniform(e0, e1)
                o = bpy.data.objects.new("piedra", rnd.choice(moldes)); scene.collection.objects.link(o); o.location = (p.x, p.y, -0.04); o.scale = (e, e * rnd.uniform(0.7, 1.1), e * rnd.uniform(0.35, 0.6)); o.rotation_euler = (0, 0, rnd.uniform(0, 6.28))


def desvanecer_humo():
    """La densidad baja a cero hacia los bordes de la caja: el humo ya no termina en una línea recta."""
    nt = bpy.data.materials["humo_vol"].node_tree
    vol = next(n for n in nt.nodes if n.type in ("PRINCIPLED_VOLUME", "VOLUME_SCATTER")); d = vol.inputs["Density"]
    co = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(co.outputs["Generated"], sep.inputs[0])
    def op(tipo, a, b):
        n = nt.nodes.new("ShaderNodeMath"); n.operation = tipo
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: nt.links.new(v, n.inputs[i])
        return n.outputs[0]
    previo = d.links[0].from_socket if d.is_linked else d.default_value
    tope = lambda v: op("MINIMUM", v, 1.0)
    w = tope(op("MULTIPLY", op("SUBTRACT", 1.0, sep.outputs[2]), 1.6))
    for eje in (0, 1): e = op("MULTIPLY", sep.outputs[eje], op("SUBTRACT", 1.0, sep.outputs[eje])); w = op("MULTIPLY", w, tope(op("MULTIPLY", e, 9.0)))
    nt.links.new(op("MULTIPLY", op("MULTIPLY", previo, w), 1.0 if A.modo == "orbita" else 0.35), d)


def ocultar(cond):
    n = 0
    for o in bpy.data.collections["vegetacion"].objects:
        p = o.matrix_world.translation
        if not o.hide_render and cond(p.x, p.y, p.z + max(o.dimensions.z, 0.3), o.name): o.hide_render = True; n += 1
    print("I ocultos", n, flush=True)


def corredor(x, y, alto, _):   # la vista de las mesas a la cabina queda libre de follaje
    return (0.5 < x < 13.5 and 32.6 < y < 36.4) or (-4 < x < 17.6 and 35.5 < y < 52.5 and (alto > 1.5 or (-1.9 < x < 16.4 and y < 47.6) or (1 < x < 9 and y < 52.2)))


def pos_orbita(i):
    q = ORBITA; az = math.radians(q["az0"] + (q["az1"] - q["az0"]) * i / (q["cuadros"] - 1)); c = q["objetivo"]
    return Vector((c[0] + math.sin(az) * q["radio"], c[1] + math.cos(az) * q["radio"], q["altura"]))


def recorte(x, y, alto, _):   # corte de maqueta: fuera lo que cruza la línea cámara–mesas
    c = ORBITA["objetivo"]; dx, dy = x - c[0], y - c[1]; d = math.hypot(dx, dy); az = math.degrees(math.atan2(dx, dy))
    return ORBITA["az0"] - 32 < az < ORBITA["az1"] + 26 and d < ORBITA["radio"] + 8 and alto > max(0.0, (d - 13.5) * ORBITA["altura"] / ORBITA["radio"] * 0.8)


def frente_escenario(x, y, alto, _):   # la pirámide se ve durante todo el giro
    return alto > 1.2 and 7.5 < x < 19 and 27 < y < 36.5


def preparar():
    pref = bpy.context.preferences.addons["cycles"].preferences
    pref.compute_device_type = "OPTIX"; pref.get_devices()
    gpu = [d for d in pref.devices if d.type == "OPTIX"]
    for d in pref.devices: d.use = d.type == "OPTIX"
    c = scene.cycles; c.device = "GPU" if gpu else "CPU"  # sin GPU (VM) cae a CPU, misma calidad c.use_adaptive_sampling = True; c.adaptive_threshold = 0.04 if A.modo == "orbita" else 0.02; c.use_denoising = True
    c.samples = int(os.environ.get("RENDER_SAMPLES", 32 if A.prueba else (72 if A.modo == "orbita" else 120)))
    if os.environ.get("RENDER_THRESHOLD"): c.adaptive_threshold = float(os.environ["RENDER_THRESHOLD"])
    c.max_bounces = 6; c.volume_bounces = 0
    if not gpu:  # CPU (VM sin GPU): mismos encuadres, rebotes recortados para que el render sea viable
        c.diffuse_bounces = c.glossy_bounces = c.transmission_bounces = 2; c.transparent_max_bounces = 4
        c.use_fast_gi = True; c.ao_bounces_render = 1; c.caustics_reflective = c.caustics_refractive = False
        c.blur_glossy = 2.0; c.sample_clamp_indirect = 3.0
    scene.render.compositor_device = "CPU" if not gpu else "GPU"; scene.render.use_persistent_data = True; scene.render.resolution_percentage = 100; scene.render.use_motion_blur = False
    scene.view_settings.exposure = 2.3 if A.modo == "orbita" else 1.8
    im = scene.render.image_settings; im.file_format = "WEBP"; im.quality = 82
    cam = scene.camera; cam.constraints.clear(); cam.parent = None; cam.rotation_mode = "QUATERNION"; cam.data.dof.use_dof = False; cam.data.shift_x = cam.data.shift_y = 0
    return cam


def render(nombre, w, h):
    ruta = os.path.join(A.salida, nombre + ".webp")
    k = 0.45 if A.prueba else 1
    scene.render.resolution_x, scene.render.resolution_y = int(w * k), int(h * k); scene.render.filepath = ruta
    t = time.time(); bpy.ops.render.render(write_still=True); print("I", nombre, round(time.time() - t, 1), "s", flush=True)


os.makedirs(A.salida, exist_ok=True)
A.salida = os.path.abspath(A.salida)
vestir_mesas(); suelos(); hojarasca(); orilla(); poner_servicios(); selva(); desvanecer_humo(); ocultar(corredor); cam = preparar()
for o in bpy.data.objects:
    if o.name.startswith("laser_techo"): o.hide_render = True   # en foto fija un plano de láser parece un techo
if A.modo == "orbita":
    ocultar(recorte); ocultar(frente_escenario); q = ORBITA
    h = bpy.data.objects["humo"]; h.location = (4.5, 13.5, 6); h.scale = (h.scale.x * 25 / 32, h.scale.y * 39 / 46, h.scale.z)   # sin borde de humo a la vista
    cam.data.type = "PERSP"; cam.data.sensor_fit = "VERTICAL"; cam.data.angle_y = math.radians(q["lente_v"])
    indices = [17] if A.prueba else [i for i in range(q["cuadros"]) if A.desde <= i <= A.hasta]
    for i in indices:
        cam.location = pos_orbita(i); cam.rotation_quaternion = (Vector(q["objetivo"]) - cam.location).to_track_quat("-Z", "Y")
        render(f"orbita-{i:02d}", q["w"], q["h"])
else:
    q = ASIENTO; d = cam.data; d.type = "PANO"
    dest = d if hasattr(d, "panorama_type") else d.cycles
    dest.panorama_type = "EQUIRECTANGULAR"; dest.longitude_min = -math.radians(q["lon"]); dest.longitude_max = math.radians(q["lon"])
    dest.latitude_min = math.radians(q["lat_min"]); dest.latitude_max = math.radians(q["lat_max"])
    ids = list(MESAS); ids = ids[4:5] if A.prueba else [m for i, m in enumerate(ids) if A.desde <= i <= A.hasta]
    for m in ids:   # sentado en el sofá del fondo, mirando a la cabina
        x, y, _ = MESAS[m]; cam.location = (x, y + q["atras"], q["altura"])
        cam.rotation_quaternion = Vector((7.0 - x, 29.8 - cam.location.y, 0)).to_track_quat("-Z", "Y")
        render(f"asiento-{m}", q["w"], q["h"])
