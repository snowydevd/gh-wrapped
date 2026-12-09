"use client";

import { useEffect, useRef } from "react";

/**
 * Animated "thermal" liquid field: domain-warped noise mapped through a
 * banded colour ramp (black → rim → mid → light → core), the look of the
 * 2026 Wrapped key art. One canvas, rendered at half resolution: the field is
 * soft by design, so the saving is free.
 */

export type Palette = {
  bg: string;
  rim: string;
  mid: string;
  light: string;
  core: string;
};

export type LiquidScene = {
  palette: Palette;
  /** 0–1. Higher means less liquid and more black. */
  cut: number;
  /** Where the liquid sits, in field units. */
  offset: [number, number];
  /** Noise scale; bigger means smaller blobs. */
  zoom: number;
  /**
   * -1–1. Positive pulls the liquid into a wide band across the middle, so
   * whatever sits there has colour behind it; negative pushes it out to the
   * edges. 0 = no bias.
   */
  focus?: number;
  /** Centre of the focus band, 0–1 from the top-left. Default [0.5, 0.42]. */
  focusAt?: [number, number];
  /** Focus centre used when the canvas is landscape. Defaults to focusAt. */
  focusAtWide?: [number, number];
};

export const palettes = {
  thermal: {
    bg: "#0b0b0c",
    rim: "#5b45e8",
    mid: "#5e8a1f",
    light: "#cfeee6",
    core: "#ffc562",
  },
  lilac: {
    bg: "#16132a",
    rim: "#3b2fc9",
    mid: "#7d84ff",
    light: "#c9f0ff",
    core: "#cdf564",
  },
  acid: {
    bg: "#0b0d0a",
    rim: "#1f6b2a",
    mid: "#3fae4a",
    light: "#cdf564",
    core: "#f4ffd0",
  },
  heat: {
    bg: "#0b0b0c",
    rim: "#2b3cff",
    mid: "#ff5c6c",
    light: "#43e8d8",
    core: "#eaf8ff",
  },
  sunset: {
    bg: "#120d1f",
    rim: "#6b3df0",
    mid: "#ff5c8a",
    light: "#ffc562",
    core: "#fff4d6",
  },
} satisfies Record<string, Palette>;

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_cut;
uniform float u_zoom;
uniform vec2 u_offset;
uniform float u_focus;
uniform vec2 u_focusAt;
uniform vec3 u_bg;
uniform vec3 u_rim;
uniform vec3 u_mid;
uniform vec3 u_light;
uniform vec3 u_core;

vec3 hash3(vec2 p) {
  vec3 q = vec3(dot(p, vec2(127.1, 311.7)),
                dot(p, vec2(269.5, 183.3)),
                dot(p, vec2(419.2, 371.9)));
  return fract(sin(q) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash3(i).x;
  float b = hash3(i + vec2(1.0, 0.0)).x;
  float c = hash3(i + vec2(0.0, 1.0)).x;
  float d = hash3(i + vec2(1.0, 1.0)).x;
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = r * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res.xy) / min(u_res.x, u_res.y);
  p = p * u_zoom * 0.55 + u_offset;

  float t = u_time * 0.06;
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3 - t)));
  vec2 r = vec2(fbm(p + 1.8 * q + vec2(1.7, 9.2) + 0.6 * t),
                fbm(p + 1.8 * q + vec2(8.3, 2.8) - 0.4 * t));
  float f = fbm(p + 1.6 * r);

  // Centre bias: lift the field inside a wide horizontal ellipse.
  // u_focusAt is top-down; gl_FragCoord is bottom-up.
  vec2 fc = vec2(u_focusAt.x, 1.0 - u_focusAt.y);
  float band = length((uv - fc) * vec2(1.25, 2.4));
  f += u_focus * (1.0 - smoothstep(0.15, 0.85, band));

  // Normalise the field to 0..1 above the cut, then band it.
  float v = clamp((f - u_cut) / (1.0 - u_cut) * 2.2, 0.0, 1.0);

  vec3 col = u_bg;
  col = mix(col, u_rim, smoothstep(0.00, 0.06, v));
  col = mix(col, u_mid, smoothstep(0.12, 0.24, v));
  col = mix(col, u_light, smoothstep(0.30, 0.46, v));
  col = mix(col, u_core, smoothstep(0.58, 0.80, v));

  // A thin glowing rim where the liquid meets black.
  float rim = smoothstep(0.0, 0.04, v) * (1.0 - smoothstep(0.04, 0.14, v));
  col += u_rim * rim * 0.6;

  // Grain.
  float g = hash3(gl_FragCoord.xy + fract(u_time) * 100.0).x - 0.5;
  col += g * 0.06;

  gl_FragColor = vec4(col, 1.0);
}
`;

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

type State = {
  bg: number[];
  rim: number[];
  mid: number[];
  light: number[];
  core: number[];
  cut: number;
  zoom: number;
  focus: number;
  focusAt: number[];
  focusAtWide: number[];
  offset: number[];
};

function toState(scene: LiquidScene): State {
  return {
    bg: hexToRgb(scene.palette.bg),
    rim: hexToRgb(scene.palette.rim),
    mid: hexToRgb(scene.palette.mid),
    light: hexToRgb(scene.palette.light),
    core: hexToRgb(scene.palette.core),
    cut: scene.cut,
    zoom: scene.zoom,
    focus: scene.focus ?? 0,
    focusAt: [...(scene.focusAt ?? [0.5, 0.42])],
    focusAtWide: [...(scene.focusAtWide ?? scene.focusAt ?? [0.5, 0.42])],
    offset: [...scene.offset],
  };
}

function lerpArr(a: number[], b: number[], k: number) {
  for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * k;
}

export function LiquidBackground({
  scene,
  className,
  resolution = 0.5,
}: {
  scene: LiquidScene;
  className?: string;
  /** Render scale vs CSS pixels. The field is soft, so low values are fine. */
  resolution?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetRef = useRef<State>(toState(scene));

  useEffect(() => {
    targetRef.current = toState(scene);
  }, [scene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      antialias: false,
      premultipliedAlpha: false,
    });
    if (!gl) return; // CSS fallback background stays visible.

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        console.error("LiquidBackground shader:", gl.getShaderInfoLog(s));
      }
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uRes = u("u_res");
    const uTime = u("u_time");
    const uCut = u("u_cut");
    const uZoom = u("u_zoom");
    const uOffset = u("u_offset");
    const uFocus = u("u_focus");
    const uFocusAt = u("u_focusAt");
    const uCols = {
      bg: u("u_bg"),
      rim: u("u_rim"),
      mid: u("u_mid"),
      light: u("u_light"),
      core: u("u_core"),
    };

    const current: State = structuredClone(targetRef.current);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const resize = () => {
      const w = Math.max(1, Math.floor(canvas.clientWidth * resolution));
      const h = Math.max(1, Math.floor(canvas.clientHeight * resolution));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let raf = 0;
    const start = performance.now();
    const frame = (now: number) => {
      // Hidden (display: none, e.g. the desktop-only backdrop on a phone):
      // keep the loop alive but skip the GPU work.
      if (canvas.clientWidth === 0) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const target = targetRef.current;
      const k = 0.045;
      lerpArr(current.bg, target.bg, k);
      lerpArr(current.rim, target.rim, k);
      lerpArr(current.mid, target.mid, k);
      lerpArr(current.light, target.light, k);
      lerpArr(current.core, target.core, k);
      lerpArr(current.offset, target.offset, k * 0.6);
      current.cut += (target.cut - current.cut) * k;
      current.zoom += (target.zoom - current.zoom) * k;
      current.focus += (target.focus - current.focus) * k;
      const wide = canvas.clientWidth > canvas.clientHeight * 1.2;
      lerpArr(current.focusAt, wide ? target.focusAtWide : target.focusAt, k);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduced ? 12 : (now - start) / 1000);
      gl.uniform1f(uCut, current.cut);
      gl.uniform1f(uZoom, current.zoom);
      gl.uniform1f(uFocus, current.focus);
      gl.uniform2f(uFocusAt, current.focusAt[0], current.focusAt[1]);
      gl.uniform2f(uOffset, current.offset[0], current.offset[1]);
      gl.uniform3fv(uCols.bg, current.bg);
      gl.uniform3fv(uCols.rim, current.rim);
      gl.uniform3fv(uCols.mid, current.mid);
      gl.uniform3fv(uCols.light, current.light);
      gl.uniform3fv(uCols.core, current.core);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      // Free our resources but keep the context: React may run this effect
      // again on the same canvas (Strict Mode), and a lost context can't be
      // reused.
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [resolution]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={className}
      style={{
        background: `radial-gradient(80% 60% at 30% 30%, ${scene.palette.rim}, ${scene.palette.bg} 70%)`,
      }}
    />
  );
}
