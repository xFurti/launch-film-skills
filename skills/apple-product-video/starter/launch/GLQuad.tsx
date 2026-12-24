/**
 * GLQuad — minimal deterministic full-screen WebGL2 fragment-shader canvas for Remotion.
 *
 * Usage:
 *   <GLQuad width={1920} height={1080} frag={FRAG} uniforms={{ uTime: frame / 60, uColor: [1, 0.5, 0] }}
 *           textures={{ uText: someCanvasOrImage }} />
 *
 * - The shader is re-drawn synchronously in useLayoutEffect every time `uniforms` change, so the
 *   output is a pure function of the props (and therefore of useCurrentFrame()). No RAF, no clock.
 * - `frag` is a GLSL ES 3.00 fragment shader body; it receives `in vec2 vUv` (0..1, y up) and must write
 *   `out vec4 outColor` (premultiplied alpha). Uniform types are inferred from the JS value:
 *   number -> float, [a,b] -> vec2, [a,b,c] -> vec3, [a,b,c,d] -> vec4, number[] (len>4, multiple of 4)
 *   -> vec4 array (declare `uniform vec4 uName[N]`). Textures: HTMLCanvasElement | HTMLImageElement.
 * - Canvas is premultipliedAlpha, so transparent areas composite over the DOM underneath.
 * Requires `--gl=angle-egl` (or angle) when rendering headless.
 */
import React, { useLayoutEffect, useRef } from "react";

const VERT = `#version 300 es
in vec2 aPos; out vec2 vUv;
void main(){ vUv = aPos*0.5+0.5; gl_Position = vec4(aPos,0.,1.); }`;

type U = number | number[];
type Tex = HTMLCanvasElement | HTMLImageElement | OffscreenCanvas;

interface GLState {
  gl: WebGL2RenderingContext;
  prog: WebGLProgram;
  locs: Map<string, WebGLUniformLocation | null>;
  texs: Map<string, WebGLTexture>;
  frag: string;
}

const compile = (gl: WebGL2RenderingContext, type: number, src: string) => {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error("GLQuad shader error: " + gl.getShaderInfoLog(s) + "\n" + src);
  }
  return s;
};

export const GLQuad: React.FC<{
  width: number;
  height: number;
  frag: string;
  uniforms: Record<string, U>;
  textures?: Record<string, Tex | null | undefined>;
  /** bump to force a texture re-upload (e.g. when a 2D canvas was redrawn) */
  textureVersion?: number | string;
  style?: React.CSSProperties;
}> = ({ width, height, frag, uniforms, textures, textureVersion, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<GLState | null>(null);

  useLayoutEffect(() => {
    const cv = ref.current!;
    let s = st.current;
    if (!s || s.frag !== frag) {
      const gl = cv.getContext("webgl2", { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false })!;
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, frag));
      gl.bindAttribLocation(prog, 0, "aPos");
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("GLQuad link: " + gl.getProgramInfoLog(prog));
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      s = st.current = { gl, prog, locs: new Map(), texs: new Map(), frag };
    }
    const { gl, prog, locs, texs } = s;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.useProgram(prog);
    const loc = (n: string) => {
      if (!locs.has(n)) locs.set(n, gl.getUniformLocation(prog, n));
      return locs.get(n)!;
    };
    for (const [n, v] of Object.entries(uniforms)) {
      const l = loc(n);
      if (l === null) continue;
      if (typeof v === "number") gl.uniform1f(l, v);
      else if (v.length === 2) gl.uniform2fv(l, v);
      else if (v.length === 3) gl.uniform3fv(l, v);
      else gl.uniform4fv(l, v);
    }
    let unit = 0;
    for (const [n, img] of Object.entries(textures ?? {})) {
      const l = loc(n);
      if (!img || l === null) continue;
      let t = texs.get(n);
      if (!t) {
        t = gl.createTexture()!;
        texs.set(n, t);
      }
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img as TexImageSource);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(l, unit);
      unit++;
    }
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
  });
  // textureVersion is only used to trigger re-render; layout effect runs every render anyway.
  void textureVersion;
  return <canvas ref={ref} width={width} height={height} style={{ position: "absolute", left: 0, top: 0, width, height, ...style }} />;
};
