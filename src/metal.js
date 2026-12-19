// Tecni metal iza ekrana: velika kap (0) i po jedna za svaki obrok (1-4).
// Gde koja stoji odredjuju elementi [data-b] na ekranu; kapi bez elementa uplove u veliku.
const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;
uniform vec2 R,C;uniform float D,T,F,K;uniform vec4 B[5];uniform vec3 M;
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float map(vec3 p){
  float d=length(p-B[0].xyz)-B[0].w;
  d=sm(d,length(p-B[1].xyz)-B[1].w,K);d=sm(d,length(p-B[2].xyz)-B[2].w,K);d=sm(d,length(p-B[3].xyz)-B[3].w,K);d=sm(d,length(p-B[4].xyz)-B[4].w,K);
  float a=.012+.035*smoothstep(.5,1.4,B[0].w)+.05*F;
  d+=a*(sin(p.x*3.1+T*1.1)*sin(p.y*2.7-T*.9+p.z)+.6*sin(p.x*1.7-p.y*4.3+T*1.4)*sin(p.z*3.3+T*.7));
  d-=M.z*.16*exp(-dot(p.xy-M.xy,p.xy-M.xy)*3.2);
  return d*.82;
}
vec3 env(vec3 v){
  float w=v.y+.13*sin(v.x*3.1+T*.22)+.06*sin(v.x*7.3-v.z*4.+T*.1);
  vec3 c=mix(vec3(.012,.015,.022),vec3(.34,.40,.54),smoothstep(-.1,.5,w)*(1.-smoothstep(.30,.98,w)));
  c+=vec3(1.75)*(1.-smoothstep(.0,.030,abs(w-.60)-.085));
  c+=vec3(1.1)*(1.-smoothstep(.0,.018,abs(w-.80)-.008));
  c+=vec3(.66,.78,1.1)*1.1*(1.-smoothstep(.0,.035,abs(w-.20)-.022));
  c=mix(c,vec3(.0,.002,.005),(1.-smoothstep(-.015,.015,w-.02))*smoothstep(-.40,-.34,w));
  c+=vec3(.80,.85,.96)*1.05*(1.-smoothstep(-.40,-.335,w))*smoothstep(-.80,-.46,w);
  c+=vec3(.5,.56,.7)*.8*(1.-smoothstep(.0,.02,abs(w+.86)-.02));
  c+=vec3(1.,.76,.60)*1.3*(1.-smoothstep(.0,.04,abs(v.x-.72+.06*w)-.035))*smoothstep(-.6,.4,v.y);
  c+=vec3(.50,.64,1.)*1.2*(1.-smoothstep(.0,.05,abs(v.x+.80)-.035));
  return c;
}
void main(){
  vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D,o=vec2(q.x-C.x,C.y-q.y)/100.;
  float nr=1e3;for(int i=0;i<5;i++)nr=min(nr,length(o-B[i].xy)-B[i].w);
  vec3 c=vec3(.20,.25,.38)*exp(-max(nr,0.)*2.6)*.30;
  if(nr<.42){
    vec3 p=vec3(o,2.6);float d;bool hit=false;
    for(int i=0;i<46;i++){d=map(p);if(d<.003){hit=true;break;}p.z-=d;if(p.z<-2.2)break;}
    if(hit){
      vec2 e=vec2(.004,0.);vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
      vec3 r=reflect(vec3(0.,0.,-1.),n);float f=pow(1.-max(n.z,0.),3.);
      vec3 m=env(r),ir=.5+.5*cos(6.283*(vec3(.0,.33,.67)+n.y*.7+n.x*.35+T*.02));
      m=m*(.9+.4*f)+ir*f*.20+vec3(.02)*n.z;
      m+=vec3(1.)*pow(max(dot(r,normalize(vec3(-.35,.62,.7))),0.),90.)*2.2;
      m=mix(m,m*.35,smoothstep(.55,1.,f)*.5);
      c=mix(c,m,smoothstep(.02,.20,n.z));
    }
  }
  c+=vec3(.8,.86,1.)*F*F*.22*exp(-dot(o-B[0].xy,o-B[0].xy)*.5);
  c=c/(1.+c*.28);c=pow(max(c,0.),vec3(.92));
  c+=(fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453)-.5)/200.*smoothstep(.0,.006,c.b);
  gl_FragColor=vec4(c,1.);
}`;

function metal(root, cv, sc, host) {
  const mq = matchMedia("(prefers-reduced-motion: reduce)"), clock = () => performance.now(), t0 = clock();
  // kako male kapi stoje uz veliku kad nemaju svoje mesto: x, y, z, r u odnosu na poluprecnik velike
  const TIGHT = [[-0.37, 0.37, 0.16, 0.47], [0.43, -0.37, 0.16, 0.53], [-0.4, -0.4, 0.16, 0.45], [0.4, 0.4, 0.16, 0.47]];
  const LOOSE = [[0.54, 0.38, 0.08, 0.51], [-0.54, -0.3, 0.08, 0.52], [0.33, -0.52, 0.08, 0.49], [-0.34, 0.44, 0.08, 0.46]];
  const MODE = { night: [LOOSE, 0.9, 0.16], home: [null, 0.42, 0], page: [TIGHT, 0.85, 0.09] };
  let gl = null, u, W = 0, H = 0, D = Math.min(1.75, window.devicePixelRatio || 1), raf = 0, last = t0, act = t0, f = 0, K = 0.9, mt = 0, m = [0, 0, 0], b = null, g = null, mode = MODE.home, sway = 0, dead = false;

  function setup() {
    gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
    if (!gl) return root.classList.add("nogl");
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl = null; return root.classList.add("nogl"); }
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(p, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    u = {}; for (const n of ["R", "C", "D", "T", "F", "K", "B", "M"]) u[n] = gl.getUniformLocation(p, n);
    root.classList.remove("nogl");
  }
  function size() {
    W = sc.clientWidth; H = sc.clientHeight; cv.style.height = H + "px";
    if (gl) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); gl.viewport(0, 0, cv.width, cv.height); }
  }
  function draw(t) {
    if (!gl || dead || !b) return;
    // crta se samo pojas oko kapi, ostatak je ionako crn
    const top = Math.min(...b.map((o) => H / 2 - (o.p[1] + o.p[3]) * 100)) - 170, bot = Math.max(...b.map((o) => H / 2 - (o.p[1] - o.p[3]) * 100)) + 170;
    const y0 = Math.max(0, top), y1 = Math.min(H, bot);
    gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    if (y1 <= y0 || sc.scrollTop > y1) return;
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, Math.floor((H - y1) * D), cv.width, Math.ceil((y1 - y0) * D));
    gl.uniform2f(u.R, cv.width, cv.height); gl.uniform2f(u.C, W / 2, H / 2); gl.uniform1f(u.D, D); gl.uniform1f(u.T, t); gl.uniform1f(u.F, f); gl.uniform1f(u.K, K);
    gl.uniform4fv(u.B, b.flatMap((o) => [o.p[0], o.p[1], o.p[2], Math.max(0.02, o.p[3])])); gl.uniform3f(u.M, m[0], m[1], m[2]); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function step(dt, t) {
    sway += (mode[2] - sway) * (1 - Math.exp(-dt * 4)); K += (mode[1] - K) * (1 - Math.exp(-dt * 5));
    for (let s = 0; s < 3; s++) b.forEach((o, i) => { for (let k = 0; k < 4; k++) {
      const w = k < 2 && i ? Math.sin(t * (0.5 + i * 0.13) + i * 2 + k * 1.7) * sway : k === 1 ? Math.sin(t * 1.1 + i * 1.3) * 0.025 : 0, st = k === 3 ? 60 : 46 - i * 4, da = k === 3 ? 9 : 7.4;
      o.v[k] += ((g[i][k] + w - o.p[k]) * st - o.v[k] * da) * (dt / 3); o.p[k] += o.v[k] * (dt / 3);
    } });
    f *= Math.exp(-dt * 2.2); m[2] += (mt - m[2]) * (1 - Math.exp(-dt * 6));
  }
  // ako telefon ne stize, spusti ostrinu; ako ni to ne pomogne (stednja baterije), vrati je
  let n = 0, sum = 0, base = 0, lock = false;
  function tune(ms) {
    if (lock || ms > 120 || ++n < 20) return; sum += ms; if (n < 70) return;
    const avg = sum / 50; n = 0; sum = 0;
    if (base && avg > base * 0.87) { D /= 0.72; lock = true; } else if (avg > 21 && D > 1) { base = avg; D *= 0.72; } else { lock = true; return; }
    size();
  }
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const ms = now - last, idle = now - act > 8000;
    if (idle && ms < 30) return; // kad niko ne dira, pola brzine
    last = now; if (!b) return; if (!idle) tune(ms);
    step(Math.min(0.05, ms / 1000), (now - t0) / 1000); draw((now - t0) / 1000);
  }
  const still = () => { b.forEach((o, i) => { o.p = g[i].slice(); o.v = [0, 0, 0, 0]; }); f = 0; K = mode[1]; draw(4); };
  const go = () => { cancelAnimationFrame(raf); if (!gl || dead) return; if (mq.matches) { if (b) still(); } else { last = clock(); raf = requestAnimationFrame(tick); } };
  const at = (e) => { const r = cv.getBoundingClientRect(); m[0] = (e.clientX - r.left - W / 2) / 100; m[1] = (H / 2 - e.clientY + r.top) / 100; mt = 1; act = clock(); }, off = () => { mt = 0; };

  setup(); size();
  // iOS ume da oduzme crtanje kad app ode u pozadinu
  const bind = () => {
    cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); dead = true; cancelAnimationFrame(raf); });
    cv.addEventListener("webglcontextrestored", () => { dead = false; setup(); size(); go(); });
  };
  const back = () => { if (!document.hidden) setTimeout(() => { if (!dead) return; const c = cv.cloneNode(); cv.replaceWith(c); cv = c; dead = false; bind(); setup(); size(); go(); }, 700); };
  bind(); document.addEventListener("visibilitychange", back);
  sc.addEventListener("pointerdown", at); sc.addEventListener("pointermove", at); for (const e of ["pointerup", "pointercancel", "pointerleave"]) sc.addEventListener(e, off);
  mq.addEventListener("change", go);
  const api = {
    place(name) {
      const c = cv.getBoundingClientRect(), e = {}; mode = MODE[name];
      host.querySelectorAll("[data-b]").forEach((x) => { const r = x.getBoundingClientRect(); e[x.dataset.b] = [(r.left + r.width / 2 - c.left - W / 2) / 100, (H / 2 - (r.top + r.height / 2 - c.top)) / 100, 0, r.width / 200]; });
      const a = e[0]; if (!a) return;
      g = [a, ...[1, 2, 3, 4].map((i) => e[i] || (mode[0] ? [a[0] + mode[0][i - 1][0] * a[3], a[1] + mode[0][i - 1][1] * a[3], mode[0][i - 1][2] * a[3], mode[0][i - 1][3] * a[3]] : [a[0], a[1], 0, a[3] * 0.5]))];
      if (!b) { b = g.map((p) => ({ p: p.slice(), v: [0, 0, 0, 0] })); draw(0); go(); } else if (mq.matches) still();
    },
    hit(x) { if (!mq.matches) f = Math.max(f, x); act = clock(); },
    // pun dan: kapi prsnu i vrate se
    burst() { if (b && !mq.matches) b.forEach((o, i) => { if (i) { const q = i * 1.57 + 0.8; o.v[0] += Math.cos(q) * 13; o.v[1] += Math.sin(q) * 13; } }); },
    stop() { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener("visibilitychange", back); },
  };
  const ro = new ResizeObserver(() => { if (sc.clientWidth !== W || sc.clientHeight !== H) { size(); api.redo && api.redo(); } });
  ro.observe(sc);
  // font stigne tren posle prvog crtanja i pomeri red: izmeri opet
  if (document.fonts) document.fonts.ready.then(() => { if (b && api.redo) { api.redo(); b.forEach((o, i) => { o.p = g[i].slice(); }); } });
  return api;
}
