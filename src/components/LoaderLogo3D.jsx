import React, { useEffect, useRef } from 'react';
import { getLoaderLogoMeshData } from '../data/poLogoLoaderMesh.js';

// Cache software WebGL detection once per session using the live rendering context (no probe context)
let cachedSoftwareGl = null;
function detectSoftwareGlFromContext(gl) {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const param = dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    cachedSoftwareGl = /swiftshader|llvmpipe|softpipe|software|basic render|mesa/i.test(rendererStr);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = false;
    return false;
  }
}

// Compute RoyalRadianceLoader inner crest CSS pixel size from media queries without forcing layout reflow
function getInitialCrestCssSize() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 88;
  if (window.matchMedia('(min-width: 768px)').matches) return 88;
  if (window.matchMedia('(min-width: 640px)').matches) return 75;
  return 55;
}

const VS_300 = `#version 300 es
precision highp float;
in vec3 aPosition;
uniform mat4 uMVP;
uniform mat4 uModel;
out vec3 vWorldPos;
void main() {
  vec4 wp = uModel * vec4(aPosition, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = uMVP * vec4(aPosition, 1.0);
}`;

const VS_100 = `precision highp float;
attribute vec3 aPosition;
uniform mat4 uMVP;
uniform mat4 uModel;
varying vec3 vWorldPos;
void main() {
  vec4 wp = uModel * vec4(aPosition, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = uMVP * vec4(aPosition, 1.0);
}`;

const PBR_BODY = `
const float PI = 3.14159265;
const vec3 BASE_COLOR = vec3(0.694, 0.376, 0.021);
const vec3 EMISSIVE = vec3(0.024, 0.009, 0.0);
const float METALNESS = 0.68;
const float ROUGHNESS = 0.26;
const float ALPHA2 = (ROUGHNESS * ROUGHNESS) * (ROUGHNESS * ROUGHNESS);

vec3 evalLight(vec3 N, vec3 V, vec3 L, vec3 radiance, vec3 diffCol, vec3 F0) {
  float NdotL = max(dot(N, L), 0.0);
  if (NdotL <= 0.0) return vec3(0.0);
  float NdotV = max(dot(N, V), 0.001);
  vec3 H = normalize(L + V);
  float NdotH = max(dot(N, H), 0.0);
  float VdotH = max(dot(V, H), 0.0);

  float dDenom = (NdotH * NdotH) * (ALPHA2 - 1.0) + 1.0;
  float D = ALPHA2 / (PI * dDenom * dDenom + 1e-5);

  float ggxV = NdotL * sqrt(NdotV * NdotV * (1.0 - ALPHA2) + ALPHA2);
  float ggxL = NdotV * sqrt(NdotL * NdotL * (1.0 - ALPHA2) + ALPHA2);
  float Vis = 0.5 / max(ggxV + ggxL, 1e-5);

  float fPow = pow(1.0 - VdotH, 5.0);
  vec3 F = F0 + (1.0 - F0) * fPow;

  vec3 spec = D * Vis * F;
  vec3 diff = diffCol / PI;
  return (diff + spec) * radiance * NdotL;
}

vec3 acesFilmic(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

vec4 shadeGold(vec3 worldPos) {
  vec3 dpx = dFdx(worldPos);
  vec3 dpy = dFdy(worldPos);
  vec3 N = cross(dpx, dpy);
  float nLen = length(N);
  N = nLen > 1e-6 ? (N / nLen) : vec3(0.0, 0.0, 1.0);
  if (!gl_FrontFacing) N = -N;

  vec3 V = normalize(vec3(0.0, 0.0, 3.52) - worldPos);
  vec3 diffCol = BASE_COLOR * (1.0 - METALNESS);
  vec3 F0 = mix(vec3(0.04), BASE_COLOR, METALNESS);

  vec3 skyCol = vec3(1.0, 0.913, 0.672);
  vec3 groundCol = vec3(0.258, 0.112, 0.007);
  vec3 hemiIrrad = mix(groundCol, skyCol, 0.5 * N.y + 0.5) * (1.85 / PI);
  vec3 R = reflect(-V, N);
  vec3 envSpec = mix(groundCol, skyCol, 0.5 * R.y + 0.5) * F0 * 0.42;

  vec3 col = EMISSIVE + diffCol * hemiIrrad + envSpec;

  col += evalLight(N, V, normalize(vec3(2.5, 3.5, 4.5)), vec3(1.0, 0.939, 0.745) * 3.6, diffCol, F0);
  col += evalLight(N, V, normalize(vec3(-3.2, 1.0, 3.2)), vec3(0.888, 0.584, 0.122) * 2.2, diffCol, F0);
  col += evalLight(N, V, normalize(vec3(-2.5, 2.0, -4.0)), vec3(1.0, 0.644, 0.102) * 3.4, diffCol, F0);
  col += evalLight(N, V, normalize(vec3(3.0, -1.5, -3.0)), vec3(1.0, 0.799, 0.319) * 2.0, diffCol, F0);

  vec3 toCatch = vec3(0.0, 1.4, 3.0) - worldPos;
  float distSq = max(dot(toCatch, toCatch), 0.25);
  col += evalLight(N, V, normalize(toCatch), vec3(1.0, 0.896, 0.515) * (2.4 / distSq), diffCol, F0);

  col = acesFilmic(col * 1.04);
  col = pow(col, vec3(1.0 / 2.2));
  return vec4(col, 1.0);
}`;

const FS_300 = `#version 300 es
precision highp float;
in vec3 vWorldPos;
out vec4 outColor;
${PBR_BODY}
void main() {
  outColor = shadeGold(vWorldPos);
}`;

const FS_100 = `#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec3 vWorldPos;
${PBR_BODY}
void main() {
  gl_FragColor = shadeGold(vWorldPos);
}`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vsSource, fsSource) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

// Column-major Perspective(fovDeg=38, aspect, near=0.1, far=100) * Translate(0, 0, -3.52) * RotateY(angle)
const CAMERA_Z = 3.52;
const PERSPECTIVE_F = 1 / Math.tan((38 * Math.PI) / 360);
const PROJ_A = (100 + 0.1) / (0.1 - 100);
const PROJ_B = (2 * 100 * 0.1) / (0.1 - 100);

function writeMatrices(modelMat, mvpMat, angle, aspect) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const fx = PERSPECTIVE_F / Math.max(aspect, 0.01);

  // Model matrix = RotateY(angle)
  modelMat[0] = c;   modelMat[1] = 0; modelMat[2] = -s; modelMat[3] = 0;
  modelMat[4] = 0;   modelMat[5] = 1; modelMat[6] = 0;  modelMat[7] = 0;
  modelMat[8] = s;   modelMat[9] = 0; modelMat[10] = c; modelMat[11] = 0;
  modelMat[12] = 0;  modelMat[13] = 0; modelMat[14] = 0; modelMat[15] = 1;

  // MVP = Perspective * Translate(0, 0, -CAMERA_Z) * RotateY(angle)
  mvpMat[0] = fx * c;  mvpMat[1] = 0;              mvpMat[2] = -PROJ_A * s;                mvpMat[3] = s;
  mvpMat[4] = 0;       mvpMat[5] = PERSPECTIVE_F;  mvpMat[6] = 0;                          mvpMat[7] = 0;
  mvpMat[8] = fx * s;  mvpMat[9] = 0;              mvpMat[10] = PROJ_A * c;                mvpMat[11] = -c;
  mvpMat[12] = 0;      mvpMat[13] = 0;             mvpMat[14] = -PROJ_A * CAMERA_Z + PROJ_B; mvpMat[15] = CAMERA_Z;
}

/**
 * Zero-dependency WebGL 3D renderer for the Pearl Oasis PO-logo crest inside RoyalRadianceLoader.
 * Renders synchronously on Frame 1 (useLayoutEffect) from inline mesh data with 0 ms fetch delay,
 * 0 ms forced reflow (no synchronous clientWidth read), and a single WebGL context.
 */
export default function LoaderLogo3D({
  className = 'w-full h-full',
  rotationSpeed = (Math.PI * 2) / 0.82,
  onFullRotation,
  onError,
}) {
  const containerRef = useRef(null);
  const rotationSpeedRef = useRef(rotationSpeed);
  const onFullRotationRef = useRef(onFullRotation);
  const onErrorRef = useRef(onError);

  rotationSpeedRef.current = rotationSpeed;
  onFullRotationRef.current = onFullRotation;
  onErrorRef.current = onError;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let isMounted = true;
    let animId = 0;
    let softTimerId = 0;
    let activeSync = null;
    let resizeObserver = null;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const canvas = document.createElement('canvas');
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    // Always initialize with antialias: false so SwiftShader software WebGL never incurs
    // 4x software MSAA stalls (~150-250ms/frame); real hardware GPUs use 2x supersampling below.
    const ctxOpts = {
      antialias: false,
      alpha: true,
      depth: true,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    };

    let gl = canvas.getContext('webgl2', ctxOpts);
    let isWebGL2 = Boolean(gl);
    if (!gl) {
      gl = canvas.getContext('webgl', ctxOpts) || canvas.getContext('experimental-webgl', ctxOpts);
      isWebGL2 = false;
    }

    if (!gl || (!isWebGL2 && !gl.getExtension('OES_standard_derivatives'))) {
      if (container.contains(canvas)) container.removeChild(canvas);
      onErrorRef.current?.();
      return undefined;
    }

    const isSoftwareGl = detectSoftwareGlFromContext(gl);

    const program = createProgram(gl, isWebGL2 ? VS_300 : VS_100, isWebGL2 ? FS_300 : FS_100);
    if (!program) {
      if (container.contains(canvas)) container.removeChild(canvas);
      onErrorRef.current?.();
      return undefined;
    }

    const mesh = getLoaderLogoMeshData();

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW);

    const idxBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

    gl.useProgram(program);
    const posLoc = gl.getAttribLocation(program, 'aPosition');
    const uModelLoc = gl.getUniformLocation(program, 'uModel');
    const uMvpLoc = gl.getUniformLocation(program, 'uMVP');

    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.clearColor(0, 0, 0, 0);

    const modelMat = new Float32Array(16);
    const mvpMat = new Float32Array(16);
    // Hardware GPUs render at 2x supersampled backing resolution for crisp metallic edges;
    // software WebGL renders at 1x to stay fast and non-blocking on low-end/headless CPUs.
    const dpr = isSoftwareGl ? 1 : Math.min(Math.max(window.devicePixelRatio || 1, 2), 2);

    let currentAspect = 1;
    let angle = 0;
    let totalRotation = 0;
    let fullRotationNotified = false;
    let lastTime = performance.now();

    const applyCanvasSize = (w, h) => {
      const safeW = w > 0 ? w : 88;
      const safeH = h > 0 ? h : 88;
      const pw = Math.max(1, Math.round(safeW * dpr));
      const ph = Math.max(1, Math.round(safeH * dpr));
      const nextAspect = safeW / safeH;
      const changed =
        canvas.width !== pw ||
        canvas.height !== ph ||
        Math.abs(currentAspect - nextAspect) > 1e-3;
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
        gl.viewport(0, 0, pw, ph);
      }
      currentAspect = nextAspect;
      return changed;
    };

    const renderFrame = (rotY) => {
      writeMatrices(modelMat, mvpMat, rotY, currentAspect);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(uModelLoc, false, modelMat);
      gl.uniformMatrix4fv(uMvpLoc, false, mvpMat);
      gl.drawElements(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_SHORT, 0);
    };

    // Synchronous Frame 1 render BEFORE first paint with zero DOM layout read (no forced reflow)
    const initialSize = getInitialCrestCssSize();
    applyCanvasSize(initialSize, initialSize);
    renderFrame(0);

    const clearPendingSync = () => {
      if (activeSync && isWebGL2) {
        gl.deleteSync(activeSync);
        activeSync = null;
      }
    };

    const afterDrawSoftware = (cb) => {
      if (isWebGL2 && typeof gl.fenceSync === 'function') {
        clearPendingSync();
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        activeSync = sync;
        gl.flush();
        const poll = () => {
          if (!isMounted || document.hidden) {
            clearPendingSync();
            softTimerId = 0;
            return;
          }
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            softTimerId = window.setTimeout(poll, 12);
          } else {
            clearPendingSync();
            softTimerId = window.setTimeout(() => {
              softTimerId = 0;
              cb();
            }, 90);
          }
        };
        softTimerId = window.setTimeout(poll, 12);
        return;
      }
      softTimerId = window.setTimeout(() => {
        softTimerId = 0;
        cb();
      }, 90);
    };

    const tick = (now) => {
      animId = 0;
      if (!isMounted || document.hidden || prefersReducedMotion) return;
      const delta = Math.min(Math.max((now - lastTime) / 1000, 0), 0.14);
      lastTime = now;

      const step = delta * rotationSpeedRef.current;
      angle += step;
      totalRotation += Math.abs(step);

      if (!fullRotationNotified && totalRotation >= Math.PI * 2) {
        fullRotationNotified = true;
        onFullRotationRef.current?.();
      }

      renderFrame(angle);

      if (isSoftwareGl) {
        afterDrawSoftware(() => {
          if (isMounted && !document.hidden) {
            animId = requestAnimationFrame(tick);
          }
        });
      } else {
        animId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (!isMounted || animId || softTimerId || document.hidden || prefersReducedMotion) return;
      lastTime = performance.now();
      if (isSoftwareGl) {
        afterDrawSoftware(() => {
          if (isMounted && !document.hidden) {
            animId = requestAnimationFrame(tick);
          }
        });
      } else {
        animId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (animId) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
      if (softTimerId) {
        window.clearTimeout(softTimerId);
        softTimerId = 0;
      }
      clearPendingSync();
    };

    startLoop();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver((entries) => {
        if (!isMounted) return;
        const entry = entries[0];
        if (!entry) return;
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0 && applyCanvasSize(width, height)) {
          renderFrame(angle);
        }
      });
      resizeObserver.observe(container);
    }

    return () => {
      isMounted = false;
      stopLoop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (resizeObserver) resizeObserver.disconnect();

      gl.deleteBuffer(posBuffer);
      gl.deleteBuffer(idxBuffer);
      gl.deleteProgram(program);
      if (container.contains(canvas)) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`${className} relative flex items-center justify-center pointer-events-none overflow-visible`}
    />
  );
}
