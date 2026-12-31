// Mini motor 3D em WebGL2: malhas instanciadas, uma luz com sombras, vidro translúcido.
const gfx = canvas => {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: false });
  if (!gl) return null;
  const HEAD = '#version 300 es\nprecision highp float;';
  const VS = `${HEAD}
layout(location=0) in vec3 p; layout(location=1) in vec3 n;
layout(location=2) in vec3 ip; layout(location=3) in vec3 is; layout(location=4) in vec2 ir; layout(location=5) in vec4 ic;
uniform mat4 VP, LP; out vec3 W, N; out vec4 C, L;
vec3 R(vec3 v){ float c=cos(ir.y), s=sin(ir.y); v=vec3(v.x, v.y*c-v.z*s, v.y*s+v.z*c); c=cos(ir.x); s=sin(ir.x); return vec3(v.x*c+v.z*s, v.y, v.z*c-v.x*s); }
void main(){ W=R(p*is)+ip; N=R(n/is); C=ic; L=LP*vec4(W,1); gl_Position=VP*vec4(W,1); }`;
  const FS = `${HEAD}
in vec3 W, N; in vec4 C, L; uniform vec3 eye, sun; uniform highp sampler2DShadow sh; out vec4 o;
void main(){
  vec3 n=normalize(N), v=normalize(eye-W); float m=C.a;
  if(m>2.5){ o=vec4(C.rgb, m-3.); return; }
  vec3 q=L.xyz*.5+.5; float s=0.;
  for(int i=0;i<4;i++) s+=texture(sh, vec3(q.xy+vec2(i&1,i>>1)*.0007-.00035, q.z-.0022));
  if(any(greaterThan(abs(L.xyz),vec3(.995)))) s=4.;
  float d=max(dot(n,sun),0.)*s*.25;
  vec3 c=C.rgb*(mix(vec3(.34,.33,.4),vec3(.56,.6,.68),n.y*.5+.5)+vec3(.78,.7,.58)*d);
  float f=pow(1.-max(dot(n,v),0.),2.2), g=pow(max(dot(n,normalize(sun+v)),0.),70.);
  if(m>1.5) c=C.rgb;
  if(m>.5&&m<1.5){ c=mix(C.rgb*(.75+.35*n.y), vec3(1.,.95,.98), f*.65)+g*1.3; o=vec4(c, clamp(.6+f*.5+g,0.,1.)); return; }
  if(m>.2&&m<.5) c+=g*.7+f*.25;
  o=vec4(c,1);
}`;
  const prog = (v, f) => {
    const P = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const S = gl.createShader(t); gl.shaderSource(S, s); gl.compileShader(S); if (!gl.getShaderParameter(S, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(S)); gl.attachShader(P, S); }
    gl.linkProgram(P); const u = {}; for (const k of ['VP', 'LP', 'eye', 'sun', 'sh']) u[k] = gl.getUniformLocation(P, k); return { P, u };
  };
  const main = prog(VS, FS), dep = prog(VS, HEAD + 'void main(){}');
  // malhas: 0 esfera, 1 cilindro, 2 cone, 3 caixa
  const lathe = (pr, seg) => { // perfil [r, y, nr, ny]
    const v = [], q = (a, i) => { const t = i / seg * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); v.push(a[0] * s, a[1], a[0] * c, a[2] * s, a[3], a[2] * c); };
    for (let j = 0; j < pr.length - 1; j += pr.hard ? 2 : 1) for (let i = 0; i < seg; i++) { const a = pr[j], b = pr[j + 1]; q(a, i); q(a, i + 1); q(b, i); q(b, i); q(a, i + 1); q(b, i + 1); }
    return v;
  };
  const sph = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI, c = Math.cos(a), s = Math.sin(a); sph.push([c, s, c, s]); }
  const cyl = Object.assign([[0, -1, 0, -1], [1, -1, 0, -1], [1, -1, 1, 0], [1, 1, 1, 0], [1, 1, 0, 1], [0, 1, 0, 1]], { hard: 1 });
  const con = Object.assign([[0, 0, 0, -1], [1, 0, 0, -1], [1, 0, 1, .4], [0, 1, 1, .4]], { hard: 1 });
  const box = []; for (const s of [1, -1]) for (let a = 0; a < 3; a++) for (const [u, w] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) { const p = [0, 0, 0], n = [0, 0, 0]; p[a] = n[a] = s; p[(a + 1) % 3] = u; p[(a + 2) % 3] = w; box.push(...p, ...n); }
  const mesh = [lathe(sph, 20), lathe(cyl, 20), lathe(con, 12), box].map(v => {
    const vao = gl.createVertexArray(), b = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }
    gl.bindBuffer(gl.ARRAY_BUFFER, ib); let o = 0;
    [3, 3, 2, 4].forEach((k, i) => { gl.enableVertexAttribArray(i + 2); gl.vertexAttribPointer(i + 2, k, gl.FLOAT, false, 48, o); gl.vertexAttribDivisor(i + 2, 1); o += k * 4; });
    return { vao, ib, n: v.length / 6 };
  });
  const SZ = 2048, tex = gl.createTexture(), fb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SZ, SZ);
  for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.drawBuffers([gl.NONE]);
  const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const mul = (a, b) => { const o = []; for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o.push(s); } return o; };
  const look = (e, t) => { const z = nrm(e.map((v, i) => v - t[i])), x = nrm(crs([0, 1, 0], z)), y = crs(z, x); return { x, y, z, m: [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1] }; };
  const sun = nrm([-.55, 1, .5]);
  const camera = (eye, to, fov, asp) => { const V = look(eye, to), f = 1 / Math.tan(fov / 2), n = 1, r = 400; return { eye, V, f, asp, m: mul([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0], V.m) }; };
  return {
    camera,
    project(c, p) { const m = c.m, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [0, 1].map(i => (m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]) / w); },
    ground(c, nx, ny, h = .3) { const { x, y, z } = c.V, a = nx * c.asp / c.f, b = ny / c.f, d = [0, 1, 2].map(i => x[i] * a + y[i] * b - z[i]), t = (h - c.eye[1]) / d[1]; return [c.eye[0] + d[0] * t, c.eye[2] + d[2] * t]; },
    // opaque / clear: quatro listas de instâncias (12 números cada), uma por malha
    draw(c, w, h, opaque, clear, mid, ext) {
      const Lp = mul([1 / ext, 0, 0, 0, 0, 1 / ext, 0, 0, 0, 0, -1 / 45, 0, 0, 0, -1, 1], look([mid[0] + sun[0] * 45, sun[1] * 45, mid[1] + sun[2] * 45], [mid[0], 0, mid[1]]).m);
      const go = (L, P) => L.forEach((a, i) => { if (!a.length) return; const M = mesh[i]; gl.bindVertexArray(M.vao); gl.bindBuffer(gl.ARRAY_BUFFER, M.ib); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLES, 0, M.n, a.length / 12); });
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(dep.P);
      gl.uniformMatrix4fv(dep.u.VP, false, Lp); gl.uniformMatrix4fv(dep.u.LP, false, Lp); go(opaque); go([clear[0], [], [], []]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(main.P);
      gl.uniformMatrix4fv(main.u.VP, false, c.m); gl.uniformMatrix4fv(main.u.LP, false, Lp); gl.uniform3fv(main.u.eye, c.eye); gl.uniform3fv(main.u.sun, sun); gl.uniform1i(main.u.sh, 0);
      go(opaque); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); go([[], clear[1], clear[2], clear[3]]); go([clear[0], [], [], []]);
    },
  };
};
