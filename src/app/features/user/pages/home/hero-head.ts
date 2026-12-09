import gsap from 'gsap';

export interface HeroHead { destroy(): void; glance(x: number, y: number): void; }

/** راس 3D بعيون بتتبع الماوس (WebGL + GSAP). الرقبة بتنحني مع الراس. */
export function createHeroHead(canvas: HTMLCanvasElement, onReady: () => void = () => {}, base = '/assets/'): HeroHead {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true });
  if (!gl) { onReady(); return { destroy() {}, glance() {} }; }

  const vs = `attribute vec2 a; varying vec2 v;
    void main(){ v = vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a,0.,1.); }`;

  // الإحداثيات بالبكسل جوه صورة الراس (540×660)
  const fs = `precision highp float; varying vec2 v;
    uniform sampler2D full, clean; uniform vec2 head, eye;
    float depth(vec2 p){
      vec2 d = (p - vec2(265.,300.)) / vec2(215.,250.);
      vec2 n = (p - vec2(268.,365.)) / 34.;                       // الأنف بارز
      return sqrt(max(0., 1. - dot(d,d))) - .35 + .45*exp(-dot(n,n));
    }
    void main(){
      vec2 p = v * vec2(540.,660.);
      float w = 1. - smoothstep(505., 625., p.y);                 // 1 عند الراس → 0 عند الياقة
      // ميلة + إزاحة: الرقبة بتنحني مع الراس
      float r = -head.x * .065 * w; vec2 o = vec2(265.,600.), d = p - o;
      p = o + vec2(d.x*cos(r) - d.y*sin(r), d.x*sin(r) + d.y*cos(r));
      p -= head * vec2(14.,8.) * w;                            // إزاحة الراس والرقبة
      // لفة 3D: القريب يتحرك ناحية الماوس والبعيد عكسه
      vec2 k = head * vec2(28.,20.) * w * (1. - smoothstep(480., 540., p.y));
      vec2 q = p - k * depth(p); q = p - k * depth(q);
      vec4 c = texture2D(clean, q / vec2(540.,660.));
      // العيون
      for (int i = 0; i < 2; i++) {
        vec2 ec = i == 0 ? vec2(206.5,311.) : vec2(329.,311.);
        vec2 ic = i == 0 ? vec2(219.5,313.) : vec2(317.5,313.);
        vec2 s = q - eye * vec2(10.,9.);                          // مكان البكسل في الحدقة الأصلية
        float inEye  = 1. - smoothstep(.92, 1., length((q - ec) / vec2(37.,36.)));
        float inIris = 1. - smoothstep(23., 25., distance(s, ic));
        c = mix(c, texture2D(full, s / vec2(540.,660.)), inEye * inIris);
      }
      gl_FragColor = vec4(c.rgb * c.a, c.a);
    }`;

  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog); gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

  const uHead = gl.getUniformLocation(prog, 'head');
  const uEye = gl.getUniformLocation(prog, 'eye');
  const state = { hx: 0, hy: 0, ex: 0, ey: 0 };
  let loaded = 0, dead = false;

  const draw = () => {
    if (dead || loaded < 2) return;
    const w = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
    if (!w) return;                                               // مخفي على الموبايل
    const h = Math.round(w * 660 / 540);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(uHead, state.hx, state.hy);
    gl.uniform2f(uEye, state.ex, state.ey);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  ['hero-head-eyes-v4.webp', 'hero-head-v4.webp'].forEach((file, unit) => {
    const img = new Image();
    img.onload = () => {
      if (dead) return;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      for (const [key, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]])
        gl.texParameteri(gl.TEXTURE_2D, key, val);
      gl.uniform1i(gl.getUniformLocation(prog, unit ? 'full' : 'clean'), unit);
      loaded++; draw();
      if (loaded === 2) onReady();
    };
    img.onerror = () => onReady();
    img.src = base + file;
  });

  // العيون أسرع من الراس = إحساس طبيعي
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hx = gsap.quickTo(state, 'hx', { duration: .8, ease: 'power3' });
  const hy = gsap.quickTo(state, 'hy', { duration: .8, ease: 'power3' });
  const ex = gsap.quickTo(state, 'ex', { duration: .18, ease: 'power2' });
  const ey = gsap.quickTo(state, 'ey', { duration: .18, ease: 'power2' });
  const look = (x: number, y: number) => { hx(x); hy(y); ex(x); ey(y); };

  let lastInput = 0;
  const onMove = (e: { clientX: number; clientY: number }) => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || reduce) return;
    lastInput = performance.now();
    const c = gsap.utils.clamp(-1, 1);
    look(c((e.clientX - (r.left + r.width / 2)) / (innerWidth * .4)),
         c((e.clientY - (r.top + r.height * .56)) / (innerHeight * .4)));
  };
  const onLeave = () => look(0, 0);
  const onTouch = (e: TouchEvent) => onMove(e.touches[0]);        // اللمس شغال حتى وإنت بتعمل سكرول

  // لو مفيش ماوس ولا لمس: يبص حواليه لوحده
  const idle = gsap.to({}, { duration: 2.4, repeat: -1, onRepeat: () => {
    if (!reduce && canvas.clientWidth && performance.now() - lastInput > 3500)
      look(gsap.utils.random(-.8, .8), gsap.utils.random(-.35, .45));
  } });

  addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  addEventListener('touchstart', onTouch, { passive: true });
  addEventListener('touchmove', onTouch, { passive: true });
  gsap.ticker.add(draw);

  return {
    glance(x, y) {                       // بصّة من (x,y) وبعدين يرجع للنص
      if (reduce) return;
      gsap.fromTo(state, { hx: x, hy: y, ex: -x, ey: y }, { hx: 0, hy: 0, ex: 0, ey: 0, duration: 1.4, ease: 'power2.inOut', overwrite: 'auto' });
    },
    destroy() {
      dead = true;
      gsap.ticker.remove(draw);
      gsap.killTweensOf(state);
      idle.kill();
      removeEventListener('touchstart', onTouch);
      removeEventListener('touchmove', onTouch);
      removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    },
  };
}