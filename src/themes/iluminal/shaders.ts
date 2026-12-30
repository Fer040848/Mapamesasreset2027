/** Fondo del tema: la seda verde de los flyers y, al elegir una mesa, el agua del cenote que sube y la cubre. */
export const backdropVertex = 'varying vec2 vP; uniform float uAspect; void main(){ vP = vec2(position.x * uAspect, position.y); gl_Position = vec4(position.xy, 1., 1.); }';
export const backdropFragment = `
varying vec2 vP; uniform float uTime, uDive, uAspect, uTurn;
float fold(vec2 p){
  p = p * 1.45 + vec2(uTurn, 0.); float t = uTime * .06;
  float a = sin(p.x * 1.15 + 1.5 * sin(p.y * .85 + t) + .5 * sin(p.y * 1.9 - t * 1.3));
  float b = sin(p.x * .62 - p.y * .9 + 1.1 * sin(p.x * .7 + t * .8) + 2.);
  return a * .85 + b * .7;
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
vec3 silk(vec2 p){
  float e = .02, h = fold(p); vec3 n = normalize(vec3((h - fold(p + vec2(e, 0.))) / e * .55, (h - fold(p + vec2(0., e))) / e * .55, 1.));
  float d = dot(n, normalize(vec3(-.5, .55, .67)));
  // La sombra más honda se queda en un verde claro: así la tinta siempre supera 7:1 encima.
  vec3 c = mix(vec3(.555, .695, .475), vec3(.80, .89, .71), smoothstep(.12, .78, d)); c = mix(c, vec3(.97, 1., .93), smoothstep(.76, .97, d));
  return c;
}
float caustic(vec2 p){ float t = uTime * .22, s = 0.; for (int i = 0; i < 3; i++){ p += vec2(sin(p.y * 1.7 + t + float(i) * 2.1), cos(p.x * 1.5 - t * .8 + float(i))) * .42; s += pow(1. - abs(sin(p.x + p.y * .6)), 9.); } return s; }
vec3 deep(vec2 p){
  float y = p.y * .5 + .5; vec3 c = mix(vec3(.008, .03, .02), vec3(.05, .165, .115), smoothstep(0., 1.1, y));
  c += vec3(.20, .42, .27) * caustic(p * 1.3) * .16 * smoothstep(.05, 1., y);
  vec2 q = p * 3.2; q.y -= uTime * .35; vec2 id = floor(q), f = fract(q) - .5; float r = hash(id);
  if (r > .87) { vec2 o = vec2(sin(uTime * .8 + r * 40.) * .16, 0.); float k = length(f - o), R = .03 + .05 * fract(r * 91.); c += vec3(.5, .8, .6) * smoothstep(.014, 0., abs(k - R)) * .55; }
  return c;
}
void main(){
  vec2 p = vP; float line = mix(-1.25, 1.35, uDive) + (sin(p.x * 3. + uTime * 1.4) * .02 + sin(p.x * 7. - uTime * 2.) * .008);
  vec3 c = p.y < line ? deep(p) : silk(p);
  c += vec3(.8, 1., .82) * smoothstep(.012, 0., abs(p.y - line)) * .8;
  c += (hash(gl_FragCoord.xy + fract(uTime)) - .5) * .035;
  gl_FragColor = vec4(c, 1.);
}`;

/** Esfera de vidrio con agua adentro: el rayo de vista se calcula exacto contra la esfera y el nivel del agua. */
export const glassVertex = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
export const glassFragment = `
varying vec3 vW; uniform vec3 uCenter; uniform float uRadius, uLevel, uTime, uDive, uGlow, uSeed;
void main(){
  vec3 ro = (cameraPosition - uCenter) / uRadius, rd = normalize(vW - cameraPosition);
  float b = dot(ro, rd), k = b * b - dot(ro, ro) + 1.; if (k < 0.) discard; float s = sqrt(k), t0 = -b - s, t1 = -b + s;
  vec3 a = ro + rd * t0, z = ro + rd * t1, n = a; float level = uLevel * 2. - 1.;
  float wave = .022 * sin(a.x * 5. + uTime * 1.7 + uSeed) + .014 * sin(a.z * 7. - uTime * 1.3); float h = level + wave * step(.02, uLevel);
  // Tramo del rayo que cruza agua.
  float tc = (h - ro.y) / (abs(rd.y) < 1e-4 ? 1e-4 : rd.y), len = 0.; bool inA = a.y < h, inZ = z.y < h;
  if (inA && inZ) len = t1 - t0; else if (inA) len = tc - t0; else if (inZ) len = t1 - tc;
  float view = max(0., dot(n, -rd)), fres = pow(1. - view, 2.6);
  vec3 shallow = mix(vec3(.60, .80, .58), vec3(.10, .44, .30), uDive), dark = mix(vec3(.24, .47, .30), vec3(.02, .16, .11), uDive);
  float body = 1. - exp(-len * 1.15); vec3 water = mix(shallow, dark, smoothstep(.2, 1.9, len));
  vec4 c = vec4(water * body, body) * .78;
  // Superficie: espejo claro y la línea del nivel, como en el flyer.
  if (inA != inZ) { vec3 q = ro + rd * tc; float rim = length(q.xz) / max(.05, sqrt(1. - h * h)); float film = .20 + .55 * smoothstep(.93, .995, rim); vec3 sc = mix(vec3(.94, 1., .92), vec3(.66, .95, .72), uDive); c.rgb = mix(c.rgb, sc, film * (1. - c.a * .3)); c.a = max(c.a, film); }
  float skin = smoothstep(.018, .0, abs(a.y - h)) * step(.02, uLevel); c.rgb += vec3(.95, 1., .94) * skin * .8; c.a = max(c.a, skin * .85);
  // Orilla: el vidrio concentra lo oscuro arriba y la luz abajo.
  vec3 edge = mix(vec3(.30, .47, .28), vec3(.98, 1., .95), smoothstep(-.1, -.9, n.y) + smoothstep(.55, .95, n.y) * .5); edge = mix(edge, vec3(.60, .92, .68), uDive * .7);
  c.rgb = mix(c.rgb, edge, fres * .85); c.a = max(c.a, fres * .85 + .05);
  // Ventana de luz arriba a la izquierda de quien mira: chica y suave, para no tapar la sala.
  vec3 q1 = vec3(viewMatrix * vec4(n, 0.)); vec2 g = q1.xy - vec2(-.46, .60); g = mat2(.79, .61, -.61, .79) * g; float hi = smoothstep(1., .55, length(g * vec2(9., 5.))) * .85 + smoothstep(.10, .0, length(q1.xy - vec2(.55, -.58))) * .4;
  c.rgb = mix(c.rgb, vec3(1.), min(1., hi)); c.a = max(c.a, min(1., hi));
  float bottom = pow(max(0., -n.y), 5.) * step(.02, uLevel); c.rgb += vec3(.9, 1., .85) * bottom * .5;
  c.rgb += vec3(1., .80, .48) * uGlow * (.10 + .35 * fres);
  gl_FragColor = vec4(c.rgb, clamp(c.a, 0., 1.));
}`;

/** Huella de luz bajo cada esfera: sombra suave y el brillo que el agua concentra en el centro. */
export const poolFragment = `varying vec2 vUv; uniform float uDive, uLevel; void main(){ vec2 p = vUv * 2. - 1.; float r = length(p); float sh = smoothstep(1., .25, r) * .42; float li = smoothstep(.5, 0., length(p - vec2(.12, .06))) * step(.02, uLevel);
  vec3 c = mix(vec3(.10, .24, .13), vec3(0., .02, .012), uDive); vec3 g = mix(vec3(1., 1., .96), vec3(.55, .95, .65), uDive); float a = max(sh, li * .8); gl_FragColor = vec4(mix(c, g, li), a); }`;
