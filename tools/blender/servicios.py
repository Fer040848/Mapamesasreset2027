"""Carpa del greenroom y baños del backstage de RESET 2027, a medida del plano (carpa 6 × 4 m, 4 cabinas de 1.15 m).

Los usa render_realista.py y, exportados, los cinco estilos web:
  blender -b --factory-startup --python servicios.py -- public/models/servicios.glb [vista_previa.png]
FerchX · ferchx.com · IG @ferchx_bhdp
"""
import math, os, sys
import bpy
from mathutils import Matrix, Vector

CARPA = dict(x=5.0, y=49.8, ancho=6.0, fondo=4.0, alero=2.4, punta=4.25)
BANOS = [(-2.905, 39.595), (-2.905, 40.955), (-2.905, 42.30), (-2.905, 43.655)]
TAU = math.tau


def _mat(nombre, color, rug, metal=0.0, emision=0.0, tela=False, transluz=0.0):
    m = bpy.data.materials.get(nombre)
    if m: return m
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); sal = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rug; b.inputs["Metallic"].default_value = metal
    if emision: b.inputs["Emission Color"].default_value = (*color, 1); b.inputs["Emission Strength"].default_value = emision
    if tela:   # trama de lino: dos ondas cruzadas y arrugas suaves
        co = nt.nodes.new("ShaderNodeTexCoord"); suma = None
        for eje in ("X", "Z"):
            w = nt.nodes.new("ShaderNodeTexWave"); w.bands_direction = eje; w.inputs["Scale"].default_value = 60; w.inputs["Distortion"].default_value = 1.2
            nt.links.new(co.outputs["Object"], w.inputs["Vector"])
            if suma is None: suma = w.outputs[1]
            else: s = nt.nodes.new("ShaderNodeMath"); nt.links.new(suma, s.inputs[0]); nt.links.new(w.outputs[1], s.inputs[1]); suma = s.outputs[0]
        r = nt.nodes.new("ShaderNodeTexNoise"); r.inputs["Scale"].default_value = 2.4; r.inputs["Detail"].default_value = 6; nt.links.new(co.outputs["Object"], r.inputs["Vector"])
        b1 = nt.nodes.new("ShaderNodeBump"); b1.inputs["Strength"].default_value = 0.25; b1.inputs["Distance"].default_value = 0.004; nt.links.new(suma, b1.inputs["Height"])
        b2 = nt.nodes.new("ShaderNodeBump"); b2.inputs["Strength"].default_value = 0.35; b2.inputs["Distance"].default_value = 0.06; nt.links.new(r.outputs[0], b2.inputs["Height"]); nt.links.new(b1.outputs[0], b2.inputs["Normal"])
        nt.links.new(b2.outputs[0], b.inputs["Normal"])
    if transluz:
        t = nt.nodes.new("ShaderNodeBsdfTranslucent"); t.inputs[0].default_value = (*color, 1); mx = nt.nodes.new("ShaderNodeMixShader"); mx.inputs[0].default_value = transluz
        nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(t.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], sal.inputs["Surface"])
    return m


def materiales():
    return dict(
        lona=_mat("carpa_lona", (0.74, 0.66, 0.52), 0.92, tela=True, transluz=0.38), poste=_mat("carpa_poste", (0.20, 0.105, 0.05), 0.62), cuerda=_mat("carpa_cuerda", (0.42, 0.31, 0.18), 0.95),
        foco=_mat("carpa_foco", (1.0, 0.62, 0.28), 0.5, emision=7), tapete=_mat("carpa_tapete", (0.30, 0.15, 0.08), 1.0),
        cuerpo=_mat("bano_cuerpo", (0.035, 0.075, 0.05), 0.42), puerta=_mat("bano_puerta", (0.05, 0.105, 0.07), 0.38), techo=_mat("bano_techo", (0.78, 0.80, 0.74), 0.45, transluz=0.4),
        base=_mat("bano_base", (0.02, 0.022, 0.02), 0.7), metal=_mat("bano_metal", (0.62, 0.62, 0.60), 0.3, 1.0), libre=_mat("bano_libre", (0.30, 0.9, 0.42), 0.5, emision=2.5), signo=_mat("bano_signo", (0.93, 0.95, 0.88), 0.5, emision=0.9))


def _malla(nombre, v, f, mat, suave=True, mw=None):
    me = bpy.data.meshes.new(nombre); me.from_pydata([tuple(p) for p in v], [], f); me.materials.append(mat)
    if mw: me.transform(mw)
    me.polygons.foreach_set("use_smooth", [suave] * len(me.polygons)); me.update()
    o = bpy.data.objects.new(nombre, me); bpy.context.scene.collection.objects.link(o); return o


def _caja(n, dim, pos, mat, mw, bisel=0.012, rot=None):
    x, y, z = (d / 2 for d in dim); v = [Vector((sx * x, sy * y, sz * z)) for sz in (-1, 1) for sy in (-1, 1) for sx in (-1, 1)]
    if rot: v = [rot @ p for p in v]
    o = _malla(n, [p + Vector(pos) for p in v], [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], mat, True, mw)
    if bisel: b = o.modifiers.new("b", "BEVEL"); b.width = min(bisel, min(dim) * 0.45); b.segments = 2; b.harden_normals = True
    return o


def _tubo(n, puntos, r, mat, mw=None, lados=10):
    v, f = [], []; m = len(puntos); P = [Vector(p) for p in puntos]
    for i, p in enumerate(P):
        d = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).normalized(); a = d.orthogonal().normalized(); b = d.cross(a); rr = r[i] if isinstance(r, (list, tuple)) else r
        v += [p + (a * math.cos(TAU * k / lados) + b * math.sin(TAU * k / lados)) * rr for k in range(lados)]
    for i in range(m - 1): f += [(i * lados + k, i * lados + (k + 1) % lados, (i + 1) * lados + (k + 1) % lados, (i + 1) * lados + k) for k in range(lados)]
    f += [tuple(range(lados))[::-1], tuple(range((m - 1) * lados, m * lados))]
    return _malla(n, v, f, mat, True, mw)


def _perimetro(w, d, s):
    """Punto y normal exterior a la distancia s del rectángulo, desde la esquina del frente izquierdo y en sentido antihorario."""
    lados = [(Vector((-w, -d)), Vector((1, 0)), 2 * w), (Vector((w, -d)), Vector((0, 1)), 2 * d), (Vector((w, d)), Vector((-1, 0)), 2 * w), (Vector((-w, d)), Vector((0, -1)), 2 * d)]
    s %= 4 * (w + d)
    for p, t, L in lados:
        if s <= L: return p + t * s, Vector((t.y, -t.x))
        s -= L


def carpa(M):
    c = CARPA; w, d, H, T = c["ancho"] / 2, c["fondo"] / 2, c["alero"], c["punta"]; mw = Matrix.Translation((c["x"], c["y"], 0)); O = []
    # Techo tensado: cae en curva desde la punta y se tiende entre postes.
    N = 44; v = []
    for j in range(N + 1):
        for i in range(N + 1):
            a, b = 2 * i / N - 1, 2 * j / N - 1; r = max(abs(a), abs(b)); r2 = min(1.0, math.hypot(a, b)); q = r * 0.62 + r2 * 0.38 if r < 1 else 1
            z = H + (T - H) * (1 - q) ** 1.75
            borde = 1 - min(abs(a), abs(b)) ** 2 if r > 0.999 else 0
            z -= 0.10 * (1 - min(abs(a), abs(b)) ** 2) * r ** 5
            z += 0.018 * math.exp(-((abs(a) - abs(b)) * 14) ** 2) * (1 - r * 0.6)
            v.append((a * (w + 0.16 - 0.10 * borde), b * (d + 0.16 - 0.10 * borde), z))
    f = [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(N) for i in range(N)]
    O.append(_malla("carpa_techo", v, f, M["lona"], True, mw))
    # Faldón ondulado en el alero.
    n = 320; L = 4 * (w + d); v = []
    for k in range(n + 1):
        s = L * k / n; p, nn = _perimetro(w, d, s); o = 0.02 * math.sin(s * 11)
        a, b = p.x / w, p.y / d; m = min(1, min(abs(a), abs(b))) ** 2; sale = 0.16 - 0.10 * (1 - m); z = H - 0.10 * (1 - m)   # misma orilla que el techo
        for t in (0.0, 0.5, 1.0): v.append((a * (w + sale) + nn.x * o * t, b * (d + sale) + nn.y * o * t, z + 0.004 - t * (0.20 + 0.07 * abs(math.sin(s * math.pi / 0.8)))))
    O.append(_malla("carpa_faldon", v, [(k * 3 + t, (k + 1) * 3 + t, (k + 1) * 3 + t + 1, k * 3 + t + 1) for k in range(n) for t in range(2)], M["lona"], True, mw))
    # Paredes de tela en pliegues: tres lados cerrados y dos cortinas recogidas al frente.
    def cortina(s0, s1, recoge=0.0, hacia=1):
        nn_, m = max(24, int((s1 - s0) * 30)), 14; v = []
        for k in range(nn_ + 1):
            u = k / nn_
            for t in range(m + 1):
                h = t / m; junta = recoge * math.exp(-((h - 0.56) / 0.2) ** 2) + recoge * 0.45 * max(0, h - 0.56)
                uu = u * (1 - junta) if hacia > 0 else 1 - (1 - u) * (1 - junta); s = s0 + (s1 - s0) * uu; p, nn = _perimetro(w, d, s)
                on = (0.055 + 0.03 * h) * math.sin((s0 + (s1 - s0) * u) * 15 + 0.7 * math.sin(h * 3 + u * 9)) * (0.35 + 0.65 * h)
                v.append((p.x + nn.x * on, p.y + nn.y * on, (H + 0.02) * (1 - h) + 0.015))
        O.append(_malla("carpa_pared", v, [(k * (m + 1) + t, (k + 1) * (m + 1) + t, (k + 1) * (m + 1) + t + 1, k * (m + 1) + t + 1) for k in range(nn_) for t in range(m)], M["lona"], True, mw))
    A, B = 2 * w, 2 * d
    cortina(A, A + B); cortina(A + B, 2 * A + B); cortina(2 * A + B, 2 * A + 2 * B); cortina(0, 1.5, 0.62, 1); cortina(A - 1.5, A, 0.62, -1)
    for x in (-w + 0.30, w - 0.30): O.append(_tubo("carpa_amarre", [(x + 0.32 * math.cos(q), -d + 0.12 * math.sin(q), 1.06) for q in [TAU * k / 20 for k in range(21)]], 0.016, M["cuerda"], mw, 6))
    # Postes de madera, tensores y estacas.
    for sx in (-1, 1):
        for sy in (-1, 1):
            O.append(_tubo("carpa_poste", [(sx * (w - 0.03), sy * (d - 0.03), z) for z in (0, 0.8, 1.7, H + 0.06)], [0.05, 0.047, 0.044, 0.04], M["poste"], mw))
            for ex, ey in ((sx * 1.05, sy * 0.35), (sx * 0.35, sy * 1.05)):
                fin = Vector((sx * w + ex, sy * d + ey, 0.05)); O.append(_tubo("carpa_tensor", [(sx * (w + 0.05), sy * (d + 0.05), H - 0.02), fin], 0.009, M["cuerda"], mw, 5)); O.append(_tubo("carpa_estaca", [fin + Vector((0, 0, 0.12)), fin - Vector((ex * 0.05, ey * 0.05, 0.05))], 0.018, M["poste"], mw, 6))
    O.append(_tubo("carpa_mastil", [(0, 0, 0), (0, 0, T + 0.10)], 0.05, M["poste"], mw)); O.append(_tubo("carpa_remate", [(0, 0, T - 0.10), (0, 0, T + 0.02), (0, 0, T + 0.16)], [0.13, 0.085, 0.03], M["poste"], mw, 14))
    O.append(_caja("carpa_tapete", (4.6, 2.8, 0.02), (0, 0, 0.012), M["tapete"], mw, 0.004))
    for k in range(13):   # guirnalda de focos bajo el alero del frente
        x = -w + 0.1 + (2 * w - 0.2) * k / 12; z = H - 0.24 - 0.12 * math.sin(math.pi * ((k % 4) / 4)); bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.034, location=(c["x"] + x, c["y"] - d - 0.2, z)); o = bpy.context.object; o.name = "carpa_foco"; o.data.name = "carpa_foco"; o.data.materials.append(M["foco"]); O.append(o)
    O.append(_tubo("carpa_cable", [(-w + 0.1 + (2 * w - 0.2) * k / 48, -d - 0.2, H - 0.2 - 0.12 * abs(math.sin(math.pi * k / 16))) for k in range(49)], 0.006, M["base"], mw, 5))
    return O


def bano(M, x, y, giro=math.pi / 2):
    """Cabina portátil de evento con la puerta hacia −y local; `giro` la voltea hacia las mesas."""
    mw = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(giro, 4, "Z"); O = []; C = lambda n, dim, pos, m, b=0.012, rot=None: O.append(_caja(n, dim, pos, M[m], mw, b, rot))
    for s in (-0.40, 0.40): C("bano_patin", (0.12, 1.12, 0.09), (s, 0, 0.045), "base")
    C("bano_piso", (1.10, 1.10, 0.09), (0, 0, 0.135), "base")
    for sx in (-1, 1):
        for sy in (-1, 1): C("bano_esquina", (0.10, 0.10, 1.90), (sx * 0.49, sy * 0.49, 1.13), "cuerpo", 0.035)
    C("bano_fondo", (0.94, 0.05, 1.88), (0, 0.475, 1.12), "cuerpo")
    for s in (-1, 1):   # costados con tablero hundido, nervaduras y rejillas
        C("bano_costado", (0.04, 0.94, 1.88), (s * 0.475, 0, 1.12), "cuerpo")
        C("bano_tablero", (0.03, 0.74, 0.62), (s * 0.500, 0, 0.58), "puerta", 0.014); C("bano_tablero", (0.03, 0.74, 0.62), (s * 0.500, 0, 1.28), "puerta", 0.014)
        for k in range(6): C("bano_rejilla", (0.03, 0.66, 0.022), (s * 0.505, 0, 1.70 + k * 0.045), "base", 0.004, Matrix.Rotation(s * 0.6, 3, "Y"))
    C("bano_marco", (0.13, 0.06, 1.86), (-0.435, -0.485, 1.11), "cuerpo", 0.02); C("bano_marco", (0.13, 0.06, 1.86), (0.435, -0.485, 1.11), "cuerpo", 0.02); C("bano_marco", (0.94, 0.06, 0.12), (0, -0.485, 2.0), "cuerpo", 0.02)
    C("bano_puerta", (0.74, 0.04, 1.72), (0, -0.500, 1.06), "puerta", 0.015)
    for z, a in ((0.52, 0.48), (1.36, 0.80)): C("bano_relieve", (0.54, 0.03, a), (0, -0.520, z), "puerta", 0.014)
    for z in (0.40, 1.06, 1.72): C("bano_bisagra", (0.035, 0.035, 0.13), (-0.385, -0.525, z), "metal", 0.008)
    C("bano_manija", (0.03, 0.035, 0.20), (0.315, -0.555, 1.06), "metal", 0.012)
    for z in (0.98, 1.14): C("bano_manija", (0.022, 0.04, 0.022), (0.315, -0.535, z), "metal", 0.005)
    O.append(_tubo("bano_libre", [(0.315, -0.52, 1.25), (0.315, -0.531, 1.25)], 0.028, M["libre"], mw, 16))
    # Pictograma: dos figuras y la línea que las separa.
    for px in (-0.09, 0.09):
        O.append(_tubo("bano_signo", [(px, -0.533, 1.60), (px, -0.540, 1.60)], 0.026, M["signo"], mw, 16)); C("bano_signo", (0.055, 0.008, 0.13), (px, -0.537, 1.495), "signo", 0.012)
    C("bano_signo", (0.008, 0.008, 0.25), (0, -0.537, 1.525), "signo", 0)
    # Techo abovedado translúcido, faldón y chimenea.
    n = 20; v = []; sec = [(-0.60 + 1.20 * k / n, 0.235 * math.sin(math.pi * k / n) ** 0.72) for k in range(n + 1)]
    for yy, e in ((-0.60, 0.93), (-0.57, 1.0), (0.57, 1.0), (0.60, 0.93)): v += [(px * (0.985 if e < 1 else 1), yy, 2.09 + h * e) for px, h in sec]
    f = [(r * (n + 1) + k, r * (n + 1) + k + 1, (r + 1) * (n + 1) + k + 1, (r + 1) * (n + 1) + k) for r in range(3) for k in range(n)]; f += [tuple(range(n + 1))[::-1], tuple(range(3 * (n + 1), 4 * (n + 1)))]
    O.append(_malla("bano_techo", v, f, M["techo"], True, mw)); C("bano_alero", (1.20, 1.20, 0.055), (0, 0, 2.075), "techo", 0.02)
    O.append(_tubo("bano_chimenea", [(-0.36, 0.40, 2.1), (-0.36, 0.40, 2.52)], 0.045, M["base"], mw, 12)); O.append(_tubo("bano_chimenea", [(-0.36, 0.40, 2.52), (-0.36, 0.40, 2.56)], [0.07, 0.05], M["base"], mw, 12))
    return O


def sala():
    """Sala tipo con centro en el origen; la web la repite en las 8 mesas y le pone el color de su tarifa."""
    M = {k: _mat("sala_" + k, c, 0.9) for k, c in dict(sofa=(0.62, 0.52, 0.38), cojin=(0.7, 0.1, 0.03), madera=(0.16, 0.07, 0.025), vela=(1, 0.6, 0.25), metal=(0.8, 0.78, 0.74), tapete=(0.24, 0.17, 0.11)).items()}; I = Matrix.Identity(4); O = []
    def c(dim, pos, m, b, rot=None):
        o = _caja("sala", dim, pos, M[m], I, b, rot); o.modifiers["b"].segments = 3; O.append(o)
    R = lambda a, e: Matrix.Rotation(a, 3, e)
    c((2.7, 3.3, 0.02), (0, 0, 0.012), "tapete", 0.004)
    for s in (-1, 1):
        y = s * 0.9; c((1.9, 0.82, 0.24), (0, y, 0.17), "sofa", 0.06); c((1.9, 0.24, 0.62), (0, y + s * 0.32, 0.42), "sofa", 0.09)
        for l in (-1, 1): c((0.2, 0.82, 0.46), (l * 0.88, y, 0.31), "sofa", 0.08); c((0.76, 0.6, 0.17), (l * 0.39, y - s * 0.08, 0.37), "sofa", 0.07); c((0.72, 0.18, 0.4), (l * 0.39, y + s * 0.15, 0.62), "cojin", 0.085, R(s * -0.22, "X"))
        c((0.42, 0.15, 0.4), (0.6 * s, y - s * 0.02, 0.62), "cojin", 0.07, R(0.35, "Z") @ R(s * -0.35, "X"))
    c((0.8, 0.8, 0.07), (0, 0, 0.4), "madera", 0.015); c((0.6, 0.6, 0.34), (0, 0, 0.19), "madera", 0.02)
    O.append(_tubo("sala", [(0.14, 0.12, 0.435), (0.14, 0.12, 0.635)], [0.1, 0.125], M["metal"], None, 18)); O.append(_tubo("sala", [(0.15, 0.12, 0.6), (0.15, 0.12, 0.76), (0.15, 0.12, 0.86)], [0.04, 0.036, 0.014], M["madera"], None, 12))
    for dx, dy, h in ((-0.2, -0.15, 0.13), (-0.27, 0.02, 0.09), (-0.12, -0.27, 0.08)): O.append(_tubo("sala", [(dx, dy, 0.435), (dx, dy, 0.435 + h)], 0.032, M["vela"], None, 12))
    return O


def construir():
    M = materiales(); O = carpa(M)
    for x, y in BANOS: O += bano(M, x, y)
    return O


def unir(objs):
    """Una malla por material: menos piezas para la web."""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); grupos = {}
    for o in objs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); n = bpy.data.objects.new("s", me); bpy.context.scene.collection.objects.link(n); grupos.setdefault(me.materials[0].name, []).append(n)
    for o in objs: bpy.data.objects.remove(o)
    fin = []
    for nombre, g in grupos.items():
        with bpy.context.temp_override(active_object=g[0], selected_editable_objects=g, object=g[0], selected_objects=g): bpy.ops.object.join()
        g[0].name = nombre; fin.append(g[0])
    return fin


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:]
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    fin = unir(construir()) + unir(sala()); print("I triángulos", sum(len(p.vertices) - 2 for o in fin for p in o.data.polygons))
    for o in bpy.data.objects: o.select_set(o in fin)
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(args[0]), export_format="GLB", use_selection=True, export_yup=True, export_texcoords=False, export_materials="EXPORT", export_animations=False)
    if len(args) > 1:
        s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.samples = 40; s.cycles.use_denoising = True; p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "OPTIX"; p.get_devices()
        for q in p.devices: q.use = q.type == "OPTIX"
        s.cycles.device = "GPU"; W = bpy.data.worlds.new("w"); s.world = W; W.use_nodes = True; next(n for n in W.node_tree.nodes if n.type == "BACKGROUND").inputs[0].default_value = (0.05, 0.075, 0.07, 1)
        bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 45, 0)); bpy.context.object.data.materials.append(_mat("p", (0.1, 0.07, 0.045), 1))
        def L(t, pos, e, c, **k):
            d = bpy.data.lights.new("l", t); d.energy = e; d.color = c; [setattr(d, a, b) for a, b in k.items()]; o = bpy.data.objects.new("l", d); s.collection.objects.link(o); o.location = pos
        L("POINT", (5, 49.6, 2.0), 160, (1, .62, .32), shadow_soft_size=.3); L("AREA", (3, 41, 9), 500, (1, .85, .7), size=5); [L("POINT", (x + .1, y, 2.0), 5, (1, .85, .65), shadow_soft_size=.1) for x, y in BANOS]
        cd = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", cd); s.collection.objects.link(cam); s.camera = cam; s.render.resolution_x, s.render.resolution_y = 900, 640
        for i, (pos, a, l) in enumerate((((7.5, 38, 3.6), (4.6, 49.5, 1.6), 38), ((2.4, 39.4, 2.3), (-2.8, 41.8, 1.2), 34))):
            cam.location = pos; cd.lens = l; cam.rotation_euler = (Vector(a) - Vector(pos)).to_track_quat("-Z", "Y").to_euler(); s.render.filepath = args[1].replace(".png", f"{i}.png"); bpy.ops.render.render(write_still=True)
