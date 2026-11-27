"use client"

import * as React from "react"

export interface ChromeArcsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Content on top of the arcs, centred. */
  children?: React.ReactNode
  /** Playback speed. 1 = the stack flows outward by one ring every 10 s. 0 holds the reference still frame. */
  speed?: number
  /** Ring density. 1 = the reference spacing, about six rings across the shorter side; 2 packs twice as many. */
  rings?: number
  /** Sheen colours [warm, cool]. Omit for the natural thin-film spectrum. */
  tint?: [string, string]
  /** Brightness of the streaks and rim glints. */
  intensity?: number
  /** The light follows the pointer sideways. */
  interactive?: boolean
  /** Accessible name when used without children. */
  label?: string
}

const LOOP = 10
const TAU = Math.PI * 2
const REF_W = 1179
const REF_H = 1967
const VIEW_X = 590
const VIEW_Y = 984
const SWAY = 26
const PULL = 0.42
const MAX_PIXELS = 2560 * 1600

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform vec4 uView;
uniform vec3 uMotion;
uniform mat3 uTint;
uniform float uSeed;
const vec2 C = vec2(3777.39, 2674.21);
const float R0 = 6657.9;
const float D1 = 2264.66;
const float LNQ = 0.0670042;
float sq(float x) { return x * x; }
const float CORE = 0.24;
const vec2 TAIL_R = vec2(0.40033, 0.33513);
const vec2 TAIL_G = vec2(0.38067, 0.32096);
const vec2 TAIL_B = vec2(0.35736, 0.32278);
const float BLOOM = 2.2;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float nudge(vec2 p) {
  vec2 q = clamp(p, vec2(0.0), vec2(${REF_W}.0, ${REF_H}.0)) / 1000.0 - vec2(0.6, 1.0);
  float X = q.x, Y = q.y;
  return -0.01066 + Y * (-0.0588 + Y * (0.02479 + Y * 0.12054))
    + X * (0.00943 + Y * (0.08212 + Y * 0.05649)) + X * X * (0.06149 - 0.00377 * Y) - 0.01411 * X * X * X;
}
float envelope(vec2 q, float a, float bx, float by, float bxx, float byy, float bxy, float cap) {
  return exp(min(a + bx * q.x + by * q.y + bxx * q.x * q.x + byy * q.y * q.y + bxy * q.x * q.y, cap));
}
vec2 meet(float ra, float x0, float sx) {
  float A = x0 - 1000.0 * sx - C.x;
  float a = sx * sx + 1.0, b = 2.0 * (A * sx - C.y), c = A * A + C.y * C.y - ra * ra;
  float y = (-b - sqrt(max(b * b - 4.0 * a * c, 0.0))) / (2.0 * a);
  return vec2(atan(y - C.y, x0 + sx * (y - 1000.0) - C.x), y);
}
float radius(float k) { return R0 - D1 * exp(LNQ * (k - 1.0)); }
float lobe(float d, float outer, float inner) {
  return exp(-sq(d / CORE)) + 0.31106 * exp(-abs(d) / (d > 0.0 ? outer : inner));
}
vec3 sheen(float phi) {
  return vec3(16.614 * lobe(phi - 0.11247, TAIL_R.x, TAIL_R.y),
    16.018 * lobe(phi + 0.040111, TAIL_G.x, TAIL_G.y),
    16.169 * lobe(phi + 0.17831, TAIL_B.x, TAIL_B.y));
}
vec3 band(float kp, float t, float th, float r, float w, float aa, vec4 env) {
  float m = uView.w, flow = uMotion.x;
  float kc = 4.5 + (kp + 0.5 - flow - 4.5) / m;
  float crest = 0.46263 + 0.070742 * (kc - 4.0) - 0.0040818 * (degrees(th) + 150.0);
  float spread = t < crest ? max(0.38553 - 0.071703 * (kc - 4.0), 0.03) : 0.12301;
  vec3 col = vec3(env.x * exp(-sq((t - crest) / spread)));
  col += env.y * exp(-sq((1.0 - t) / 0.16965)) * vec3(0.55, 0.7, 1.0);
  float t0 = 0.26151 + 0.032207 * (kc - 4.5);
  float ta = meet(radius(4.5 + (kp + t0 - flow - 4.5) / m), 536.54 + uMotion.y, 0.014062).x;
  float u = (th - ta) * r / w;
  float dt = t - t0;
  float bend = dt < 0.0 ? 8.3036 : 3.5178 - 0.021064 * (kc - 4.5);
  float phi = (-u + bend * dt * dt - 0.37954) * (1.0471 - 0.14429 * (kc - 4.5));
  col += uTint * sheen(phi) * env.w;
  col += BLOOM * env.w * exp(-sq((phi - 0.12) / 0.42) - sq(dt / 0.2)) * vec3(1.0, 0.9, 0.78);
  float rw = sqrt(0.000144 + aa * aa * 0.35);
  float prof = 0.012 / rw * exp(-sq(t / rw));
  if (prof > 1e-4) {
    float rk = radius(4.5 + (kp - flow - 4.5) / m);
    vec2 g = meet(rk, 613.43 + uMotion.y, 0.0);
    float s = (th - g.x) * rk;
    float hl = max(137.51 + 0.37297 * (g.y - 1000.0), 10.0);
    float o = -s - hl, i = s - hl;
    vec3 glint = exp(-max(max(vec3(o - 20.938, o, o + 31.302), vec3(i + 20.938, i, i - 31.302)), 0.0) / 76.225);
    col += prof * (vec3(env.z) + uTint * (25.0 * env.w * glint));
  }
  return col;
}
vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
void main() {
  vec2 fc = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 p = uView.xy + (fc - 0.5 * uRes) * uView.z;
  vec2 d = p - C;
  float r = length(d);
  float th = atan(d.y, d.x);
  float gap = max(R0 - r, 1.0);
  float m = uView.w;
  float K = 4.5 + (1.0 + log(gap / D1) / LNQ + nudge(p) - 4.5) * m + uMotion.x;
  float w = gap * LNQ / m;
  float aa = uView.z / w;
  vec2 q = clamp(p, vec2(0.0), vec2(${REF_W}.0, ${REF_H}.0)) / 1000.0 - vec2(0.6, 1.0);
  float body = envelope(q, -3.7092, 2.4996, -4.3156, -4.975, -1.6414, 0.77581, 0.5);
  vec4 env = vec4(body, min(sqrt(body) * exp(-2.9914), 1.65),
    envelope(q, -9.7404, 26.18, -13.223, -19.901, -6.2186, 16.602, 1.0),
    envelope(q, -1.8032, -1.5862, -0.34234, -12.467, -1.9718, 7.467, 1.0) * uMotion.z);
  float kp = floor(K);
  float t = K - kp;
  vec3 col = band(kp, t, th, r, w, aa, env);
  if (t < aa * 0.5) col = mix(band(kp - 1.0, t + 1.0, th, r, w, aa, env), col, 0.5 + t / aa);
  else if (t > 1.0 - aa * 0.5) col = mix(band(kp + 1.0, t - 1.0, th, r, w, aa, env), col, 0.5 + (1.0 - t) / aa);
  col = encode(1.0 - exp(-col * 0.69504));
  col += (hash(fc + uSeed) - 0.5) * (3.0 / 255.0);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader))
  return shader
}

function readColor(css: string, ctx: CanvasRenderingContext2D | null): [number, number, number] {
  const match = css.trim().match(/^#([\da-f]{3}|[\da-f]{6})$/i)
  if (match) {
    const hex = match[1].length === 3 ? match[1].replace(/./g, "$&$&") : match[1]
    return [parseInt(hex.slice(0, 2), 16) / 255, parseInt(hex.slice(2, 4), 16) / 255, parseInt(hex.slice(4, 6), 16) / 255]
  }
  if (!ctx) return [0.5, 0.5, 0.5]
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = "#000"
  ctx.fillStyle = css
  ctx.fillRect(0, 0, 1, 1)
  const pixel = ctx.getImageData(0, 0, 1, 1).data
  return [pixel[0] / 255, pixel[1] / 255, pixel[2] / 255]
}

const linear = (value: number) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4

function tintMatrix(tint: [string, string] | undefined, ctx: CanvasRenderingContext2D | null) {
  if (!tint) return new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1])
  const warm = readColor(tint[0], ctx).map(linear)
  const cool = readColor(tint[1], ctx).map(linear)
  const peak = Math.max(...warm.map((value, index) => value + cool[index]), 1e-3)
  const scale = Math.min(1, 1 / peak)
  const mid = warm.map((value, index) => Math.max(0, 1 - scale * (value + cool[index])))
  return new Float32Array([...warm.map((value) => value * scale), ...mid, ...cool.map((value) => value * scale)])
}

type Spring = { x: number; v: number }

function step(spring: Spring, target: number, dt: number, omega: number) {
  const f = 1 + 2 * dt * omega
  const omegaSquared = omega * omega
  const det = 1 / (f + dt * dt * omegaSquared)
  const x = (f * spring.x + dt * spring.v + dt * dt * omegaSquared * target) * det
  spring.v = (spring.v + dt * omegaSquared * (target - spring.x)) * det
  spring.x = x
}

function viewScale(width: number, height: number) {
  const aspect = width / Math.max(height, 1)
  return aspect >= 1 ? (REF_W * Math.sqrt(aspect)) / width : REF_W / width
}

const streak = (x: number, y: number) => [
  `radial-gradient(5% 6% at ${x}% ${y}%, rgba(255,248,236,0.85), rgba(255,240,220,0) 100%)`,
  `radial-gradient(10% 5% at ${x + 6}% ${y - 4}%, rgba(140,190,255,0.5), rgba(120,170,255,0) 100%)`,
  `radial-gradient(6% 14% at ${x - 2}% ${y + 9}%, rgba(255,150,70,0.4), rgba(255,140,60,0) 100%)`,
].join(",")

const FALLBACK: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  backgroundColor: "#000",
  backgroundImage: [
    streak(38, 21), streak(41, 56),
    "linear-gradient(55deg, #000 22%, rgba(0,0,0,0.6) 45%, rgba(0,0,0,0) 68%)",
    "repeating-radial-gradient(circle at 330% 150%, #000 0, #9a9a9a 0.12%, #0b0b0b 0.9%, #1d1d1d 3.2%, #4e4e4e 5%, #141414 6.2%, #020202 7.2%, #000 8.8%)",
  ].join(","),
  animation: "chrome-arcs-drift 5s ease-in-out infinite alternate",
}
const FALLBACK_CSS = "@keyframes chrome-arcs-drift{to{background-position:2% -1%,2% -1%,2% -1%,2% -1%,2% -1%,2% -1%,0 0,0 0}}@media (prefers-reduced-motion:reduce){.chrome-arcs-fallback{animation:none!important}}"

/** Glossy chrome arcs rendered in WebGL, with a CSS fallback. */
export function ChromeArcs({
  children,
  speed = 1,
  rings = 1,
  tint,
  intensity = 1,
  interactive = true,
  label = "Chrome arcs",
  className,
  style,
  onPointerMove,
  onPointerLeave,
  ...props
}: ChromeArcsProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [fallback, setFallback] = React.useState(false)
  const pointer = React.useRef({ x: 0, on: 0 })
  const kick = React.useRef<() => void>(() => {})
  const scale = React.useRef(1)
  const tintKey = tint ? tint.join("|") : ""

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false })
    if (!gl) { setFallback(true); return }

    const program = gl.createProgram()!
    const vertexShader = compile(gl, gl.VERTEX_SHADER, VERT)
    const fragmentShader = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    gl.attachShader(program, vertexShader)
    gl.attachShader(program, fragmentShader)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { setFallback(true); return }
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, "aPos")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uniform = (name: string) => gl.getUniformLocation(program, name)
    const uRes = uniform("uRes"), uView = uniform("uView"), uMotion = uniform("uMotion"), uTint = uniform("uTint"), uSeed = uniform("uSeed")
    const probe = document.createElement("canvas")
    probe.width = probe.height = 1
    gl.uniformMatrix3fv(uTint, false, tintMatrix(tint, probe.getContext("2d", { willReadFrequently: true })))

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const moving = !reduce && speed > 0
    let cw = 0, ch = 0, ref = 1
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / Math.max(rect.width * rect.height, 1)))
      cw = Math.max(1, Math.round(rect.width * dpr))
      ch = Math.max(1, Math.round(rect.height * dpr))
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch }
      scale.current = viewScale(rect.width, rect.height)
      ref = (scale.current * rect.width) / cw
      gl.viewport(0, 0, cw, ch)
      kick.current()
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    resize()

    const shift: Spring = { x: 0, v: 0 }
    const hover: Spring = { x: 0, v: 0 }
    let raf = 0
    let visible = true
    let last = -1
    let clock = 0
    const start = performance.now()
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(frame)
    })
    intersectionObserver.observe(canvas)

    function frame(now: number) {
      raf = 0
      const dt = last < 0 ? 0 : Math.min(Math.max(now - last, 0) / 1000, 1 / 20)
      last = now
      if (moving) clock = ((now - start) / 1000) * speed
      const lap = (((clock / LOOP) % 1) + 1) % 1
      const p = pointer.current
      const on = interactive ? p.on : 0
      step(shift, on ? (p.x - 537) * PULL : 0, dt, 4)
      step(hover, on, dt, 5)
      const sway = moving ? SWAY * Math.sin(TAU * lap) : 0
      gl!.uniform2f(uRes, cw, ch)
      gl!.uniform4f(uView, VIEW_X, VIEW_Y, ref, Math.max(rings, 0.1))
      gl!.uniform3f(uMotion, lap, sway + shift.x, intensity * (1 + 0.08 * Math.max(hover.x, 0)))
      gl!.uniform1f(uSeed, moving ? Math.floor(clock * 30) % 97 : 0)
      gl!.drawArrays(gl!.TRIANGLES, 0, 3)
      const settled = Math.abs(shift.v) + Math.abs(hover.v) + Math.abs(hover.x - on) < 1e-3
      if (visible && (moving || !settled)) raf = requestAnimationFrame(frame)
    }
    kick.current = () => { if (visible && !raf) raf = requestAnimationFrame(frame) }
    raf = requestAnimationFrame(frame)

    const lost = (event: Event) => { event.preventDefault(); setFallback(true) }
    canvas.addEventListener("webglcontextlost", lost)
    return () => {
      cancelAnimationFrame(raf)
      intersectionObserver.disconnect()
      resizeObserver.disconnect()
      kick.current = () => {}
      canvas.removeEventListener("webglcontextlost", lost)
      gl.deleteProgram(program)
      gl.deleteShader(vertexShader)
      gl.deleteShader(fragmentShader)
      gl.deleteBuffer(buffer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speed, rings, tintKey, intensity, interactive, fallback])

  const track = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = rootRef.current?.getBoundingClientRect()
    if (!rect) return
    pointer.current.x = VIEW_X + (event.clientX - rect.left - rect.width / 2) * scale.current
    pointer.current.on = 1
    kick.current()
  }

  return (
    <div
      ref={rootRef}
      role={children ? undefined : "img"}
      aria-label={children ? undefined : label}
      className={className ? `chrome-arcs-root ${className}` : "chrome-arcs-root"}
      style={{ position: "relative", overflow: "hidden", background: "#000", ...style }}
      onPointerMove={(event) => { if (interactive) track(event); onPointerMove?.(event) }}
      onPointerLeave={(event) => { pointer.current.on = 0; kick.current(); onPointerLeave?.(event) }}
      {...props}
    >
      <style>{`:where(.chrome-arcs-root){width:100%;height:100%}`}</style>
      {fallback ? (
        <div aria-hidden="true" className="chrome-arcs-fallback" style={FALLBACK}>
          <style>{FALLBACK_CSS}</style>
        </div>
      ) : (
        <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", pointerEvents: "none" }} />
      )}
      {children ? <div style={{ position: "relative", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div> : null}
    </div>
  )
}

export default ChromeArcs
