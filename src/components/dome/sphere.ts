import { CLIPS, isPortrait, SHEET } from "./clips";

/*
 * Kubah video di satu kanvas WebGL. Tampilan dan cara pakainya mengikuti Dome Gallery dari React Bits
 * (seret untuk memutar, ketuk untuk membuka), tetapi semua ubin memakai satu video gabungan dan
 * digambar dalam satu perintah supaya tetap ringan di ponsel.
 */

const DEG = Math.PI / 180;
/** Jarak kamera dari pusat bola berjari-jari 1. */
const CAMERA = 3;
const COLUMNS = 30;
const GAP = 0.8;
const MAX_LATITUDE = 74;
/** Tiap ubin dipecah jadi kisi supaya melengkung mengikuti bola. */
const GRID = 5;
const MAX_PITCH = 28 * DEG;

type Tile = { lon: number; lat: number; w: number; h: number; clip: number };

/** Menyusun ubin per kolom, dan memilih klip yang paling jauh dari kembarannya. */
function layoutTiles(): Tile[] {
  const width = 360 / COLUMNS - GAP;
  const tiles: Tile[] = [];
  const used = CLIPS.map(() => 0);

  for (let column = 0; column < COLUMNS; column++) {
    const lon = column * (360 / COLUMNS) - 180;
    let edge = -MAX_LATITUDE - ((column * 37) % 11);
    while (edge < MAX_LATITUDE) {
      let best = 0;
      let bestScore = -Infinity;
      CLIPS.forEach((clip, index) => {
        let nearest = 90;
        for (const tile of tiles) {
          if (CLIPS[tile.clip].group !== clip.group) continue;
          const dLon = Math.abs(((lon - tile.lon + 540) % 360) - 180);
          nearest = Math.min(nearest, Math.hypot(dLon, edge + 5 - tile.lat));
        }
        const score = Math.min(nearest, 60) - used[index] * 6 + ((index * 7 + column * 5) % 9) * 0.3;
        if (score > bestScore) [best, bestScore] = [index, score];
      });
      const height = isPortrait(CLIPS[best]) ? (width * 4) / 3 : (width * 3) / 4;
      tiles.push({ lon, lat: edge + height / 2, w: width, h: height, clip: best });
      used[best] += 1;
      edge += height + GAP;
    }
  }
  return tiles;
}

const VERTEX = `#version 300 es
in vec2 aLocal;
in vec4 aTile;   // lon, lat, lebar, tinggi (radian)
in vec4 aCell;   // kotak di video gabungan (0..1)
in float aRand;
uniform float uForm;
uniform vec2 uRotation;
uniform vec2 uFocal;
out vec2 vLocal;
out vec2 vSize;
out vec2 vUv;
out float vShade;
void main() {
  float t = clamp(uForm * 1.7 - aRand * 0.7, 0.0, 1.0);
  float e = 1.0 - pow(1.0 - t, 3.0);
  float lon = aTile.x + aLocal.x * aTile.z * e + (1.0 - e) * (2.0 + aRand * 3.0);
  float lat = aTile.y + aLocal.y * aTile.w * e;
  float radius = e * (1.0 + 0.45 * sin(3.14159 * e));
  vec3 p = vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
  float cy = cos(uRotation.y), sy = sin(uRotation.y);
  p = vec3(cy * p.x + sy * p.z, p.y, cy * p.z - sy * p.x);
  float cx = cos(uRotation.x), sx = sin(uRotation.x);
  p = vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);
  vec3 toCamera = normalize(vec3(0.0, 0.0, ${CAMERA.toFixed(1)}) - p);
  vShade = smoothstep(-0.02, 0.42, dot(p, toCamera));
  p *= radius;
  float depth = ${CAMERA.toFixed(1)} - p.z;
  gl_Position = vec4(p.xy * uFocal, 0.0, depth);
  vLocal = aLocal;
  vSize = vec2(aTile.z * cos(aTile.y), aTile.w);
  vUv = aCell.xy + vec2(aLocal.x + 0.5, 0.5 - aLocal.y) * aCell.zw;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vLocal;
in vec2 vSize;
in vec2 vUv;
in float vShade;
uniform sampler2D uVideo;
out vec4 color;
void main() {
  // Sudut membulat dengan tepi halus.
  float radius = min(vSize.x, vSize.y) * 0.13;
  vec2 q = abs(vLocal) * vSize - vSize * 0.5 + radius;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  float alpha = 1.0 - smoothstep(-fwidth(d), 0.0, d);
  color = vec4(texture(uVideo, vUv).rgb * vShade, 1.0) * alpha;
}`;

/** Letak ubin di layar (px CSS), untuk animasi membesar saat dibuka. */
export type TileRect = { x: number; y: number; width: number; height: number };

export type Dome = {
  /** Diatur GSAP mengikuti scroll. */
  state: { form: number; zoom: number; spin: number };
  resize: () => void;
  upload: (source: TexImageSource) => void;
  render: () => void;
  turn: (yaw: number, pitch: number) => void;
  pick: (x: number, y: number) => { clip: number; rect: TileRect } | null;
  dispose: () => void;
};

export function createDome(canvas: HTMLCanvasElement): Dome | null {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const tiles = layoutTiles();
  const vertices: number[] = [];
  const indices: number[] = [];
  tiles.forEach((tile, t) => {
    const [x, y, w, h] = CLIPS[tile.clip].cell;
    // Masuk 1.5px supaya klip tetangga tidak ikut terbaca di tepi.
    const cell = [(x + 1.5) / SHEET.width, (y + 1.5) / SHEET.height, (w - 3) / SHEET.width, (h - 3) / SHEET.height];
    const random = ((t * 0.61803) % 1 + 1) % 1;
    const first = vertices.length / 11;
    for (let row = 0; row <= GRID; row++) {
      for (let col = 0; col <= GRID; col++) {
        vertices.push(col / GRID - 0.5, row / GRID - 0.5, tile.lon * DEG, tile.lat * DEG, tile.w * DEG, tile.h * DEG, ...cell, random);
        if (row === GRID || col === GRID) continue;
        const a = first + row * (GRID + 1) + col;
        const b = a + GRID + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  });

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  let offset = 0;
  for (const [name, size] of [
    ["aLocal", 2],
    ["aTile", 4],
    ["aCell", 4],
    ["aRand", 1],
  ] as const) {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 44, offset);
    offset += size * 4;
  }

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([40, 20, 24]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  gl.enable(gl.CULL_FACE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [uForm, uRotation, uFocal] = [uniform("uForm"), uniform("uRotation"), uniform("uFocal")];
  const state = { form: 0, zoom: 0, spin: 0 };
  let yaw = 0;
  let pitch = 0;
  let width = 1;
  let height = 1;

  /** Panjang fokus dalam px, dari jari-jari bola yang diinginkan di layar. */
  const focal = () => {
    const small = Math.min(width, height) * 0.36;
    const large = Math.max(height * 0.53, width * 0.56);
    const radius = small * Math.pow(large / small, state.zoom);
    return radius * Math.sqrt(CAMERA * CAMERA - 1);
  };

  const resize = () => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();

  return {
    state,
    resize,
    upload: (source) => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source),
    render: () => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (state.form <= 0) return;
      const f = focal();
      gl.uniform1f(uForm, state.form);
      gl.uniform2f(uRotation, pitch, yaw + state.spin);
      gl.uniform2f(uFocal, (f * 2) / width, (f * 2) / height);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    },
    turn: (dYaw, dPitch) => {
      yaw += dYaw;
      pitch = Math.min(MAX_PITCH, Math.max(-MAX_PITCH, pitch + dPitch));
    },
    pick: (x, y) => {
      // Sinar dari kamera ke titik yang diketuk, lalu dibalik putarannya untuk mencari ubinnya.
      const f = focal();
      const [dx, dy] = [(x - width / 2) / f, (height / 2 - y) / f];
      const a = dx * dx + dy * dy + 1;
      const discriminant = CAMERA * CAMERA - a * (CAMERA * CAMERA - 1);
      if (discriminant < 0) return null;
      const t = (CAMERA - Math.sqrt(discriminant)) / a;
      const p = [dx * t, dy * t, CAMERA - t];
      const [cx, sx] = [Math.cos(pitch), Math.sin(pitch)];
      const [py, pz] = [cx * p[1] + sx * p[2], cx * p[2] - sx * p[1]];
      const angle = yaw + state.spin;
      const [cy, sy] = [Math.cos(angle), Math.sin(angle)];
      const lon = Math.atan2(cy * p[0] - sy * pz, cy * pz + sy * p[0]) / DEG;
      const lat = Math.asin(Math.max(-1, Math.min(1, py))) / DEG;
      // Celah di antara ubin ikut dihitung supaya ketukan tidak pernah meleset.
      const EDGE = 0.01;
      const tile = tiles.find(
        (item) => Math.abs(((lon - item.lon + 540) % 360) - 180) <= (item.w + GAP) / 2 + EDGE && Math.abs(lat - item.lat) <= (item.h + GAP) / 2 + EDGE,
      );
      if (!tile) return null;
      const scale = (f / (CAMERA - p[2])) * DEG;
      const rect = { width: tile.w * scale * Math.cos(tile.lat * DEG), height: tile.h * scale };
      return { clip: tile.clip, rect: { ...rect, x: x - rect.width / 2, y: y - rect.height / 2 } };
    },
    dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
