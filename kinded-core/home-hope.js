// Kinded hero: harsh red embers rise and turn into warm, hopeful light (Nov 17, 2026).
// WebGPU first, WebGL2 fallback, a still frame for people who prefer less motion, nothing at all if neither works.
(() => {
  const canvas = document.getElementById('hope');
  // Android WebView uses the CSS dawn when its graphics provider stalls during startup.
  if (!canvas || window.KindedNative) return;
  const N = 1800, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fit = () => { const r = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(canvas.clientWidth * r); canvas.height = Math.round(canvas.clientHeight * r); };
  const WGSL = `
struct U { t: f32, aspect: f32, a: f32, b: f32 };
@group(0) @binding(0) var<uniform> u: U;
struct O { @builtin(position) p: vec4f, @location(0) q: vec2f, @location(1) c: vec4f };
fn h(n: f32) -> f32 { return fract(sin(n) * 43758.5453); }
@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> O {
  var k = array<vec2f, 6>(vec2f(-1., -1.), vec2f(1., -1.), vec2f(-1., 1.), vec2f(-1., 1.), vec2f(1., -1.), vec2f(1., 1.));
  let i = f32(ii) + 1.0; let q = k[vi];
  let sp = 0.012 + 0.03 * h(i * 1.7);
  let y = fract(u.t * sp + h(i * 3.1)) * 1.25 - 0.12;
  let warm = smoothstep(0.02, 0.6, y);
  let x = h(i * 7.3) * 2.0 - 1.0 + (0.05 * sin(u.t * 0.5 + i) + 0.02 * sin(u.t * 1.3 + i * 2.0)) * warm;
  let size = (0.003 + 0.011 * h(i * 9.1)) * (0.55 + 1.1 * warm);
  var o: O;
  o.p = vec4f(x + q.x * size / u.aspect, y * 2.0 - 1.0 + q.y * size, 0.0, 1.0);
  o.q = q;
  let col = mix(mix(vec3f(0.85, 0.22, 0.18), vec3f(1.0, 0.78, 0.4), warm), vec3f(1.0, 0.97, 0.88), smoothstep(0.6, 1.05, y));
  let a = smoothstep(-0.12, 0.03, y) * (1.0 - smoothstep(0.92, 1.13, y)) * (0.3 + 0.7 * h(i * 5.0)) * (0.5 + 0.5 * sin(u.t * (1.0 + h(i)) + i));
  o.c = vec4f(col, a);
  return o;
}
@fragment fn fs(o: O) -> @location(0) vec4f { let d = dot(o.q, o.q); let a = exp(-d * 3.5) * o.c.a; return vec4f(o.c.rgb * a, a); }`;
  const VS = `#version 300 es
precision highp float; uniform float t, aspect; out vec2 q; out vec4 c;
float h(float n){return fract(sin(n)*43758.5453);}
void main(){ vec2 k[6]=vec2[6](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(-1,1),vec2(1,-1),vec2(1,1));
 float i=float(gl_InstanceID)+1.0; q=k[gl_VertexID];
 float sp=0.012+0.03*h(i*1.7), y=fract(t*sp+h(i*3.1))*1.25-0.12, warm=smoothstep(0.02,0.6,y);
 float x=h(i*7.3)*2.0-1.0+(0.05*sin(t*0.5+i)+0.02*sin(t*1.3+i*2.0))*warm, size=(0.003+0.011*h(i*9.1))*(0.55+1.1*warm);
 gl_Position=vec4(x+q.x*size/aspect, y*2.0-1.0+q.y*size, 0, 1);
 vec3 col=mix(mix(vec3(.85,.22,.18),vec3(1.,.78,.4),warm),vec3(1.,.97,.88),smoothstep(.6,1.05,y));
 float a=smoothstep(-.12,.03,y)*(1.-smoothstep(.92,1.13,y))*(.3+.7*h(i*5.))*(.5+.5*sin(t*(1.+h(i))+i));
 c=vec4(col,a); }`;
  const FS = `#version 300 es
precision highp float; in vec2 q; in vec4 c; out vec4 o; void main(){ float a=exp(-dot(q,q)*3.5)*c.a; o=vec4(c.rgb*a,a); }`;
  const t0 = performance.now() - 40000; // start mid-flow so the sky is already full
  const now = () => still ? 60 : (performance.now() - t0) / 1000;
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

  async function gpu() {
    if (!navigator.gpu) return false;
    const adapter = await navigator.gpu.requestAdapter(); if (!adapter) return false;
    const device = await adapter.requestDevice(), ctx = canvas.getContext('webgpu'), format = navigator.gpu.getPreferredCanvasFormat();
    ctx.configure({ device, format, alphaMode: 'premultiplied' });
    const mod = device.createShaderModule({ code: WGSL });
    const blend = { color: { srcFactor: 'one', dstFactor: 'one' }, alpha: { srcFactor: 'one', dstFactor: 'one' } };
    const pipe = device.createRenderPipeline({ layout: 'auto', vertex: { module: mod, entryPoint: 'vs' }, fragment: { module: mod, entryPoint: 'fs', targets: [{ format, blend }] }, primitive: { topology: 'triangle-list' } });
    const ubuf = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    const bind = device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: ubuf } }] });
    const frame = () => {
      if (visible) {
        fit(); device.queue.writeBuffer(ubuf, 0, new Float32Array([now(), canvas.width / canvas.height, 0, 0]));
        const enc = device.createCommandEncoder();
        const pass = enc.beginRenderPass({ colorAttachments: [{ view: ctx.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store', clearValue: { r: 0, g: 0, b: 0, a: 0 } }] });
        pass.setPipeline(pipe); pass.setBindGroup(0, bind); pass.draw(6, N); pass.end(); device.queue.submit([enc.finish()]);
      }
      if (!still) requestAnimationFrame(frame);
    };
    frame(); canvas.dataset.engine = 'webgpu'; return true;
  }
  function gl2() {
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true }); if (!gl) return false;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
    gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray()); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    const ut = gl.getUniformLocation(p, 't'), ua = gl.getUniformLocation(p, 'aspect');
    const frame = () => {
      if (visible) { fit(); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(ut, now()); gl.uniform1f(ua, canvas.width / canvas.height); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, N); }
      if (!still) requestAnimationFrame(frame);
    };
    frame(); canvas.dataset.engine = 'webgl2'; return true;
  }
  gpu().catch(() => false).then((ok) => ok || gl2() || (canvas.dataset.engine = 'none'));
})();
