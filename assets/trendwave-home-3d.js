/* TrendWave homepage — asal Three.js 3D motion for EVERY character.
   Each realistic character is rendered in a real WebGL 3D scene:
   - character texture on a subdivided 3D plane with vertex depth displacement
     (centre/subject pushed toward the camera, edges fall back)
   - a perspective depth camera that slowly orbits + dollies toward the character
   - pointer + scroll move the camera, so foreground/background separate in depth
   - 3D particles at different depths and a soft shadow plane behind the character
   No pop-up, no scale bounce, no slide: motion is camera + depth only.
   One shared renderer, scissor-clipped into each character's own box, so all
   31 homepage characters run without 31 WebGL contexts. If WebGL or a texture
   fails, the original <img> stays visible as fallback. */
(function () {
  'use strict';
  if (!window.THREE) return;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var targets = [];
  document.querySelectorAll('.hero-media, .real3d').forEach(function (el, i) {
    var img = el.querySelector('img');
    if (!img) return;
    targets.push({
      el: el, img: img, hero: el.classList.contains('hero-media'),
      phase: i * 1.37, px: 0, py: 0, hover: 0, tex: null, loading: false, ready: false
    });
  });
  if (!targets.length) return;

  var canvas = document.createElement('canvas');
  canvas.id = 'twHome3d';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { canvas.remove(); return; }
  renderer.setClearColor(0x000000, 0);
  renderer.outputEncoding = THREE.sRGBEncoding;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 30);

  /* ---- character plane: subdivided geometry, depth-displaced in vertex shader ---- */
  var charUniforms = {
    map: { value: null },
    uTime: { value: 0 },
    uFadeLeft: { value: 0 }
  };
  var charMat = new THREE.ShaderMaterial({
    uniforms: charUniforms,
    transparent: true,
    vertexShader: [
      'varying vec2 vUv; varying float vDepth;',
      'uniform float uTime;',
      'void main(){',
      '  vUv = uv;',
      '  vec3 p = position;',
      /* subject sits centre-frame in every character image: push the centre
         toward the camera, let the edges fall back — real geometric depth */
      '  vec2 c = uv - vec2(0.5, 0.46);',
      '  float subject = exp(-dot(c * vec2(2.1, 1.75), c * vec2(2.1, 1.75)) * 2.4);',
      '  float lower = smoothstep(0.85, 0.15, uv.y) * 0.35;',
      '  float depth = subject * 0.55 + lower * subject;',
      '  p.z += depth;',
      '  vDepth = depth;',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'varying vec2 vUv; varying float vDepth;',
      'uniform sampler2D map; uniform float uFadeLeft;',
      'void main(){',
      '  vec4 col = texture2D(map, vUv);',
      /* gentle depth lighting: nearer parts slightly brighter, no text, no overlay */
      '  col.rgb *= 0.94 + vDepth * 0.22;',
      '  float a = 1.0;',
      '  if (uFadeLeft > 0.5) a = smoothstep(0.0, 0.34, vUv.x);',
      '  gl_FragColor = vec4(col.rgb, col.a * a);',
      '}'
    ].join('\n')
  });
  var charGeo = new THREE.PlaneGeometry(3.2, 2.4, 96, 72);
  var character = new THREE.Mesh(charGeo, charMat);

  /* soft shadow plane behind the character, offset opposite the camera */
  var shadowMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: [
      'varying vec2 vUv;',
      'void main(){',
      '  vec2 c = vUv - 0.5;',
      '  float a = smoothstep(0.5, 0.08, length(c * vec2(1.0, 1.35))) * 0.55;',
      '  gl_FragColor = vec4(0.0, 0.0, 0.02, a);',
      '}'
    ].join('\n')
  });
  var shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 2.8), shadowMat);
  shadow.position.z = -0.85;

  /* 3D particles floating at several depths around the character */
  var pCount = 90, pPos = new Float32Array(pCount * 3);
  for (var i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 4.6;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 3.4;
    pPos[i * 3 + 2] = -0.6 + Math.random() * 1.9;
  }
  var pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  var particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    color: 0x7fd8ff, size: 0.035, transparent: true, opacity: 0.75, depthWrite: false
  }));

  var group = new THREE.Group();
  group.add(shadow); group.add(character); group.add(particles);
  scene.add(group);

  var loader = new THREE.TextureLoader();
  function loadTex(t) {
    if (t.loading || t.ready) return;
    t.loading = true;
    loader.load(t.img.getAttribute('src'), function (tex) {
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      t.tex = tex; t.ready = true;
      t.el.classList.add('twgl-on'); /* hide flat img only once 3D is ready */
      requestFrame();
    }, undefined, function () { t.loading = false; /* fallback img stays */ });
  }

  targets.forEach(function (t) {
    t.el.addEventListener('pointermove', function (e) {
      var r = t.el.getBoundingClientRect();
      t.px = ((e.clientX - r.left) / r.width - 0.5) * 2;
      t.py = ((e.clientY - r.top) / r.height - 0.5) * 2;
      t.hover = 1;
    });
    t.el.addEventListener('pointerleave', function () { t.px = 0; t.py = 0; t.hover = 0; });
  });

  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  function resize() {
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
  }
  resize();
  window.addEventListener('resize', function () { resize(); requestFrame(); });
  window.addEventListener('scroll', requestFrame, { passive: true });

  var raf = null;
  function requestFrame() { if (!raf) raf = requestAnimationFrame(frame); }

  function frame(now) {
    raf = null;
    var t = now / 1000;
    renderer.setScissorTest(true);
    renderer.clear(true, true, true);
    var anyVisible = false;

    for (var k = 0; k < targets.length; k++) {
      var tg = targets[k];
      var r = tg.el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > window.innerHeight + 80 || r.width < 10) continue;
      anyVisible = true;
      if (!tg.ready) { loadTex(tg); continue; }

      /* scissor this character into its own box — full character, never cut
         by neighbouring cards; margins inside the scene keep edges in frame */
      var x = Math.floor(r.left * dpr);
      var y = Math.floor((window.innerHeight - r.bottom) * dpr);
      var w = Math.floor(r.width * dpr), h = Math.floor(r.height * dpr);
      renderer.setViewport(x, y, w, h);
      renderer.setScissor(x, y, w, h);
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();

      var orbit = reduced ? 0 : 1;
      var scrollCam = Math.max(-1, Math.min(1,
        (window.innerHeight / 2 - (r.top + r.height / 2)) / (window.innerHeight / 2)));
      var camX = (Math.sin(t * 0.42 + tg.phase) * 0.34 + tg.px * 0.55) * orbit;
      var camY = (Math.cos(t * 0.33 + tg.phase) * 0.20 - tg.py * 0.34 + scrollCam * 0.16) * orbit;
      /* slow dolly toward the character and back — depth travel, not pop/scale */
      var camZ = 4.55 - (reduced ? 0 : (Math.sin(t * 0.30 + tg.phase) * 0.5 + 0.5) * 0.42) - tg.hover * 0.18;
      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, 0, 0.25);

      /* fit: whole character inside the box on mobile/tablet/laptop/PC */
      /* fit measured at fixed reference distance: camera dolly then truly
         brings the character toward the viewer; 0.82 margin means even at
         closest dolly + hover the whole character stays in frame, uncut */
      var visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 4.55;
      var visW = visH * camera.aspect;
      var imgAspect = tg.hero ? 16 / 9 : 4 / 3;
      var planeW, planeH;
      if (tg.hero) {
        /* hero character occupies the right side on desktop, top on mobile */
        var mobile = window.innerWidth <= 760;
        planeW = visW * (mobile ? 0.84 : 0.58);
        planeH = planeW / imgAspect;
        if (planeH > visH * (mobile ? 0.62 : 0.84)) { planeH = visH * (mobile ? 0.62 : 0.84); planeW = planeH * imgAspect; }
        group.position.x = mobile ? 0 : visW * 0.17;
        group.position.y = mobile ? visH * 0.16 : 0;
      } else {
        planeW = Math.min(visW * 0.82, visH * 0.82 * imgAspect);
        planeH = planeW / imgAspect;
        group.position.x = 0; group.position.y = 0;
      }
      character.scale.set(planeW / 3.2, planeH / 2.4, 1);
      shadow.scale.set(planeW / 3.2, planeH / 2.4, 1);
      shadow.position.x = -camX * 0.35;
      shadow.position.y = -0.16 - camY * 0.25;
      particles.rotation.z = reduced ? 0 : t * 0.02 + tg.phase;
      particles.position.z = reduced ? 0 : Math.sin(t * 0.5 + tg.phase) * 0.12;

      /* character turns in real 3D space as the camera orbits */
      group.rotation.y = (Math.sin(t * 0.42 + tg.phase) * 0.10 + tg.px * 0.16) * orbit;
      group.rotation.x = (-Math.cos(t * 0.33 + tg.phase) * 0.06 + tg.py * 0.10) * orbit;
      group.position.z = reduced ? 0 : Math.sin(t * 0.30 + tg.phase) * 0.10;

      charUniforms.map.value = tg.tex;
      charUniforms.uTime.value = t;
      charUniforms.uFadeLeft.value = tg.hero && window.innerWidth > 760 ? 1 : 0;
      renderer.render(scene, camera);
    }
    renderer.setScissorTest(false);
    if (anyVisible && !reduced) requestFrame();
  }
  requestFrame();
})();
