"""Salas del backstage: camas bajas de madera SIN cojines (quitado 29-dic-2026 por Fernando), mesa de madera, linterna, vino y velas.

  blender -b --factory-startup --python muebles.py -- cojines                  simula la tela y guarda objetos/cojines.blend
  blender -b --factory-startup --python muebles.py -- vista <salida.png>       vista de prueba de una sala por zona
FerchX · ferchx.com · IG @ferchx_bhdp
"""
import math, os, random, sys
import bpy
from mathutils import Euler, Matrix, Vector

AQUI = os.path.dirname(os.path.abspath(__file__)); TELAS = os.path.join(AQUI, "objetos", "cojines.blend")
# nombre: (ancho, fondo, grueso, presión, encogimiento)
COJINES = {"asiento": (0.94, 0.80, 0.15, 0.55, -0.02), "respaldo": (0.92, 0.48, 0.10, 0.9, -0.03), "cuadrado": (0.52, 0.52, 0.035, 1.5, -0.04), "rollo": (0.62, 0.36, 0.035, 1.9, -0.04)}

ALTO = {"asiento": 0.19, "respaldo": 0.18, "cuadrado": 0.17, "rollo": 0.16}   # grueso final, en metros


def simular():
    s = bpy.context.scene; bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete()
    for i, (n, (w, d, t, pres, enc)) in enumerate(COJINES.items()):
        paso = 0.0165; nx, ny, nz = int(w / paso), int(d / paso), max(1, int(t / paso)); idx = {}; v = []; f = []; r = random.Random(i)
        def p(a, b, c):
            if (a, b, c) not in idx:
                idx[(a, b, c)] = len(v); v.append((w * (a / nx - .5) + r.uniform(-1, 1) * .0012, d * (b / ny - .5) + r.uniform(-1, 1) * .0012, t * (c / nz - .5) + r.uniform(-1, 1) * .0012))
            return idx[(a, b, c)]
        for a in range(nx):
            for b in range(ny): f += [(p(a, b, 0), p(a, b + 1, 0), p(a + 1, b + 1, 0), p(a + 1, b, 0)), (p(a, b, nz), p(a + 1, b, nz), p(a + 1, b + 1, nz), p(a, b + 1, nz))]
            for c in range(nz): f += [(p(a, 0, c), p(a + 1, 0, c), p(a + 1, 0, c + 1), p(a, 0, c + 1)), (p(a, ny, c), p(a, ny, c + 1), p(a + 1, ny, c + 1), p(a + 1, ny, c))]
        for b in range(ny):
            for c in range(nz): f += [(p(0, b, c), p(0, b, c + 1), p(0, b + 1, c + 1), p(0, b + 1, c)), (p(nx, b, c), p(nx, b + 1, c), p(nx, b + 1, c + 1), p(nx, b, c + 1))]
        me = bpy.data.meshes.new(n); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new(n, me); s.collection.objects.link(o); o.location.x = i * 3
        m = o.modifiers.new("tela", "CLOTH"); q = m.settings; q.quality = 8; q.mass = 0.25; q.use_pressure = True; q.uniform_pressure_force = pres; q.shrink_min = enc
        q.tension_stiffness = q.compression_stiffness = 18; q.shear_stiffness = 6; q.bending_stiffness = 0.12; q.air_damping = 4; q.effector_weights.gravity = 0; m.collision_settings.use_collision = False
        m.point_cache.frame_end = 45
    for k in range(1, 46): s.frame_set(k)
    dep = bpy.context.evaluated_depsgraph_get(); fin = set()
    for n, (w, d, *_ ) in COJINES.items():
        me = bpy.data.meshes.new_from_object(bpy.data.objects[n].evaluated_get(dep)); me.name = "tela_" + n
        xs = [q.co.x for q in me.vertices]; ys = [q.co.y for q in me.vertices]; zs = [q.co.z for q in me.vertices]; c = Vector(((max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2, (max(zs) + min(zs)) / 2))
        me.transform(Matrix.Diagonal((1, 1, ALTO[n] / (max(zs) - min(zs)), 1)) @ Matrix.Translation(-c)); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); fin.add(me)
        print("I", n, [round(max(a) - min(a), 3) for a in (xs, ys, zs)], flush=True)
    os.makedirs(os.path.dirname(TELAS), exist_ok=True); bpy.data.libraries.write(TELAS, fin, fake_user=True, compress=True)


def textura(nombre, carpeta, escala, tinte=None, mezcla=1.0, brillo=1.0, mundo=False, rug=None, relieve=1.0, sheen=0.0):
    """Material PBR fotografiado, proyectado en cubo con medidas reales (escala = repeticiones por metro)."""
    m = bpy.data.materials.get(nombre)
    if m: return m
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); L = nt.links.new
    co = nt.nodes.new("ShaderNodeNewGeometry" if mundo else "ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (escala,) * 3; L(co.outputs["Position" if mundo else "Object"], mp.inputs[0])
    def img(archivo, datos):
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.join(AQUI, "texturas", carpeta, archivo + ".jpg"), check_existing=True); t.projection = "BOX"; t.projection_blend = 0.25
        if datos: t.image.colorspace_settings.name = "Non-Color"
        L(mp.outputs[0], t.inputs[0]); return t.outputs[0]
    col = img("color", False)
    if tinte:   # conserva la trama y cambia el color de la tela
        g = nt.nodes.new("ShaderNodeRGBToBW"); L(col, g.inputs[0]); mul = nt.nodes.new("ShaderNodeVectorMath"); mul.operation = "SCALE"; mul.inputs[0].default_value = [c * brillo for c in tinte]; L(g.outputs[0], mul.inputs["Scale"]); col = mul.outputs[0]
    elif brillo != 1:
        mul = nt.nodes.new("ShaderNodeVectorMath"); mul.operation = "SCALE"; mul.inputs["Scale"].default_value = brillo; L(col, mul.inputs[0]); col = mul.outputs[0]
    L(col, b.inputs["Base Color"])
    if rug is None: L(img("rugosidad", True), b.inputs["Roughness"])
    else: b.inputs["Roughness"].default_value = rug
    if relieve:
        n = nt.nodes.new("ShaderNodeRGBToBW"); L(col, n.inputs[0]); bu = nt.nodes.new("ShaderNodeBump"); bu.inputs["Strength"].default_value = 0.5 * relieve; bu.inputs["Distance"].default_value = 0.012 / escala; L(n.outputs[0], bu.inputs["Height"]); L(bu.outputs[0], b.inputs["Normal"])
    b.inputs["Sheen Weight"].default_value = sheen
    return m


def simple(nombre, color, rug, metal=0.0, emision=0.0, trans=0.0):
    m = bpy.data.materials.get(nombre)
    if m: return m
    m = bpy.data.materials.new(nombre); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rug; b.inputs["Metallic"].default_value = metal; b.inputs["Transmission Weight"].default_value = trans
    if emision: b.inputs["Emission Color"].default_value = (*color, 1); b.inputs["Emission Strength"].default_value = emision
    return m


TINTE = {"oro": (0.045, 0.043, 0.042), "plata": (0.30, 0.036, 0.012), "bronce": (0.004, 0.085, 0.115)}


class Taller:
    def __init__(s):
        s.col = bpy.data.collections.new("salas"); bpy.context.scene.collection.children.link(s.col); s.r = random.Random(27)
        with bpy.data.libraries.load(TELAS) as (a, b): b.meshes = list(a.meshes)
        s.tela = {m.name[5:]: m for m in b.meshes}; s.piezas = {}
        s.lino = textura("lino", "rough_linen", 2.2, (1.0, 0.86, 0.66), brillo=0.80, rug=0.95, sheen=0.25)
        s.madera = textura("madera_sala", "wood_table_worn", 0.9, brillo=1.15, rug=0.55); s.tapete = textura("tapete", "hessian_230", 1.6, brillo=0.42, rug=1.0, relieve=2)
        s.color = {t: textura("cojin_" + t, "rough_linen", 3.0, c, brillo=1.9, rug=0.95, sheen=0.2) for t, c in TINTE.items()}
        s.cera = simple("cera", (0.86, 0.66, 0.40), 0.5); s.flama = simple("flama", (1.0, 0.50, 0.13), 0.5, emision=55); s.cristal = simple("cristal", (1, 1, 1), 0.02, trans=1.0); s.vino = simple("vino", (0.16, 0.006, 0.012), 0.05, trans=0.5)
        s.obj = {k: s.cargar(k) for k in ("wooden_lantern_01", "wine_bottles_01")}

    def cargar(s, k):
        antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(AQUI, "objetos", k, k + ".gltf")); L = []
        for o in set(bpy.data.objects) - antes:
            if o.type == "MESH": L.append((o.data, o.matrix_world.copy(), o.name))
            o.hide_render = True
        if k == "wooden_lantern_01":   # vidrio iluminado por la vela de adentro
            for me, _, _ in L:
                for i, mt in enumerate(me.materials):
                    if mt and "glass" in mt.name: me.materials[i] = simple("vidrio_linterna", (1.0, 0.42, 0.11), 0.3, emision=0.55)
        return sorted(L, key=lambda q: q[2])

    def pon(s, me, mat, M, sub=False):
        if mat and (not me.materials or me.materials[0] != mat):
            k = (me.name, mat.name)
            if k not in s.piezas: s.piezas[k] = me.copy(); s.piezas[k].materials.clear(); s.piezas[k].materials.append(mat)
            me = s.piezas[k]
        o = bpy.data.objects.new("sala", me); s.col.objects.link(o); o.matrix_world = M
        if sub: q = o.modifiers.new("s", "SUBSURF"); q.levels = q.render_levels = 1
        return o

    def tabla(s, M, dim, pos, mat=None, bisel=0.008):   # el lado largo queda en X: ahí corre la veta
        rot = Matrix.Identity(4); d = list(dim); e = max(range(3), key=lambda i: d[i])
        if e == 1: rot = Matrix.Rotation(math.pi / 2, 4, "Z"); d = [d[1], d[0], d[2]]
        if e == 2: rot = Matrix.Rotation(-math.pi / 2, 4, "Y"); d = [d[2], d[1], d[0]]
        x, y, z = (k / 2 for k in d); off = Vector((s.r.uniform(-3, 3), s.r.uniform(-3, 3), 0))
        me = bpy.data.meshes.new("tabla"); me.from_pydata([Vector((a * x, b * y, c * z)) + off for c in (-1, 1) for b in (-1, 1) for a in (-1, 1)], [], [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]); me.materials.append(mat or s.madera)
        o = s.pon(me, None, M @ Matrix.Translation(pos) @ rot @ Matrix.Translation(-off)); q = o.modifiers.new("b", "BEVEL"); q.width = bisel; q.segments = 2; return o

    def torno(s, M, perfil, mat, lados=32):   # sólido de revolución
        v = [(r * math.cos(math.tau * k / lados), r * math.sin(math.tau * k / lados), z) for r, z in perfil for k in range(lados)]
        f = [(i * lados + k, i * lados + (k + 1) % lados, (i + 1) * lados + (k + 1) % lados, (i + 1) * lados + k) for i in range(len(perfil) - 1) for k in range(lados)] + [tuple(range(lados))[::-1], tuple(range((len(perfil) - 1) * lados, len(perfil) * lados))]
        me = bpy.data.meshes.new("torno"); me.from_pydata(v, [], f); me.polygons.foreach_set("use_smooth", [len(q.vertices) == 4 for q in me.polygons]); return s.pon(me, mat, M)

    def cojin(s, M, n, mat, pos, rot=(0, 0, 0), esc=(1, 1, 1)):
        g = (1 if s.r.random() < .5 else -1, 1 if s.r.random() < .5 else -1)   # se voltea para que las arrugas no se repitan
        giro = Matrix.Rotation(math.pi if g[0] < 0 else 0, 4, "Z") @ Matrix.Rotation(math.pi if g[1] < 0 else 0, 4, "X")
        return s.pon(s.tela[n], mat, M @ Matrix.Translation(pos) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*esc, 1)) @ giro, True)

    def cama(s, M, tier):   # frente hacia −Y local
        L, F = 2.06, 0.94
        for sx in (-1, 1):
            for y in (-F / 2 + 0.05, F / 2 - 0.05): s.tabla(M, (0.085, 0.085, 0.62 if y > 0 else 0.50), (sx * (L / 2 - 0.045), y, 0.31 if y > 0 else 0.25))
            s.tabla(M, (0.10, F, 0.04), (sx * (L / 2 - 0.045), 0, 0.515))   # descansabrazos
            s.tabla(M, (0.03, F - 0.16, 0.07), (sx * (L / 2 - 0.045), 0, 0.36))
        for y in (-F / 2 + 0.045, F / 2 - 0.045): s.tabla(M, (L - 0.12, 0.04, 0.11), (0, y, 0.185))
        for k in range(7): s.tabla(M, (L - 0.14, 0.095, 0.022), (0, -F / 2 + 0.12 + k * 0.117, 0.235))
        s.tabla(M, (L, 0.05, 0.075), (0, F / 2 - 0.045, 0.635))
        for k in range(13): s.tabla(M, (0.045, 0.018, 0.37), (-L / 2 + 0.16 + k * (L - 0.32) / 12, F / 2 - 0.045, 0.42))
        # Sin cojines: Fernando pidió quitarlos el 29-dic-2026; no se colocan asiento/respaldo/cuadrado/rollo.

    def vela(s, M, x, y, z, h, r=0.032):
        T = M @ Matrix.Translation((x, y, z)); s.torno(T, [(r, 0), (r, h), (r * .86, h + .002), (r * .8, h - .008), (.002, h - .012)], s.cera)
        s.torno(T @ Matrix.Translation((0, 0, h + .002)), [(.001, 0), (.0065, .008), (.0075, .015), (.004, .028), (.0005, .042)], s.flama, 12)

    def copa(s, M, x, y, z):
        T = M @ Matrix.Translation((x, y, z)); s.torno(T, [(.033, 0), (.033, .002), (.006, .005), (.0035, .012), (.0035, .085), (.012, .095), (.034, .12), (.038, .15), (.030, .195), (.0288, .195), (.0365, .15), (.0325, .122), (.004, .0985)], s.cristal, 28)
        s.torno(T @ Matrix.Translation((0, 0, .1)), [(.002, 0), (.031, .023), (.0355, .042), (.001, .0425)], s.vino, 28)

    def sala(s, x, y, tier):
        r = s.r; C = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(r.uniform(-.03, .03), 4, "Z"); s.tabla(C, (2.75, 3.4, 0.012), (0, 0, 0.012), s.tapete, 0.004)
        s.cama(C @ Matrix.Translation((0, 1.12, 0.012)), tier); s.cama(C @ Matrix.Translation((0, -1.12, 0.012)) @ Matrix.Rotation(math.pi, 4, "Z"), tier)
        for sx in (-1, 1):   # mesa de tablones
            for sy in (-1, 1): s.tabla(C, (0.08, 0.08, 0.33), (sx * .46, sy * .24, 0.18))
            s.tabla(C, (0.05, 0.56, 0.06), (sx * .46, 0, 0.31))
        for k in range(5): s.tabla(C, (1.15, 0.128, 0.042), (r.uniform(-.008, .008), -.264 + k * .132, 0.362))
        z = 0.384
        for me, M, _ in s.obj["wooden_lantern_01"]: s.pon(me, None, C @ Matrix.Translation((-.40, .12, z)) @ Matrix.Rotation(.5, 4, "Z") @ Matrix.Scale(.72, 4) @ M)
        bot = s.obj["wine_bottles_01"]; me, M, _ = bot[r.randrange(len(bot))]; q = M.copy(); q.translation = (0, 0, M.translation.z); s.pon(me, None, C @ Matrix.Translation((.24, .13, z)) @ q)
        for vx, vy, h in ((.02, -.02, .13), (-.08, -.10, .085), (.09, -.13, .06)): s.vela(C, vx, vy, z, h)
        for vx, vy in ((.44, -.19), (.40, .20), (-.30, -.20), (-.17, .21)): s.copa(C, vx + r.uniform(-.02, .02), vy, z)
        for px, py, pz, e, rad in ((.01, -.06, z + .20, 4.2, .02), (-.40, .12, z + .17, 3.0, .03)): s.luz("POINT", C @ Vector((px, py, pz)), e, (1.0, .50, .18), shadow_soft_size=rad)
        for sx in (-1, 1):   # linternas de piso en las esquinas
            for me, M, _ in s.obj["wooden_lantern_01"]: s.pon(me, None, C @ Matrix.Translation((sx * 1.24, -sx * .36, .02)) @ Matrix.Rotation(sx, 4, "Z") @ M)
            s.vela(C, sx * 1.24, -sx * .36, .10, .12); s.luz("POINT", C @ Vector((sx * 1.24, -sx * .36, .27)), 5, (1.0, .50, .18), shadow_soft_size=.03)

    def luz(s, tipo, pos, energia, color, **k):
        d = bpy.data.lights.new("sala_luz", tipo); d.energy = energia; d.color = color
        for a, v in k.items(): setattr(d, a, v)
        o = bpy.data.objects.new("sala_luz", d); s.col.objects.link(o); o.location = pos; return o


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:]
    if args[0] == "cojines": simular()
    else:
        sc = bpy.context.scene; bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete(); t = Taller()
        for i, z in enumerate(("oro", "plata", "bronce")): t.sala(i * 3.4 - 3.4, 0, z)
        bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.data.materials.append(textura("suelo", "park_dirt", .5, brillo=.5, mundo=True))
        t.luz("AREA", (0, 3, 6), 90, (.6, .75, 1), size=6)
        bpy.context.preferences.addons["cycles"].preferences.compute_device_type = "OPTIX"; pf = bpy.context.preferences.addons["cycles"].preferences; pf.get_devices()
        for d in pf.devices: d.use = d.type == "OPTIX"
        sc.render.engine = "CYCLES"; sc.cycles.device = "GPU"; sc.cycles.samples = 64; sc.view_settings.exposure = 1.6; sc.world.node_tree.nodes["Background"].inputs[1].default_value = .02
        c = bpy.data.objects.new("c", bpy.data.cameras.new("c")); sc.collection.objects.link(c); sc.camera = c; c.location = (3.0, -5.4, 2.3); c.rotation_euler = (Vector((-.3, 0, .3)) - c.location).to_track_quat("-Z", "Y").to_euler(); c.data.lens = 32
        sc.render.resolution_x, sc.render.resolution_y = 1400, 800; sc.render.filepath = args[1]; bpy.ops.render.render(write_still=True)
