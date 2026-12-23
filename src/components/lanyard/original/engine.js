// Source: 3YbwX6mUYgDDE3KFyfWi / SLSQGFrol, published by the owner at
// experienced-pages-413006.framer.app, build DSfsERt0SRZ0UTA0QUIQpINef7dZfYC5VqWgN0BAfbs.DgLN6gl6.mjs.
// Recovered from the published module. Removed Framer's controls, startup and wrapper.
// The runtime's window alias is provided directly here.
const browser = globalThis.window;
function defineField(e, t, n) {
  return t in e ? Object.defineProperty(e, t, {
    value: n,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = n, e;
}
function rotateAboutAxis(e, t, n) {
  let r = Math.cos(n),
    i = Math.sin(n),
    a = t,
    o = cross(a, e),
    s = dot(a, e);
  return [e[0] * r + o[0] * i + a[0] * s * (1 - r), e[1] * r + o[1] * i + a[1] * s * (1 - r), e[2] * r + o[2] * i + a[2] * s * (1 - r)];
}
function basisMatrix(e, t, n, r, i = 1) {
  return new Float32Array([e[0] * i, e[1] * i, e[2] * i, 0, t[0] * i, t[1] * i, t[2] * i, 0, n[0] * i, n[1] * i, n[2] * i, 0, r[0], r[1], r[2], 1]);
}
function rgb(e, t = [.5, .5, .5]) {
  if (typeof document > `u`) return t;
  if (/^#[0-9a-f]{6}$/i.test(e)) {
    return [1, 3, 5].map(start => parseInt(e.slice(start, start + 2), 16) / 255);
  }
  if (!colorContext) {
    let e = document.createElement(`canvas`);
    e.width = e.height = 1;
    colorContext = e.getContext(`2d`, {
      willReadFrequently: !0
    });
  }
  if (!colorContext) return t;
  colorContext.clearRect(0, 0, 1, 1);
  colorContext.fillStyle = `#000`;
  colorContext.fillStyle = e;
  colorContext.fillRect(0, 0, 1, 1);
  let n = colorContext.getImageData(0, 0, 1, 1).data;
  return [n[0] / 255, n[1] / 255, n[2] / 255];
}
function loadImage(e) {
  return new Promise(t => {
    if (!e || typeof Image > `u`) return t(null);
    let n = new Image();
    n.crossOrigin = `anonymous`;
    n.decoding = `async`;
    n.onload = () => t(n);
    n.onerror = () => t(null);
    n.src = e;
  });
}
function fontStyle(e, t, n, r) {
  let i = e?.fontFamily || n,
    a = e?.fontWeight || r;
  return `${e?.fontStyle === `italic` ? `italic ` : ``}${a} ${t}px ${i}`;
}
function letterSpacing(e, t, n) {
  let r = e;
  `letterSpacing` in r && (r.letterSpacing = `${t * n}px`);
}
async function weaveStrap(e, cancelled) {
  let t = weaveWidth,
    n = (e.strapText || ``).toUpperCase(),
    r = document.createElement(`canvas`).getContext(`2d`),
    i = 196,
    a = fontStyle(e.labelFont, i, `ui-monospace, SFMono-Regular, Menlo, monospace`, 600);
  r.font = a;
  letterSpacing(r, .04, i);
  let o = n ? r.measureText(n).width : 0;
  o + 440 > 4e3 && (i = Math.max(80, Math.floor(3560 / o * i)), a = fontStyle(e.labelFont, i, `ui-monospace, SFMono-Regular, Menlo, monospace`, 600), r.font = a, letterSpacing(r, .04, i), o = r.measureText(n).width);
  let s = Math.ceil(Math.max(1024, Math.min(4096, o + 440)) / 28) * 28,
    c = document.createElement(`canvas`);
  c.width = t;
  c.height = s;
  let l = c.getContext(`2d`);
  n && (l.save(), l.translate(t / 2, 220), l.rotate(Math.PI / 2), l.font = a, letterSpacing(l, .04, i), l.fillStyle = `#fff`, l.textBaseline = `middle`, l.fillText(n, 0, 6), l.restore());
  let u = l.getImageData(0, 0, t, s).data,
    d = rgb(e.strapColor),
    f = rgb(e.strapTextColor),
    p = document.createElement(`canvas`);
  p.width = t;
  p.height = s;
  let m = document.createElement(`canvas`);
  m.width = t;
  m.height = s;
  let h = p.getContext(`2d`),
    g = m.getContext(`2d`),
    _ = h.createImageData(t, s),
    v = g.createImageData(t, s),
    y = 1234567,
    b = () => (y = y * 1664525 + 1013904223 >>> 0, y / 4294967296),
    x = new Float32Array(t);
  // The native weave has ~2 million pixels. Cache column and row terms, and
  // hand control back to scrolling and pointer input between short batches.
  const warp = new Float64Array(t);
  const offset = new Uint8Array(t);
  for (let col = 0; col < t; col++) {
    x[col] = b() - .5;
    const period = Math.min(col, t - 1 - col) < 30 ? 12 : 30;
    warp[col] = (.5 + .5 * Math.cos(2 * Math.PI * col / period)) ** .45;
    offset[col] = Math.floor(col / period) % 2;
  }
  let batchStart = performance.now();
  for (let e = 0; e < s; e++) {
    if (e % 32 === 0 && performance.now() - batchStart >= 6) {
      if (globalThis.scheduler?.yield) await globalThis.scheduler.yield();
      else await new Promise(resolve => setTimeout(resolve, 0));
      if (cancelled()) return null;
      batchStart = performance.now();
    }
    const even = .5 + .5 * Math.cos(2 * Math.PI * e / 14);
    const odd = .5 + .5 * Math.cos(2 * Math.PI * (e + 7) / 14);
    for (let n = 0; n < t; n++) {
      let r = Math.min(n, t - 1 - n),
        i = r < 30,
        s = warp[n],
        l = offset[n] ? odd : even,
        p = (b() - .5) * .18 + x[n] * .25,
        m = .66 * s + .28 * l * s + .04 + p * .45;
      i && (m = m * .9 + .12);
      r < 4 && (m *= .6);
      m = Math.max(0, Math.min(1, m));
      let h = .52 + .62 * m + p * .1,
        g = (e * t + n) * 4,
        y = u[g + 3] / 255 * (.82 + .3 * m),
        S = .7 + .3 * Math.min(1, r / 10);
      for (let e = 0; e < 3; e++) {
        let t = d[e] * h + .075 * m * m,
          n = f[e] * (.9 + .12 * m),
          r = (t * (1 - y) + n * y) * S;
        _.data[g + e] = Math.max(0, Math.min(255, Math.round(r * 255)));
      }
      _.data[g + 3] = 255;
      let C = Math.round(m * 255);
      v.data[g] = v.data[g + 1] = v.data[g + 2] = C;
      v.data[g + 3] = 255;
    }
  }
  return h.putImageData(_, 0, 0), g.putImageData(v, 0, 0), {
    color: p,
    height: m,
    tile: s
  };
}
function roundedOutline() {
  let e = [],
    t = cardWidth / 2 - radius,
    n = cardHeight / 2 - radius,
    r = [[t, n, 0], [-.31, n, Math.PI / 2], [-.31, -.45, Math.PI], [t, -.45, 3 * Math.PI / 2]];
  for (let [t, n, i] of r) for (let r = 0; r <= 10; r++) {
    let a = i + r / 10 * (Math.PI / 2);
    e.push([t + Math.cos(a) * radius, n + Math.sin(a) * radius, Math.cos(a), Math.sin(a)]);
  }
  return e;
}
function cardGeometry() {
  let e = roundedOutline(),
    t = [];
  for (let n = 0; n < e.length; n++) {
    let r = e[n],
      i = e[(n + 1) % e.length];
    t.push(0, 0, 0, 0, 0, r[0], r[1], 0, 0, 0, i[0], i[1], 0, 0, 0);
  }
  let n = [];
  for (let t = 0; t <= e.length; t++) {
    let r = e[t % e.length];
    n.push(r[0], r[1], 1, r[2], r[3], r[0], r[1], -1, r[2], r[3]);
  }
  return {
    face: new Float32Array(t),
    side: new Float32Array(n),
    sideCount: (e.length + 1) * 2
  };
}
function tube(e, t, n, r, i = !0) {
  let a = e.length,
    o = [];
  for (let t = 0; t < a; t++) {
    let n = e[Math.max(0, t - 1)],
      r = e[Math.min(a - 1, t + 1)];
    o.push(normalize(sub(r, n)));
  }
  let s = Math.abs(o[0][0]) < .9 ? normalize(cross(o[0], [1, 0, 0])) : normalize(cross(o[0], [0, 1, 0])),
    c = [];
  for (let r = 0; r < a; r++) {
    s = normalize(sub(s, scale(o[r], dot(s, o[r]))));
    let i = cross(o[r], s),
      a = [];
    for (let o = 0; o <= n; o++) {
      let c = o / n * Math.PI * 2,
        l = add(scale(s, Math.cos(c)), scale(i, Math.sin(c)));
      a.push({
        p: add(e[r], scale(l, t)),
        n: l
      });
    }
    c.push(a);
  }
  let l = e => r.push(e.p[0], e.p[1], e.p[2], e.n[0], e.n[1], e.n[2]);
  for (let e = 0; e < a - 1; e++) for (let t = 0; t < n; t++) {
    let n = c[e][t],
      r = c[e][t + 1],
      i = c[e + 1][t],
      a = c[e + 1][t + 1];
    l(n);
    l(i);
    l(r);
    l(r);
    l(i);
    l(a);
  }
  if (i) for (let [t, i] of [[0, -1], [a - 1, 1]]) {
    let a = e[t],
      s = scale(o[t], i);
    for (let e = 0; e < n; e++) {
      let n = c[t][e],
        i = c[t][e + 1];
      r.push(a[0], a[1], a[2], s[0], s[1], s[2]);
      r.push(n.p[0], n.p[1], n.p[2], s[0], s[1], s[2]);
      r.push(i.p[0], i.p[1], i.p[2], s[0], s[1], s[2]);
    }
  }
}
function box(e, t, n) {
  let [r, i, a] = e,
    [o, s, c] = t,
    l = [[[1, 0, 0], [[o, i, a], [o, s, a], [o, s, c], [o, i, c]]], [[-1, 0, 0], [[r, i, c], [r, s, c], [r, s, a], [r, i, a]]], [[0, 1, 0], [[r, s, a], [r, s, c], [o, s, c], [o, s, a]]], [[0, -1, 0], [[r, i, c], [r, i, a], [o, i, a], [o, i, c]]], [[0, 0, 1], [[r, i, c], [o, i, c], [o, s, c], [r, s, c]]], [[0, 0, -1], [[o, i, a], [r, i, a], [r, s, a], [o, s, a]]]];
  for (let [e, t] of l) for (let r of [0, 1, 2, 0, 2, 3]) n.push(t[r][0], t[r][1], t[r][2], e[0], e[1], e[2]);
}
function ring(e, t, n, r = 48) {
  let i = [];
  for (let a = 0; a <= r; a++) {
    let o = a / r * Math.PI * 2;
    i.push(n === `xy` ? [e[0] + Math.cos(o) * t, e[1] + Math.sin(o) * t, e[2]] : [e[0], e[1] + Math.cos(o) * t, e[2] + Math.sin(o) * t]);
  }
  return i;
}
function connectorGeometry() {
  let e = [];
  return tube(ring([-.0075 * .95, 0, 0], linkRadius, `yz`, 56), linkThickness, 12, e, !1), tube(ring([linkThickness * .95, 0, 0], linkRadius, `yz`, 56), linkThickness, 12, e, !1), new Float32Array(e);
}
function buckleGeometry() {
  let e = [],
    t = strapWidth * .55,
    n = .0065;
  box([-.05500000000000001, .004, -.0065], [t, .041999999999999996, n], e);
  tube([[-.05500000000000001, .004, 0], [t, .004, 0]], n, 12, e);
  tube([[-.05500000000000001, .041999999999999996, 0], [t, .041999999999999996, 0]], n, 12, e);
  for (let n of [.016, .03]) tube([[-.05280000000000001, n, -.0065], [t * .96, n, -.0065]], .0022, 8, e);
  return tube(ring([0, buckleHeight, 0], .013, `xy`, 32), .0048, 10, e, !1), tube([[0, .041999999999999996, 0], [0, .052000000000000005, 0]], .005, 10, e), new Float32Array(e);
}
function eyeletGeometry() {
  let e = [];
  for (let t of [.0095, -.016 / 2 - .0015]) tube(ring([0, holeY, t], .0305, `xy`, 48), .0055, 10, e, !1);
  let t = [];
  for (let e = 0; e < 40; e++) {
    let n = e / 40 * Math.PI * 2,
      r = (e + 1) / 40 * Math.PI * 2,
      i = (e, t) => [Math.cos(e) * holeRadius, holeY + Math.sin(e) * holeRadius, t, -Math.cos(e), -Math.sin(e), 0],
      a = .0095,
      o = [i(n, a), i(r, a), i(r, -.0095), i(n, a), i(r, -.0095), i(n, -.0095)];
    for (let e of o) t.push(...e);
  }
  return new Float32Array([...e, ...t]);
}
function spline(e, t) {
  let n = [],
    r = e.length;
  for (let i = 0; i < r - 1; i++) {
    let a = e[Math.max(0, i - 1)],
      o = e[i],
      s = e[i + 1],
      c = e[Math.min(r - 1, i + 2)];
    for (let e = 0; e < t; e++) {
      let r = e / t,
        i = r * r,
        l = i * r,
        u = e => .5 * (2 * o[e] + (-a[e] + s[e]) * r + (2 * a[e] - 5 * o[e] + 4 * s[e] - c[e]) * i + (-a[e] + 3 * o[e] - 3 * s[e] + c[e]) * l);
      n.push([u(0), u(1), u(2)]);
    }
  }
  return n.push(e[r - 1]), n;
}
function compileProgram(e, t, n) {
  let r = (t, n) => {
      let r = e.createShader(t);
      if (e.shaderSource(r, n), e.compileShader(r), !e.getShaderParameter(r, e.COMPILE_STATUS)) throw Error(e.getShaderInfoLog(r) || `shader`);
      return r;
    },
    i = e.createProgram();
  if (e.attachShader(i, r(e.VERTEX_SHADER, t)), e.attachShader(i, r(e.FRAGMENT_SHADER, n)), e.linkProgram(i), !e.getProgramParameter(i, e.LINK_STATUS)) throw Error(e.getProgramInfoLog(i) || `link`);
  let a = {},
    o = e.getProgramParameter(i, e.ACTIVE_UNIFORMS);
  for (let t = 0; t < o; t++) {
    let n = e.getActiveUniform(i, t);
    a[n.name] = e.getUniformLocation(i, n.name);
  }
  return {
    p: i,
    u: a
  };
}
function createLanyard(canvas, options) {
  const hooks = options;
  let context = canvas.getContext(`webgl2`, {
    antialias: !0,
    alpha: !0,
    premultipliedAlpha: !0,
    powerPreference: `high-performance`
  });
  if (!context) return null;
  // Composite the original shadow below the headline. A separate low-resolution
  // pass keeps its soft penumbra without tinting the foreground letters.
  const shadowGL = options.shadowCanvas?.getContext('webgl2', {
    alpha: true, antialias: false, depth: false, premultipliedAlpha: true
  }) || context;
  let gl = context,
    params = {
      ...defaults,
      ...options.params
    },
    simulation = new Simulation(),
    initialized = !1,
    raf = 0,
    lastTimestamp = 0,
    accumulator = 0,
    visible = !0,
    quietTime = 0,
    destroyed = !1,
    artworkReady = false,
    aspect = 1,
    viewHeight = 2,
    cameraDistance = 4,
    camera = [0, 0, 4],
    viewProjection = /* @__PURE__ */new Float32Array(16),
    cardShader = compileProgram(gl, faceVertex, faceFragment),
    metalShader = compileProgram(gl, metalVertex, metalFragment),
    strapShader = compileProgram(gl, strapVertex, strapFragment),
    shadowShader = compileProgram(shadowGL, shadowVertex, shadowFragment),
    card = cardGeometry(),
    createCardVAO = e => {
      let t = gl.createVertexArray();
      gl.bindVertexArray(t);
      let n = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, n);
      gl.bufferData(gl.ARRAY_BUFFER, e, gl.STATIC_DRAW);
      let i = gl.getAttribLocation(cardShader.p, `aPos`),
        a = gl.getAttribLocation(cardShader.p, `aNrm`);
      return gl.enableVertexAttribArray(i), gl.vertexAttribPointer(i, 3, gl.FLOAT, !1, 20, 0), gl.enableVertexAttribArray(a), gl.vertexAttribPointer(a, 2, gl.FLOAT, !1, 20, 12), t;
    },
    faceVAO = createCardVAO(card.face),
    faceCount = card.face.length / 5,
    edgeVAO = createCardVAO(card.side),
    createMetalVAO = e => {
      let t = gl.createVertexArray();
      gl.bindVertexArray(t);
      let n = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, n);
      gl.bufferData(gl.ARRAY_BUFFER, e, gl.STATIC_DRAW);
      let i = gl.getAttribLocation(metalShader.p, `aPos`),
        a = gl.getAttribLocation(metalShader.p, `aNrm`);
      return gl.enableVertexAttribArray(i), gl.vertexAttribPointer(i, 3, gl.FLOAT, !1, 24, 0), gl.enableVertexAttribArray(a), gl.vertexAttribPointer(a, 3, gl.FLOAT, !1, 24, 12), {
        vao: t,
        count: e.length / 6
      };
    },
    link = createMetalVAO(connectorGeometry()),
    buckle = createMetalVAO(buckleGeometry()),
    eyelet = createMetalVAO(eyeletGeometry()),
    ribbon = /* @__PURE__ */new Float32Array(8800),
    strapVAO = gl.createVertexArray();
  gl.bindVertexArray(strapVAO);
  let strapBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, strapBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, ribbon.byteLength, gl.DYNAMIC_DRAW);
  {
    let e = gl.getAttribLocation(strapShader.p, `aPos`),
      t = gl.getAttribLocation(strapShader.p, `aNrm`),
      n = gl.getAttribLocation(strapShader.p, `aUV`),
      i = gl.getAttribLocation(strapShader.p, `aWid`);
    gl.enableVertexAttribArray(e);
    gl.vertexAttribPointer(e, 3, gl.FLOAT, !1, 44, 0);
    gl.enableVertexAttribArray(t);
    gl.vertexAttribPointer(t, 3, gl.FLOAT, !1, 44, 12);
    gl.enableVertexAttribArray(n);
    gl.vertexAttribPointer(n, 2, gl.FLOAT, !1, 44, 24);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 3, gl.FLOAT, !1, 44, 32);
  }
  let shadowVAO = shadowGL.createVertexArray();
  shadowGL.bindVertexArray(shadowVAO);
  let shadowBuffer = shadowGL.createBuffer();
  shadowGL.bindBuffer(shadowGL.ARRAY_BUFFER, shadowBuffer);
  shadowGL.bufferData(shadowGL.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), shadowGL.STATIC_DRAW);
  {
    let e = shadowGL.getAttribLocation(shadowShader.p, `aPos`);
    shadowGL.enableVertexAttribArray(e);
    shadowGL.vertexAttribPointer(e, 2, shadowGL.FLOAT, !1, 8, 0);
  }
  shadowGL.bindVertexArray(null);
  let anisotropy = gl.getExtension(`EXT_texture_filter_anisotropic`),
    createTexture = e => {
      let t = gl.createTexture();
      return gl.bindTexture(gl.TEXTURE_2D, t), gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([40, 40, 40, 255])), gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE), gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, e ? gl.REPEAT : gl.CLAMP_TO_EDGE), gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR), gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR), anisotropy && gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT))), t;
    },
    frontTexture = createTexture(!1),
    backTexture = createTexture(!1),
    strapTexture = createTexture(!0),
    heightTexture = createTexture(!0),
    repeatLength = .4,
    texelSize = [1 / weaveWidth, 1 / 1024],
    upload = (e, t) => {
      gl.bindTexture(gl.TEXTURE_2D, e);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !1);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1);
      gl.generateMipmap(gl.TEXTURE_2D);
    };
  let restCenter = () => {
      let e = viewHeight / 2 - params.cardPosition / 100 * viewHeight;
      return [(params.anchorX / 100 - .5) * viewHeight * aspect, e, 0];
    },
    anchorPoint = () => [(params.anchorX / 100 - .5) * viewHeight * aspect, viewHeight / 2 + .55, 0],
    restLength = () => {
      let e = anchorPoint(),
        t = restCenter()[1] + holeY;
      return Math.max(.3, e[1] - t - connectorLength);
    },
    maxSize = Math.min(8192, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) || 4096);
  function measure() {
    let t = canvas.clientWidth || 1,
      n = canvas.clientHeight || 1,
      r = canvas.getBoundingClientRect(),
      i = r.width > 0 ? r.width / t : 1,
      o = browser.visualViewport?.scale || 1,
      s = (browser.devicePixelRatio || 1) * Math.max(1, i * o);
    s = Math.ceil(s * 2) / 2;
    s = Math.max(1, Math.min(s, 4));
    let c = 16777216;
    return t * n * s * s > c && (s = Math.sqrt(c / (t * n))), s = Math.min(s, maxSize / t, maxSize / n), {
      w: t,
      h: n,
      bw: Math.max(1, Math.round(t * s)),
      bh: Math.max(1, Math.round(n * s))
    };
  }
  function resizeBuffer() {
    let {
      bw: t,
      bh: n
    } = measure();
    return Math.abs(canvas.width - t) > 1 || Math.abs(canvas.height - n) > 1 ? (canvas.width = t, canvas.height = n, !0) : !1;
  }
  function resize() {
    let {
      w: n,
      h: r,
      bw: a,
      bh: c
    } = measure();
    (canvas.width !== a || canvas.height !== c) && (canvas.width = a, canvas.height = c);
    aspect = n / r;
    viewHeight = 1 / Math.max(.15, params.cardSize / 100);
    cameraDistance = viewHeight / 2 / Math.tan(fov / 2);
    camera[2] = cameraDistance;
    let l = 1 / Math.tan(fov / 2),
      u = .05,
      d = cameraDistance + 20,
      f = 1 / (u - d),
      p = new Float32Array([l / aspect, 0, 0, 0, 0, l, 0, 0, 0, 0, (d + u) * f, -1, 0, 0, 2 * d * u * f, 0]);
    p[12] = p[8] * 0 + p[12];
    p[14] = p[10] * -cameraDistance + p[14];
    p[15] = p[11] * -cameraDistance + p[15];
    viewProjection = p;
    simulation.viewHW = viewHeight * aspect / 2;
    simulation.viewHH = viewHeight / 2;
    simulation.camD = cameraDistance;
    updatePullRange();
    initialized ? simulation.setRope(anchorPoint(), restLength()) : (simulation.init(anchorPoint(), restLength(), restCenter(), options.live && params.dropIn), initialized = !0, options.live || advance(5));
  }
  function updatePullRange() {
    let e = restCenter()[1] - cardHeight / 2 + viewHeight / 2 - margin;
    simulation.maxFeed = Math.max(.04, e * (.25 + .75 * params.pullRange));
  }
  function advance(e) {
    let t = Math.round(e / stepSeconds);
    for (let e = 0; e < t; e++) simulation.step(stepSeconds, gravity(), damping(), 0);
  }
  let gravity = () => 22 * params.gravity,
    damping = () => .25 + params.damping * 3.2;
  function screenRay(t, n) {
    let r = canvas.getBoundingClientRect(),
      i = (t - r.left) / r.width * 2 - 1,
      a = -((n - r.top) / r.height * 2 - 1),
      o = Math.tan(fov / 2),
      s = normalize([i * o * aspect, a * o, -1]);
    return {
      o: [camera[0], camera[1], camera[2]],
      d: s
    };
  }
  function hitCard(e, t) {
    let {
        o: n,
        d: r
      } = screenRay(e, t),
      i = simulation.cardFrame(),
      a = dot(r, i.z);
    if (Math.abs(a) < 1e-4) return null;
    let s = dot(sub(i.center, n), i.z) / a;
    if (s <= 0) return null;
    let c = add(n, scale(r, s)),
      l = dot(sub(c, i.center), i.x),
      u = dot(sub(c, i.center), i.y);
    return Math.abs(l) > cardWidth / 2 || Math.abs(u) > cardHeight / 2 ? null : {
      p: c,
      u: l / cardWidth + .5,
      v: u / cardHeight + .5
    };
  }
  let grabDepth = 0,
    pointerId = -1,
    unproject = (e, t) => {
      let {
          o: n,
          d: r
        } = screenRay(e, t),
        i = (grabDepth - n[2]) / r[2];
      return add(n, scale(r, i));
    },
    project = t => {
      let n = viewProjection[0] * t[0] + viewProjection[4] * t[1] + viewProjection[8] * t[2] + viewProjection[12],
        r = viewProjection[1] * t[0] + viewProjection[5] * t[1] + viewProjection[9] * t[2] + viewProjection[13],
        i = viewProjection[3] * t[0] + viewProjection[7] * t[1] + viewProjection[11] * t[2] + viewProjection[15],
        a = canvas.getBoundingClientRect();
      return {
        x: a.left + (n / i * .5 + .5) * a.width,
        y: a.top + (1 - (r / i * .5 + .5)) * a.height,
        w: i
      };
    };
  function hitStrap(t, n) {
    let r = canvas.getBoundingClientRect().height / viewHeight,
      i = Math.max(14, strapWidth * r * .75),
      a = null,
      s = project(simulation.get(0));
    for (let e = 0; e < segments; e++) {
      let r = project(simulation.get(e + 1)),
        c = r.x - s.x,
        l = r.y - s.y,
        u = c * c + l * l || 1,
        d = Math.max(0, Math.min(1, ((t - s.x) * c + (n - s.y) * l) / u)),
        f = s.x + c * d - t,
        p = s.y + l * d - n,
        m = Math.hypot(f, p);
      m < i && (!a || m < a.dist) && (a = {
        node: e,
        t: d,
        dist: m
      });
      s = r;
    }
    if (!a) return null;
    a.node === 0 && a.t < .5 && (a = {
      node: 0,
      t: .5,
      dist: a.dist
    });
    let c = simulation.get(a.node),
      l = simulation.get(a.node + 1),
      u = add(scale(c, 1 - a.t), scale(l, a.t));
    return {
      node: a.node,
      t: a.t,
      p: u
    };
  }
  let rootStyle = document.documentElement.style,
    bodyStyle = document.body.style,
    originalSelect = ``,
    grab = (t, n) => {
      t.preventDefault();
      pointerId = t.pointerId;
      originalSelect = bodyStyle.userSelect;
      bodyStyle.userSelect = `none`;
      grabDepth = n;
      simulation.dragTarget = unproject(t.clientX, t.clientY);
      simulation.smoothTarget = simulation.dragTarget;
      simulation.dragging = !0;
      canvas.style.cursor = `grabbing`;
      rootStyle.cursor = `grabbing`;
      hooks.onGrab?.(t, simulation);
      wake();
    },
    inBounds = (t, n) => {
      let r = canvas.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && t >= r.left && t <= r.right && n >= r.top && n <= r.bottom;
    },
    interactive = t => t instanceof Element && t !== canvas && !t.matches('.lanyard-grip') && !!t.closest(`a, button, input, select, textarea, label, nav, .home-navigation__bar, [role='button']`),
    hit = (e, t) => artworkReady && inBounds(e, t) && !!(hitCard(e, t) || hitStrap(e, t)),
    pointerDown = e => {
      if (!artworkReady || !options.live || e.button > 0 || simulation.dragging || !inBounds(e.clientX, e.clientY) || interactive(e.target)) return;
      let n = hitCard(e.clientX, e.clientY);
      if (n) {
        simulation.dragKind = `card`;
        simulation.dragUV = [n.u, n.v];
        grab(e, n.p[2]);
        return;
      }
      let r = hitStrap(e.clientX, e.clientY);
      r && (simulation.grabStrap(r.node, r.t), grab(e, r.p[2]));
    },
    pointerMove = e => {
      options.live && simulation.dragging && e.pointerId === pointerId && (simulation.dragTarget = unproject(e.clientX, e.clientY), hooks.onMove?.(e, simulation), wake());
    },
    hovered = !1,
    updateCursor = t => {
      t !== hovered && (hovered = t, canvas.style.cursor = t ? `grab` : ``, rootStyle.cursor = t ? `grab` : ``);
    },
    hover = e => {
      options.live && !simulation.dragging && e.pointerType === `mouse` && updateCursor(hit(e.clientX, e.clientY) && !interactive(e.target));
    },
    release = e => {
      e.pointerId === pointerId && (simulation.dragging = !1, simulation.release(8.5 * stepSeconds), pointerId = -1, rootStyle.cursor = ``, bodyStyle.userSelect = originalSelect, hovered = !1, updateCursor(e.pointerType === `mouse` && hit(e.clientX, e.clientY)), hooks.onRelease?.(e, simulation), wake());
    },
    touchStart = e => {
      let n = e.touches[0];
      options.live && n && !interactive(e.target) && hit(n.clientX, n.clientY) && e.preventDefault();
    };
  browser.addEventListener(`pointerdown`, pointerDown, !0);
  browser.addEventListener(`pointermove`, hover, {
    passive: !0
  });
  browser.addEventListener(`touchstart`, touchStart, {
    capture: !0,
    passive: !1
  });
  browser.addEventListener(`pointermove`, pointerMove);
  browser.addEventListener(`pointerup`, release);
  browser.addEventListener(`pointercancel`, release);
  let resizeObserver = new ResizeObserver(() => {
    resize();
    wake();
  });
  resizeObserver.observe(canvas);
  let inView = !0;
  let visibilityObserver = new IntersectionObserver(e => {
    inView = e.some(e => e.isIntersecting);
    visible = inView && !document.hidden;
    if (visible) wake();
    else {
      raf && (cancelAnimationFrame(raf), raf = 0, lastTimestamp = 0);
      if (simulation.dragging) release(new PointerEvent("pointercancel", { pointerId }));
    }
  });
  visibilityObserver.observe(canvas);
  let onTabVisibility = () => {
    visible = inView && !document.hidden;
    if (visible) wake();
    else {
      raf && (cancelAnimationFrame(raf), raf = 0, lastTimestamp = 0);
      if (simulation.dragging) release(new PointerEvent("pointercancel", { pointerId }));
    }
  };
  document.addEventListener('visibilitychange', onTabVisibility);
  let checkSize = () => {
    if (artworkReady && resizeBuffer()) {
      if (raf) return;
      draw();
    }
  };
  browser.addEventListener(`resize`, checkSize);
  browser.visualViewport?.addEventListener(`resize`, checkSize);
  let resizeTimer = browser.setInterval(() => {
    !raf && visible && checkSize();
  }, 400);
  function setLight(e) {
    let t = params.lightAngle * Math.PI / 180,
      n = normalize([Math.sin(t) * .75, Math.cos(t) * .75, .7]),
      a = restCenter(),
      o = add(a, scale(n, 3.4)),
      s = params.lightIntensity;
    gl.uniform3fv(e.uKeyDir, n);
    gl.uniform3fv(e.uKeyPos, o);
    gl.uniform3f(e.uKeyCol, 1 * s, .965 * s, .92 * s);
    gl.uniform1f(e.uAmbient, .3 * (.6 + s * .4));
    gl.uniform1f(e.uExposure, 1.05);
    gl.uniform3fv(e.uCam, camera);
    let c = normalize([-n[0] * .4, .95, .45]),
      l = [{
        c: add(a, scale(n, 3.6)),
        n: scale(n, -1),
        s: [.95, .6],
        i: 5.2
      }, {
        c: add(a, scale(c, 3.4)),
        n: scale(c, -1),
        s: [1.8, .5],
        i: .9
      }],
      u = [],
      d = [],
      f = [],
      p = [],
      m = [],
      h = [];
    for (let e of l) {
      let t = Math.abs(e.n[1]) > .9 ? [0, 0, 1] : [0, 1, 0],
        n = normalize(cross(t, e.n)),
        r = cross(e.n, n);
      u.push(...e.c);
      d.push(...n);
      f.push(...r);
      p.push(...e.n);
      m.push(...e.s);
      h.push(e.i);
    }
    return gl.uniform3fv(e[`uBoxC[0]`], u), gl.uniform3fv(e[`uBoxU[0]`], d), gl.uniform3fv(e[`uBoxV[0]`], f), gl.uniform3fv(e[`uBoxN[0]`], p), gl.uniform2fv(e[`uBoxS[0]`], m), gl.uniform1fv(e[`uBoxI[0]`], h), n;
  }
  function updateStrap(e, t, n) {
    const buckleWidthAxis = e, buckleAxis = n;
    let i = [];
    for (let e = 0; e < segments; e++) i.push(simulation.get(e));
    i.push(t);
    let a = spline(i, 6),
      buckleEntry = a.length - 1;
    a.push(add(t, scale(n, .012)), add(t, scale(n, .03)));
    let s = Math.min(a.length, 400),
      c = [];
    for (let e = 0; e < s; e++) c.push(normalize(sub(a[Math.min(s - 1, e + 1)], a[Math.max(0, e - 1)])));
    let l = [],
      u = normalize(sub([1, 0, 0], scale(c[0], dot([1, 0, 0], c[0]))));
    for (let e = 0; e < s; e++) u = normalize(sub(u, scale(c[e], dot(u, c[e])))), l.push(u);
    let d = c[s - 1],
      f = normalize(sub(e, scale(d, dot(e, d)))),
      p = Math.atan2(dot(cross(l[s - 1], f), d), dot(l[s - 1], f)),
      m = -simulation.yaw;
    for (; p - m > Math.PI;) p -= Math.PI * 2;
    for (; p - m < -Math.PI;) p += Math.PI * 2;
    let h = 0,
      g = [0];
    for (let e = 1; e < s; e++) h += norm(sub(a[e], a[e - 1])), g.push(h);
    let _ = h || 1,
      v = strapWidth / 2,
      y = 0;
    for (let e = 0; e < s; e++) {
      let t = g[e] / _,
        widthAxis = rotateAboutAxis(l[e], c[e], p * t * t),
        i = (g[e] - _) / repeatLength;
      // Match the buckle frame at its mouth; otherwise a twisting cloth corner protrudes.
      const entryBlend = Math.max(0, Math.min(1, 1 - (g[buckleEntry] - g[e]) / .045));
      const blend = entryBlend * entryBlend * (3 - 2 * entryBlend);
      widthAxis = normalize(add(scale(widthAxis, 1 - blend), scale(buckleWidthAxis, blend)));
      const tangent = normalize(add(scale(c[e], 1 - blend), scale(buckleAxis, blend)));
      const r = cross(tangent, widthAxis);
      const halfWidth = v * (e > buckleEntry ? .98 : 1);
      for (let t of [-1, 1]) {
        let o = add(a[e], scale(widthAxis, halfWidth * t));
        ribbon[y++] = o[0];
        ribbon[y++] = o[1];
        ribbon[y++] = o[2];
        ribbon[y++] = r[0];
        ribbon[y++] = r[1];
        ribbon[y++] = r[2];
        ribbon[y++] = t < 0 ? 0 : 1;
        ribbon[y++] = i;
        ribbon[y++] = widthAxis[0];
        ribbon[y++] = widthAxis[1];
        ribbon[y++] = widthAxis[2];
      }
    }
    return gl.bindBuffer(gl.ARRAY_BUFFER, strapBuffer), gl.bufferSubData(gl.ARRAY_BUFFER, 0, ribbon, 0, y), s * 2;
  }
  function draw() {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    let t = simulation.cardFrame(),
      n = simulation.get(simulation.hole),
      a = normalize(sub(n, simulation.get(segments))),
      s = sub(n, scale(a, connectorLength)),
      c = normalize(sub(t.x, scale(a, dot(t.x, a)))),
      l = cross(c, a),
      u = sub(n, scale(a, .07849999999999999));
    if (params.shadow && params.shadowOpacity > 0) {
      let e = params.lightAngle * Math.PI / 180,
        n = normalize([Math.sin(e) * .75, Math.cos(e) * .75, .7]),
        a = -.38,
        o = e => sub(e, scale(n, (e[2] - a) / n[2])),
        s = o(t.center),
        c = sub(o(add(t.center, t.x)), s),
        l = sub(o(add(t.center, t.y)), s);
      if (shadowGL !== gl) {
        const layer = shadowGL.canvas;
        const ratio = Math.min(browser.devicePixelRatio || 1, 1.5) * 0.65;
        const w = Math.ceil(canvas.clientWidth * ratio), h = Math.ceil(canvas.clientHeight * ratio);
        if (layer.width !== w || layer.height !== h) { layer.width = w; layer.height = h }
        shadowGL.viewport(0, 0, w, h);
        shadowGL.clearColor(0, 0, 0, 0);
        shadowGL.clear(shadowGL.COLOR_BUFFER_BIT);
      }
      shadowGL.disable(shadowGL.DEPTH_TEST);
      shadowGL.enable(shadowGL.BLEND);
      shadowGL.blendFunc(shadowGL.ONE, shadowGL.ONE_MINUS_SRC_ALPHA);
      shadowGL.useProgram(shadowShader.p);
      shadowGL.uniformMatrix4fv(shadowShader.u.uVP, !1, viewProjection);
      shadowGL.uniformMatrix4fv(shadowShader.u.uModel, !1, basisMatrix(c, l, [0, 0, 1], s));
      let u = .07 + .22 * Math.max(0, t.center[2] - a);
      shadowGL.uniform2f(shadowShader.u.uExt, cardWidth / 2 + u * 2.4, cardHeight / 2 + u * 2.4);
      shadowGL.uniform2f(shadowShader.u.uHalf, cardWidth / 2, cardHeight / 2);
      shadowGL.uniform1f(shadowShader.u.uBlur, u);
      shadowGL.uniform1f(shadowShader.u.uOpacity, params.shadowOpacity * .62);
      shadowGL.bindVertexArray(shadowVAO);
      shadowGL.drawArrays(shadowGL.TRIANGLE_STRIP, 0, 4);
      shadowGL.disable(shadowGL.BLEND);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
    let d = updateStrap(c, s, a);
    gl.useProgram(strapShader.p);
    gl.uniformMatrix4fv(strapShader.u.uVP, !1, viewProjection);
    setLight(strapShader.u);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, strapTexture);
    gl.uniform1i(strapShader.u.uTex, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, heightTexture);
    gl.uniform1i(strapShader.u.uHeight, 1);
    gl.uniform2f(strapShader.u.uTexel, texelSize[0], texelSize[1]);
    gl.bindVertexArray(strapVAO);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, d);
    let f = finishes[params.clipFinish] || finishes.Gunmetal;
    gl.useProgram(metalShader.p);
    gl.uniformMatrix4fv(metalShader.u.uVP, !1, viewProjection);
    setLight(metalShader.u);
    gl.uniform3fv(metalShader.u.uBase, rgb(f.c).map(e => e ** 2.2));
    gl.uniform1f(metalShader.u.uRough, f.r);
    let p = (e, t) => {
      gl.uniformMatrix4fv(metalShader.u.uModel, !1, t);
      gl.bindVertexArray(e.vao);
      gl.drawArrays(gl.TRIANGLES, 0, e.count);
    };
    p(buckle, basisMatrix(c, a, l, s));
    p(link, basisMatrix(c, a, l, u));
    p(eyelet, basisMatrix(t.x, t.y, t.z, t.center));
    gl.useProgram(cardShader.p);
    gl.uniformMatrix4fv(cardShader.u.uVP, !1, viewProjection);
    setLight(cardShader.u);
    gl.uniformMatrix4fv(cardShader.u.uModel, !1, basisMatrix(t.x, t.y, t.z, t.center));
    gl.uniform1f(cardShader.u.uThick, thickness);
    gl.uniform2f(cardShader.u.uSize, cardWidth, cardHeight);
    gl.uniform2f(cardShader.u.uHoleC, 0, holeY);
    gl.uniform2f(cardShader.u.uHoleS, holeRadius, 0);
    gl.uniform1f(cardShader.u.uGloss, params.gloss);
    let m = params.lightIntensity;
    gl.uniform1i(cardShader.u.uTone, +(params.cardTone === `Filmic`));
    gl.uniform1f(cardShader.u.uNatGain, 1 / (.3 * (.6 + .4 * m) + .5225 * m));
    gl.uniform3fv(cardShader.u.uEdge, rgb(params.edgeColor));
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, frontTexture);
    gl.uniform1i(cardShader.u.uFront, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, backTexture);
    gl.uniform1i(cardShader.u.uBack, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(cardShader.u.uBgVidOn, 0);
    gl.uniform1i(cardShader.u.uPhotoVidOn, 0);
    gl.uniform2f(cardShader.u.uTexSize, faceWidth, faceHeight);
    gl.bindVertexArray(faceVAO);
    gl.uniform1i(cardShader.u.uMode, 0);
    gl.uniform1f(cardShader.u.uZ, thickness / 2);
    gl.drawArrays(gl.TRIANGLES, 0, faceCount);
    gl.uniform1i(cardShader.u.uMode, 1);
    gl.uniform1f(cardShader.u.uZ, -.016 / 2);
    gl.drawArrays(gl.TRIANGLES, 0, faceCount);
    gl.bindVertexArray(edgeVAO);
    gl.uniform1i(cardShader.u.uMode, 2);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, card.sideCount);
    gl.bindVertexArray(null);
  }
  function tick(e) {
    if (raf = 0, destroyed) return;
    resizeBuffer();
    // Keep the native 180 Hz simulation clock on slower displays too.
    // Discard only long gaps from a suspended tab, not normal slow frames.
    let t = lastTimestamp ? Math.min((e - lastTimestamp) / 1e3, .25) : 1 / 60;
    lastTimestamp = e;
    accumulator += t;
    let n = 0,
      r = +!!params.idleMotion;
    for (; accumulator >= stepSeconds && n < 45;) {
      hooks.beforeStep?.(simulation, stepSeconds);
      if (hooks.step) hooks.step(simulation, stepSeconds, gravity(), damping(), r);else simulation.step(stepSeconds, gravity(), damping(), r);
      hooks.afterStep?.(simulation, stepSeconds);
      accumulator -= stepSeconds;
      n++;
    }
    draw();
    quietTime = simulation.energy() < 4e-5 && !simulation.dragging && !params.idleMotion ? quietTime + t : 0;
    const keepRunning = hooks.keepAlive?.(simulation, quietTime) ?? quietTime < 1.2;
    if (visible && keepRunning) raf = requestAnimationFrame(tick);else lastTimestamp = 0;
    hooks.onFrame?.(simulation, keepRunning);
  }
  function wake() {
    if (destroyed || !artworkReady) return;
    options.live ? (quietTime = 0, !raf && visible && (lastTimestamp = 0, raf = requestAnimationFrame(tick))) : draw();
  }
  resize();
  let designGeneration = 0;
  // Faces are independent artwork. Keep the original weave colour and height maps.
  async function setDesign(art) {
    const generation = ++designGeneration;
    const settings = {
      ...params,
      ...art
    };
    const label = fontStyle(settings.labelFont, 196, "ui-monospace, monospace", 600);
    const [front, back] = await Promise.all([loadImage(settings.frontUrl), loadImage(settings.backUrl), document.fonts.load(label).catch(() => [])]);
    if (destroyed || generation !== designGeneration) return;
    if (!front || !back) {
      throw new Error("Lanyard artwork failed to load: " + (!front ? settings.frontUrl : settings.backUrl));
    }
    const cancelled = () => destroyed || generation !== designGeneration;
    const weave = await weaveStrap(settings, cancelled);
    if (!weave || cancelled()) return;
    gl.activeTexture(gl.TEXTURE0);
    upload(frontTexture, front);
    upload(backTexture, back);
    upload(strapTexture, weave.color);
    upload(heightTexture, weave.height);
    repeatLength = weave.tile / weaveWidth * strapWidth;
    texelSize = [1 / weaveWidth, 1 / weave.tile];
    artworkReady = true;
    wake();
  }
  return {
    simulation: simulation,
    hitCard: hitCard,
    hitStrap: hitStrap,
    project: project,
    wake: wake,
    draw: draw,
    get pointerId() {
      return pointerId;
    },
    cancelDrag() {
      if (simulation.dragging) release(new PointerEvent('pointercancel', {
        pointerId: pointerId
      }));
    },
    setParams(e) {
      const next = {
        ...params,
        ...e
      };
      const changedSize = next.cardSize !== params.cardSize || next.cardPosition !== params.cardPosition || next.anchorX !== params.anchorX;
      params = next;
      if (changedSize) resize();else updatePullRange();
      if (!options.live && changedSize) advance(4);
      wake();
    },
    setDesign: setDesign,
    destroy() {
      destroyed = !0;
      raf && cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', onTabVisibility);
      browser.removeEventListener(`resize`, checkSize);
      browser.visualViewport?.removeEventListener(`resize`, checkSize);
      browser.clearInterval(resizeTimer);
      browser.removeEventListener(`pointerdown`, pointerDown, !0);
      browser.removeEventListener(`pointermove`, hover);
      browser.removeEventListener(`touchstart`, touchStart, !0);
      browser.removeEventListener(`pointermove`, pointerMove);
      browser.removeEventListener(`pointerup`, release);
      browser.removeEventListener(`pointercancel`, release);
      simulation.dragging && (bodyStyle.userSelect = originalSelect);
      (hovered || simulation.dragging) && (rootStyle.cursor = ``);
      // A React effect can remount on the same canvas during fast refresh.
      queueMicrotask(() => {
        if (!canvas.isConnected) {
          gl.getExtension('WEBGL_lose_context')?.loseContext();
          if (shadowGL !== gl) shadowGL.getExtension('WEBGL_lose_context')?.loseContext();
        }
      });
    }
  };
}
var defaults, cardWidth, cardHeight, thickness, radius, holeY, holeRadius, linkRadius, linkThickness, buckleHeight, margin, connectorLength, strapWidth, segments, fov, stepSeconds, iterations, faceWidth, faceHeight, add, sub, scale, dot, cross, norm, normalize, colorContext, weaveWidth, environmentGLSL, faceVertex, faceFragment, metalVertex, metalFragment, strapVertex, strapFragment, shadowVertex, shadowFragment, localParticles, masses, ropeMass, Simulation, finishes;
// Published desktop settings. The CSS breakpoints override size and position.
defaults = {
  edgeColor: "#262626",
  strapColor: "#0004ff",
  strapText: "",
  strapTextColor: "#ffffff",
  labelFont: {
    fontFamily: '"Fragment Mono", monospace',
    fontWeight: 400
  },
  clipFinish: "Gunmetal",
  cardSize: 51,
  cardPosition: 48,
  anchorX: 50,
  gravity: 1,
  damping: .35,
  pullRange: .75,
  idleMotion: true,
  dropIn: true,
  lightAngle: -50,
  lightIntensity: 1.55,
  gloss: 1,
  cardTone: "Filmic",
  shadow: true,
  shadowOpacity: .9
};
cardWidth = .72;
cardHeight = 1;
thickness = .016;
radius = .05;
holeY = cardHeight / 2 - .062;
holeRadius = .026;
linkRadius = .06;
linkThickness = .0075;
buckleHeight = .064;
margin = .035;
connectorLength = .20249999999999999;
strapWidth = .1;
segments = 14;
fov = 30 * Math.PI / 180;
stepSeconds = 1 / 180;
iterations = 14;
faceWidth = 1024;
faceHeight = Math.round(faceWidth / cardWidth);
add = (e, t) => [e[0] + t[0], e[1] + t[1], e[2] + t[2]];
sub = (e, t) => [e[0] - t[0], e[1] - t[1], e[2] - t[2]];
scale = (e, t) => [e[0] * t, e[1] * t, e[2] * t];
dot = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
cross = (e, t) => [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]];
norm = e => Math.hypot(e[0], e[1], e[2]);
normalize = e => {
  let t = norm(e) || 1;
  return [e[0] / t, e[1] / t, e[2] / t];
};
colorContext = null;
weaveWidth = 512;
environmentGLSL = `
uniform vec3 uKeyDir;
uniform vec3 uKeyPos;
uniform vec3 uKeyCol;
uniform float uAmbient;
uniform float uExposure;
uniform vec3 uBoxC[2];
uniform vec3 uBoxU[2];
uniform vec3 uBoxV[2];
uniform vec3 uBoxN[2];
uniform vec2 uBoxS[2];
uniform float uBoxI[2];
float softbox(int i, vec3 P, vec3 R, float rough) {
    float dn = dot(R, uBoxN[i]);
    if (dn > -0.0001) return 0.0;
    float t = dot(uBoxC[i] - P, uBoxN[i]) / dn;
    if (t < 0.0) return 0.0;
    vec3 Q = P + R * t;
    vec2 q = abs(vec2(dot(Q - uBoxC[i], uBoxU[i]), dot(Q - uBoxC[i], uBoxV[i]))) - uBoxS[i];
    float soft = (0.04 + rough * 0.9) * (0.4 + t * 0.12);
    return (1.0 - smoothstep(-soft, soft, q.x)) * (1.0 - smoothstep(-soft, soft, q.y));
}
vec3 envMap(vec3 P, vec3 r, float rough) {
    float s = mix(1.0, 4.0, rough);
    vec3 base = mix(vec3(0.010, 0.010, 0.012), vec3(0.075, 0.075, 0.085), smoothstep(-0.4, 1.0, r.y));
    vec3 rimDir = normalize(vec3(-uKeyDir.x * 1.3, 0.1, 0.45));
    float rim = smoothstep(1.0 - 0.05 * s, 1.0 - 0.008 * s, dot(r, rimDir));
    vec3 c = base + vec3(0.82, 0.88, 1.0) * rim * 0.9;
    c += uKeyCol * softbox(0, P, r, rough) * uBoxI[0];
    c += vec3(0.95, 0.97, 1.0) * softbox(1, P, r, rough) * uBoxI[1];
    return c;
}
vec3 keyLight(vec3 P) { return normalize(uKeyPos - P); }
float keyAtten(vec3 P) { float d = length(uKeyPos - P); float d0 = length(uKeyPos); return clamp((d0 * d0 * 0.25 + 1.0) / (d * d * 0.25 + 1.0), 0.0, 2.0); }
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 finish(vec3 c) { return pow(aces(c * uExposure), vec3(1.0 / 2.2)); }
`;
faceVertex = `#version 300 es
precision highp float;
precision highp int;
in vec3 aPos;
in vec2 aNrm;
uniform mat4 uVP;
uniform mat4 uModel;
uniform float uZ;
uniform int uMode;
uniform float uThick;
uniform vec2 uSize;
out vec2 vUV;
out vec3 vW;
out vec3 vN;
out vec2 vP;
void main() {
    vec3 l;
    vec3 n;
    if (uMode == 2) { l = vec3(aPos.xy, aPos.z * uThick * 0.5); n = vec3(aNrm, 0.0); }
    else { l = vec3(aPos.xy, uZ); n = vec3(0.0, 0.0, uMode == 0 ? 1.0 : -1.0); }
    vec4 w = uModel * vec4(l, 1.0);
    vW = w.xyz;
    vN = mat3(uModel) * n;
    vP = aPos.xy;
    vUV = aPos.xy / uSize + 0.5;
    gl_Position = uVP * w;
}`;
faceFragment = `#version 300 es
precision highp float;
precision highp int;
in vec2 vUV;
in vec3 vW;
in vec3 vN;
in vec2 vP;
uniform sampler2D uFront;
uniform sampler2D uBack;
uniform int uMode;
uniform vec3 uEdge;
uniform vec3 uCam;
uniform vec2 uHoleC;
uniform vec2 uHoleS;
uniform float uGloss;
uniform sampler2D uBgVid;
uniform sampler2D uPhotoVid;
uniform int uBgVidOn;
uniform int uPhotoVidOn;
uniform int uPhotoMono;
uniform vec4 uBgMap;
uniform vec4 uPhotoMap;
uniform vec4 uPhotoRect;
uniform float uPhotoR;
uniform vec2 uTexSize;
uniform int uTone;
uniform float uNatGain;
out vec4 o;
${environmentGLSL}
float sdBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
// printed artwork keeps its own contrast and colour: identity through the shadows and
// mid-tones, with a soft shoulder only for highlights (Khronos PBR Neutral)
vec3 neutralTone(vec3 c) {
    float x = min(c.r, min(c.g, c.b));
    float off = x < 0.08 ? x - 6.25 * x * x : 0.04;
    c -= off;
    float peak = max(c.r, max(c.g, c.b));
    const float start = 0.76;
    if (peak < start) return c;
    const float d = 1.0 - start;
    float np = 1.0 - d * d / (peak + d - start);
    c *= np / peak;
    float g = 1.0 - 1.0 / (0.15 * (peak - np) + 1.0);
    return mix(c, vec3(np), g);
}
// live video layers that show through the transparent parts of the printed artwork
vec3 underlay(vec2 tc, bool front) {
    vec2 px = tc * uTexSize;
    if (front && uPhotoVidOn == 1) {
        vec2 hs = uPhotoRect.zw * 0.5;
        if (sdBox(px - uPhotoRect.xy - hs, hs, uPhotoR) < 2.0) {
            vec2 l = clamp((px - uPhotoRect.xy) / uPhotoRect.zw, 0.0, 1.0);
            vec3 v = texture(uPhotoVid, l * uPhotoMap.xy + uPhotoMap.zw).rgb;
            if (uPhotoMono == 1) {
                float g = dot(v, vec3(0.2126, 0.7152, 0.0722));
                v = vec3(clamp((g - 0.5) * 1.08 + 0.5, 0.0, 1.0));
            }
            return v;
        }
    }
    if (uBgVidOn == 1) return texture(uBgVid, tc * uBgMap.xy + uBgMap.zw).rgb;
    return vec3(0.0);
}
void main() {
    if (uMode != 2) {
        if (length(vP - uHoleC) < uHoleS.x) discard;
    }
    vec3 albedo;
    if (uMode == 0) {
        vec2 tc = vec2(vUV.x, 1.0 - vUV.y);
        vec4 t = texture(uFront, tc, -0.4);
        albedo = t.rgb + underlay(tc, true) * (1.0 - t.a);
    } else if (uMode == 1) {
        vec2 tc = vec2(1.0 - vUV.x, 1.0 - vUV.y);
        vec4 t = texture(uBack, tc, -0.4);
        albedo = t.rgb + underlay(tc, false) * (1.0 - t.a);
    } else albedo = uEdge;
    albedo = pow(albedo, vec3(2.2));
    vec3 N = normalize(vN);
    vec3 V = normalize(uCam - vW);
    float ndv = dot(N, V);
    if (ndv < 0.0) { N = -N; ndv = -ndv; }
    vec3 L = keyLight(vW);
    float att = keyAtten(vW);
    float wrap = max((dot(N, L) + 0.35) / 1.35, 0.0);
    float holeAO = uMode == 2 ? 1.0 : mix(0.86, 1.0, smoothstep(uHoleS.x + 0.015, uHoleS.x + 0.085, length(vP - uHoleC)));
    vec3 diffuse = albedo * (uAmbient * (0.55 + 0.45 * N.y) + wrap * uKeyCol * 0.95 * att) * holeAO;
    vec3 H = normalize(L + V);
    float shin = mix(18.0, 260.0, uGloss);
    float spec = pow(max(dot(N, H), 0.0), shin) * (shin + 8.0) / 60.0 * uGloss * att;
    float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
    vec3 R = reflect(-V, N);
    vec3 refl = envMap(vW, R, mix(0.6, 0.05, uGloss)) * (F * 0.85 + 0.035 * uGloss);
    float edgeDark = uMode == 2 ? 0.85 : 1.0;
    vec3 c = diffuse * edgeDark + refl + uKeyCol * spec;
    o = vec4(uTone == 1 ? finish(c) : pow(clamp(neutralTone(c * uNatGain), 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;
metalVertex = `#version 300 es
precision highp float;
precision highp int;
in vec3 aPos;
in vec3 aNrm;
uniform mat4 uVP;
uniform mat4 uModel;
out vec3 vW;
out vec3 vN;
void main() {
    vec4 w = uModel * vec4(aPos, 1.0);
    vW = w.xyz;
    vN = mat3(uModel) * aNrm;
    gl_Position = uVP * w;
}`;
metalFragment = `#version 300 es
precision highp float;
precision highp int;
in vec3 vW;
in vec3 vN;
uniform vec3 uCam;
uniform vec3 uBase;
uniform float uRough;
out vec4 o;
${environmentGLSL}
void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(uCam - vW);
    if (dot(N, V) < 0.0) N = -N;
    float ndv = max(dot(N, V), 0.0);
    vec3 F = uBase + (1.0 - uBase) * pow(1.0 - ndv, 5.0);
    vec3 R = reflect(-V, N);
    vec3 e = envMap(vW, R, uRough);
    vec3 H = normalize(keyLight(vW) + V);
    float sp = pow(max(dot(N, H), 0.0), mix(260.0, 40.0, uRough)) * 2.2;
    vec3 c = e * F * 1.15 + uKeyCol * sp * F + uBase * uAmbient * 0.12;
    o = vec4(finish(c), 1.0);
}`;
strapVertex = `#version 300 es
precision highp float;
precision highp int;
in vec3 aPos;
in vec3 aNrm;
in vec2 aUV;
in vec3 aWid;
uniform mat4 uVP;
out vec3 vW;
out vec3 vN;
out vec2 vUV;
out vec3 vWid;
void main() {
    vW = aPos;
    vN = aNrm;
    vUV = aUV;
    vWid = aWid;
    gl_Position = uVP * vec4(aPos, 1.0);
}`;
strapFragment = `#version 300 es
precision highp float;
precision highp int;
in vec3 vW;
in vec3 vN;
in vec2 vUV;
in vec3 vWid;
uniform sampler2D uTex;
uniform sampler2D uHeight;
uniform vec2 uTexel;
uniform vec3 uCam;
out vec4 o;
${environmentGLSL}
void main() {
    vec3 albedo = pow(texture(uTex, vUV, -0.3).rgb, vec3(2.2));
    vec3 N = normalize(vN);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(uCam - vW);
    if (dot(N, V) < 0.0) N = -N;
    // woven relief from the height map (fades out with distance through mipmapping)
    vec3 Wd = normalize(vWid - N * dot(vWid, N));
    vec3 Td = cross(N, Wd);
    // sample one screen pixel apart so the relief still reads at normal viewing size
    vec2 e = max(uTexel, fwidth(vUV) * 0.6);
    float hx = texture(uHeight, vUV + vec2(e.x, 0.0)).r - texture(uHeight, vUV - vec2(e.x, 0.0)).r;
    float hy = texture(uHeight, vUV + vec2(0.0, e.y)).r - texture(uHeight, vUV - vec2(0.0, e.y)).r;
    vec3 Nb = normalize(N - (Wd * hx + Td * hy) * 2.6);
    float h = texture(uHeight, vUV).r;
    vec3 L = keyLight(vW);
    float att = keyAtten(vW);
    float wrap = max((dot(Nb, L) + 0.45) / 1.45, 0.0);
    float ao = 0.5 + 0.5 * h;
    vec3 diffuse = albedo * (uAmbient * (0.55 + 0.45 * Nb.y) + wrap * uKeyCol * att) * ao;
    // fibres run along the strap: anisotropic (Kajiya-Kay) sheen, tinted by the dyed yarn
    vec3 H = normalize(L + V);
    float th = dot(Td, H);
    float aniso = pow(sqrt(max(1.0 - th * th, 0.0)), 90.0) * 0.075 * att;
    float ndv = max(dot(Nb, V), 0.0);
    float rim = pow(1.0 - ndv, 3.0) * 0.035;
    vec3 tint = mix(vec3(1.0), albedo / max(max(albedo.r, max(albedo.g, albedo.b)), 0.03), 0.7);
    float roundEdge = 0.8 + 0.2 * sin(vUV.x * 3.14159);
    vec3 c = (diffuse + tint * (uKeyCol * aniso + vec3(rim)) * h * h * 2.2) * roundEdge;
    o = vec4(finish(c), 1.0);
}`;
shadowVertex = `#version 300 es
precision highp float;
precision highp int;
in vec2 aPos;
uniform mat4 uVP;
uniform mat4 uModel;
uniform vec2 uExt;
out vec2 vP;
void main() {
    vP = aPos * uExt;
    gl_Position = uVP * uModel * vec4(vP, 0.0, 1.0);
}`;
shadowFragment = `#version 300 es
precision highp float;
precision highp int;
in vec2 vP;
uniform vec2 uHalf;
uniform float uBlur;
uniform float uOpacity;
out vec4 o;
float sdBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main() {
    float d = sdBox(vP, uHalf, 0.05);
    float core = 1.0 - smoothstep(-uBlur * 0.25, uBlur * 0.55, d);
    float mid = 1.0 - smoothstep(-uBlur * 0.6, uBlur * 1.15, d);
    float wide = 1.0 - smoothstep(-uBlur * 1.0, uBlur * 2.1, d);
    float a = (core * 0.44 + mid * 0.36 + wide * 0.20) * uOpacity;
    o = vec4(0.0, 0.0, 0.0, clamp(a, 0.0, 0.72));
}`;
localParticles = [[-.72 / 2, cardHeight / 2, 0], [cardWidth / 2, cardHeight / 2, 0], [cardWidth / 2, -1 / 2, 0], [-.72 / 2, -1 / 2, 0], [0, holeY, 0], [0, 0, .28]];
masses = [.22, .22, .22, .22, .05, .05];
ropeMass = .025;
Simulation = class {
  get(e) {
    return [this.pos[e * 3], this.pos[e * 3 + 1], this.pos[e * 3 + 2]];
  }
  set(e, t, n = !0) {
    this.pos[e * 3] = t[0];
    this.pos[e * 3 + 1] = t[1];
    this.pos[e * 3 + 2] = t[2];
    n && (this.prev[e * 3] = t[0], this.prev[e * 3 + 1] = t[1], this.prev[e * 3 + 2] = t[2]);
  }
  restSeg(e) {
    let t = 24 * this.ropeCompliance();
    return Math.max(.01, e / segments - t);
  }
  length() {
    return this.base + this.feed;
  }
  init(e, t, n, r) {
    this.anchor = e;
    this.base = t;
    this.feed = 0;
    this.feedVel = 0;
    this.seg = this.restSeg(t);
    this.inv[0] = 0;
    for (let e = 1; e <= segments; e++) this.inv[e] = 1 / ropeMass;
    masses.forEach((e, t) => this.inv[this.card0 + t] = 1 / e);
    let i = r ? .7 : 0,
      a = r ? 1.25 : 0,
      o = r ? .25 : 0,
      s = [n[0] + o, n[1] + a, n[2]];
    localParticles.forEach((e, t) => {
      let n = [e[0] * Math.cos(i) + e[2] * Math.sin(i), e[1], -e[0] * Math.sin(i) + e[2] * Math.cos(i)];
      this.set(this.card0 + t, add(s, n));
    });
    let c = this.get(this.hole),
      l = add(c, [0, connectorLength, 0]);
    this.set(0, e);
    for (let t = 1; t <= segments; t++) {
      let n = t / segments,
        i = add(scale(e, 1 - n), scale(l, n));
      i[0] += Math.sin(n * Math.PI) * (r ? .35 : 0);
      this.set(t, i);
    }
    this.buildConstraints();
    let u = this.cardFrame();
    this.yawRaw = Math.atan2(u.z[0], u.z[2]);
    this.yaw = this.yawRaw;
  }
  buildConstraints() {
    this.cons = [];
    this.cons.push([segments, this.hole, connectorLength]);
    for (let e = 0; e < localParticles.length; e++) for (let t = e + 1; t < localParticles.length; t++) this.cons.push([this.card0 + e, this.card0 + t, norm(sub(localParticles[e], localParticles[t]))]);
  }
  setRope(e, t) {
    this.anchor = e;
    this.set(0, e);
    this.base = t;
    this.seg = this.restSeg(this.length());
  }
  ropeCompliance() {
    return 6e-6;
  }
  grabToHole() {
    let e = (this.dragUV[0] - .5) * cardWidth,
      t = (this.dragUV[1] - .5) * cardHeight;
    return Math.hypot(e, t - holeY);
  }
  grabStrap(e, t) {
    this.dragKind = `strap`;
    this.grabFromEnd = this.length() * (1 - (e + t) / segments);
    this.syncStrapGrab();
  }
  syncStrapGrab() {
    let e = Math.max(.5, Math.min(13.98, segments * (1 - this.grabFromEnd / this.length())));
    this.dragNode = Math.min(13, Math.floor(e));
    this.dragNodeT = e - this.dragNode;
  }
  needed() {
    let e = norm(sub(this.smoothTarget, this.anchor));
    return this.dragKind === `strap` ? e + this.grabFromEnd : e - connectorLength - this.grabToHole();
  }
  step(e, t, n, r, i = 2.6, targetYaw = 0) {
    this.time += e;
    let a = Math.exp(-n * e),
      o = e * e,
      s = this.time,
      c = this.cardFrame(),
      l = Math.atan2(c.z[0], c.z[2]),
      u = l - this.yawRaw;
    u > Math.PI && (u -= Math.PI * 2);
    u < -Math.PI && (u += Math.PI * 2);
    this.yawRaw = l;
    this.yaw += u;
    let d = -i * (this.dragging ? .35 : 1) * Math.max(-6, Math.min(6, this.yaw - targetYaw));
    if (this.dragging) {
      let t = 1 - Math.exp(-e * 60);
      this.smoothTarget = add(this.smoothTarget, scale(sub(this.dragTarget, this.smoothTarget), t));
      let n = this.reach(),
        r = sub(this.smoothTarget, this.anchor),
        i = norm(r);
      i > n && (this.smoothTarget = add(this.anchor, scale(r, n / i)));
      this.clampTargetToView();
    }
    let f = this.dragging ? Math.max(0, Math.min(this.maxFeed, this.needed() - this.base)) : 0,
      p = this.dragging ? 24 : 7.5,
      m = this.dragging ? 1 : .5;
    this.feedVel += (p * p * (f - this.feed) - 2 * m * p * this.feedVel) * e;
    this.feed += this.feedVel * e;
    this.feed < -.05 ? (this.feed = -.05, this.feedVel = Math.max(0, this.feedVel)) : this.feed > this.maxFeed && (this.feed = this.maxFeed, this.feedVel = Math.min(0, this.feedVel));
    this.seg = this.restSeg(this.length());
    this.dragging && this.dragKind === `strap` && this.syncStrapGrab();
    let h = 0,
      g = 0,
      _ = 0,
      v = 0;
    for (let e = 0; e < localParticles.length; e++) {
      let t = (this.card0 + e) * 3,
        n = 1 / this.inv[this.card0 + e];
      h += (this.pos[t] - this.prev[t]) * n;
      g += (this.pos[t + 1] - this.prev[t + 1]) * n;
      _ += (this.pos[t + 2] - this.prev[t + 2]) * n;
      v += n;
    }
    h /= v;
    g /= v;
    _ /= v;
    let y = Math.exp(-(this.dragging ? 2.6 : .9) * e);
    for (let e = 1; e < this.n; e++) {
      if (this.inv[e] === 0) continue;
      let n = e * 3,
        i = (this.pos[n] - this.prev[n]) * a,
        l = (this.pos[n + 1] - this.prev[n + 1]) * a,
        u = (this.pos[n + 2] - this.prev[n + 2]) * a,
        f = Math.hypot(i, l, u),
        p = .1;
      f > p && (i *= p / f, l *= p / f, u *= p / f);
      let m = e >= this.card0;
      m && (i = h * a + (i - h * a) * y, l = g * a + (l - g * a) * y, u = _ * a + (u - _ * a) * y);
      this.prev[n] = this.pos[n];
      this.prev[n + 1] = this.pos[n + 1];
      this.prev[n + 2] = this.pos[n + 2];
      let v = 0,
        b = 0;
      if (r > 0 && !this.dragging && m) {
        let t = e - this.card0,
          n = t === 1 || t === 2 ? 1 : t === 0 || t === 3 ? -1 : 0;
        v = r * .18 * Math.sin(s * .55) + r * .07 * Math.sin(s * 1.31);
        b = r * .22 * n * Math.sin(s * .42 + 1.2);
      }
      if (d !== 0 && m) {
        let e = this.pos[n] - c.center[0],
          t = this.pos[n + 2] - c.center[2];
        v += d * t;
        b += -d * e;
      }
      this.pos[n] += i + v * o;
      this.pos[n + 1] += l - t * o;
      this.pos[n + 2] += u + b * o;
    }
    this.ropeLambda.fill(0);
    this.dragLambda = 0;
    let b = this.ropeCompliance() / o,
      x = 18e-6 / o;
    for (let e = 0; e < iterations; e++) {
      this.dragging && this.solveDrag(x);
      for (let e = 0; e < segments; e++) this.solveRope(e, b);
      this.solveBending();
      for (let [e, t, n] of this.cons) this.solve(e, t, n);
      this.dragging && this.solveEdges();
      this.solveMaxStretch();
    }
    let S = this.get(this.hole),
      C = this.get(segments),
      w = normalize(sub(C, S));
    this.set(segments, add(S, scale(w, connectorLength)), !1);
  }
  solveRope(e, t) {
    let n = e,
      r = e + 1,
      i = this.inv[n],
      a = this.inv[r],
      o = i + a;
    if (o === 0) return;
    let s = n * 3,
      c = r * 3,
      l = this.pos[c] - this.pos[s],
      u = this.pos[c + 1] - this.pos[s + 1],
      d = this.pos[c + 2] - this.pos[s + 2],
      f = Math.hypot(l, u, d) || 1e-6,
      p = f - this.seg,
      m = p < 0 ? t * .2 : t,
      h = l / f,
      g = u / f,
      _ = d / f,
      v = h * (this.pos[c] - this.prev[c] - (this.pos[s] - this.prev[s])) + g * (this.pos[c + 1] - this.prev[c + 1] - (this.pos[s + 1] - this.prev[s + 1])) + _ * (this.pos[c + 2] - this.prev[c + 2] - (this.pos[s + 2] - this.prev[s + 2])),
      y = v < 0 ? 1.5 : .3,
      b = (-p - m * this.ropeLambda[e] - y * v) / ((1 + y) * o + m);
    this.ropeLambda[e] += b;
    this.pos[s] -= h * i * b;
    this.pos[s + 1] -= g * i * b;
    this.pos[s + 2] -= _ * i * b;
    this.pos[c] += h * a * b;
    this.pos[c + 1] += g * a * b;
    this.pos[c + 2] += _ * a * b;
  }
  solve(e, t, n) {
    let r = this.inv[e],
      i = this.inv[t],
      a = r + i;
    if (a === 0) return;
    let o = e * 3,
      s = t * 3,
      c = this.pos[s] - this.pos[o],
      l = this.pos[s + 1] - this.pos[o + 1],
      u = this.pos[s + 2] - this.pos[o + 2],
      d = Math.hypot(c, l, u) || 1e-6,
      f = (d - n) / (d * a);
    this.pos[o] += c * r * f;
    this.pos[o + 1] += l * r * f;
    this.pos[o + 2] += u * r * f;
    this.pos[s] -= c * i * f;
    this.pos[s + 1] -= l * i * f;
    this.pos[s + 2] -= u * i * f;
  }
  solveBending() {
    let e = this.seg * 1.75;
    for (let t = 0; t < 13; t++) {
      let n = t,
        r = t + 2,
        i = this.inv[n],
        a = this.inv[r],
        o = i + a;
      if (o === 0) continue;
      let s = n * 3,
        c = r * 3,
        l = this.pos[c] - this.pos[s],
        u = this.pos[c + 1] - this.pos[s + 1],
        d = this.pos[c + 2] - this.pos[s + 2],
        f = Math.hypot(l, u, d) || 1e-6;
      if (f >= e) continue;
      let p = (f - e) / (f * o) * .35;
      this.pos[s] += l * i * p;
      this.pos[s + 1] += u * i * p;
      this.pos[s + 2] += d * i * p;
      this.pos[c] -= l * a * p;
      this.pos[c + 1] -= u * a * p;
      this.pos[c + 2] -= d * a * p;
    }
  }
  clampTargetToView() {
    let e = this.camD,
      t = this.smoothTarget,
      n = e / (e - t[2]),
      r = t[0] * n,
      i = t[1] * n,
      a = Math.max(0, this.viewHW - margin),
      o = Math.max(0, this.viewHH - margin),
      s = 0,
      c = 0,
      l = 0,
      u = 0;
    if (this.dragKind === `card`) {
      let t = this.grabPoint(),
        n = e / (e - t[2]),
        r = t[0] * n,
        i = t[1] * n;
      for (let t = 0; t < 4; t++) {
        let n = (this.card0 + t) * 3,
          a = e / (e - this.pos[n + 2]),
          o = this.pos[n] * a,
          d = this.pos[n + 1] * a;
        s = Math.max(s, r - o);
        c = Math.max(c, o - r);
        l = Math.max(l, i - d);
        u = Math.max(u, d - i);
      }
    }
    let d = -a + s,
      f = a - c;
    r = d <= f ? Math.max(d, Math.min(f, r)) : (d + f) / 2;
    let p = -o + l,
      m = o - u;
    i = p <= m ? Math.max(p, Math.min(m, i)) : Math.max(p, i);
    t[0] = r / n;
    t[1] = i / n;
  }
  solveEdges() {
    let e = 0,
      t = 0,
      n = 0,
      r = 0;
    for (let i = 0; i < 4; i++) {
      let a = (this.card0 + i) * 3,
        o = (this.camD - this.pos[a + 2]) / this.camD,
        s = (this.viewHW - margin) * o,
        c = (this.viewHH - margin) * o;
      e = Math.min(e, this.pos[a] + s);
      t = Math.max(t, this.pos[a] - s);
      n = Math.min(n, this.pos[a + 1] + c);
      r = Math.max(r, this.pos[a + 1] - c);
    }
    let i = e < 0 && t > 0 ? 0 : e < 0 ? -e : -t,
      a = n < 0 ? -n : r > 0 && this.viewHH - margin > cardHeight * .55 ? -r : 0;
    if (i !== 0 || a !== 0) for (let e = 0; e < localParticles.length; e++) {
      let t = (this.card0 + e) * 3;
      this.pos[t] += i;
      this.pos[t + 1] += a;
    }
  }
  solveMaxStretch() {
    let e = this.anchor;
    for (let t = 1; t <= segments; t++) {
      let n = t * this.seg * 1.012,
        r = t * 3,
        i = this.pos[r] - e[0],
        a = this.pos[r + 1] - e[1],
        o = this.pos[r + 2] - e[2],
        s = Math.hypot(i, a, o);
      if (s > n) {
        let t = n / s;
        this.pos[r] = e[0] + i * t;
        this.pos[r + 1] = e[1] + a * t;
        this.pos[r + 2] = e[2] + o * t;
      }
    }
  }
  reach() {
    let e = (this.base + this.maxFeed) * .995;
    return this.dragKind === `strap` ? e - this.grabFromEnd : e + connectorLength + this.grabToHole();
  }
  dragWeights() {
    if (this.dragKind === `strap`) {
      let e = this.dragNodeT,
        t = this.dragNode;
      return {
        idx: [t, t + 1],
        w: [1 - e, e]
      };
    }
    let [e, t] = this.dragUV,
      n = this.card0;
    return {
      idx: [n, n + 1, n + 2, n + 3],
      w: [(1 - e) * t, e * t, e * (1 - t), (1 - e) * (1 - t)]
    };
  }
  grabPoint() {
    let {
        idx: e,
        w: t
      } = this.dragWeights(),
      n = [0, 0, 0];
    return e.forEach((e, r) => n = add(n, scale(this.get(e), t[r]))), n;
  }
  solveDrag(e) {
    let {
        idx: t,
        w: n
      } = this.dragWeights(),
      r = this.grabPoint(),
      i = sub(this.smoothTarget, r),
      a = norm(i);
    if (a < 1e-7) return;
    let o = scale(i, 1 / a),
      s = 0;
    if (t.forEach((e, t) => s += n[t] * n[t] * this.inv[e]), s === 0) return;
    let c = (a - e * this.dragLambda) / (s + e);
    this.dragLambda += c;
    t.forEach((e, t) => {
      let r = n[t] * this.inv[e] * c;
      this.pos[e * 3] += o[0] * r;
      this.pos[e * 3 + 1] += o[1] * r;
      this.pos[e * 3 + 2] += o[2] * r;
    });
  }
  release(e) {
    let t = 0,
      n = 0,
      r = 0,
      i = 0;
    for (let e = 0; e < localParticles.length; e++) {
      let a = this.card0 + e,
        o = 1 / this.inv[a];
      t += (this.pos[a * 3] - this.prev[a * 3]) * o;
      n += (this.pos[a * 3 + 1] - this.prev[a * 3 + 1]) * o;
      r += (this.pos[a * 3 + 2] - this.prev[a * 3 + 2]) * o;
      i += o;
    }
    let a = Math.hypot(t, n, r) / i;
    if (a <= e) return;
    let o = e / a;
    for (let e = 1; e < this.n; e++) for (let t = 0; t < 3; t++) {
      let n = e * 3 + t;
      this.prev[n] = this.pos[n] - (this.pos[n] - this.prev[n]) * o;
    }
  }
  cardFrame() {
    let e = this.get(this.card0),
      t = this.get(this.card0 + 1),
      n = this.get(this.card0 + 2),
      r = this.get(this.card0 + 3),
      i = scale(add(add(e, t), add(n, r)), .25),
      a = normalize(add(sub(t, e), sub(n, r))),
      o = add(sub(e, r), sub(t, n)),
      s = normalize(cross(a, o));
    return {
      center: i,
      x: a,
      y: cross(s, a),
      z: s
    };
  }
  energy() {
    let e = 0;
    for (let t = 1; t < this.n; t++) {
      let n = t * 3;
      e = Math.max(e, Math.hypot(this.pos[n] - this.prev[n], this.pos[n + 1] - this.prev[n + 1], this.pos[n + 2] - this.prev[n + 2]));
    }
    return e;
  }
  constructor() {
    defineField(this, `n`, 15 + localParticles.length);
    defineField(this, `pos`, new Float32Array(this.n * 3));
    defineField(this, `prev`, new Float32Array(this.n * 3));
    defineField(this, `inv`, new Float32Array(this.n));
    defineField(this, `cons`, []);
    defineField(this, `ropeLambda`, new Float32Array(segments));
    defineField(this, `card0`, 15);
    defineField(this, `hole`, 19);
    defineField(this, `anchor`, [0, 0, 0]);
    defineField(this, `seg`, .1);
    defineField(this, `dragging`, !1);
    defineField(this, `dragKind`, `card`);
    defineField(this, `dragUV`, [.5, .5]);
    defineField(this, `dragNode`, 1);
    defineField(this, `dragNodeT`, 0);
    defineField(this, `dragTarget`, [0, 0, 0]);
    defineField(this, `smoothTarget`, [0, 0, 0]);
    defineField(this, `dragLambda`, 0);
    defineField(this, `time`, 0);
    defineField(this, `yaw`, 0);
    defineField(this, `yawRaw`, 0);
    defineField(this, `base`, 1);
    defineField(this, `feed`, 0);
    defineField(this, `feedVel`, 0);
    defineField(this, `maxFeed`, 1.6);
    defineField(this, `viewHW`, 2);
    defineField(this, `viewHH`, 2);
    defineField(this, `camD`, 4);
    defineField(this, `grabFromEnd`, 0);
  }
};
finishes = {
  Silver: {
    c: `#D9DBDF`,
    r: .18
  },
  Gunmetal: {
    c: `#5A5D63`,
    r: .28
  },
  Gold: {
    c: `#E2B866`,
    r: .22
  },
  Black: {
    c: `#1E1F22`,
    r: .35
  }
};
export { createLanyard, defaults };
