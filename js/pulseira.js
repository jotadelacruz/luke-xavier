/* Pulseira da amizade em 3D: miçangas de acrílico com letras, renderizadas com luz e sombra reais */
const raiz = document.querySelector("[data-pulseira3d]");

if (raiz) {
  const palco = raiz.querySelector(".brac__stage");
  const legenda = raiz.querySelector(".brac__phrase");
  const botao = raiz.querySelector("[data-trocar]");
  const FRASES = ["LUKE'S VERSION", "SEM MEDO", "O SEU ESTILO", "CLUBE DO BIGODE", "MODA E CULTURA"];
  const CORES = ["#cdb8e6", "#d7261e", "#c9d8e4", "#b8743f", "#f2c94c", "#e9a99f"];
  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let iniciado = false;

  const iniciar = async () => {
    if (iniciado) return;
    iniciado = true;
    try {
      const THREE = await import("three");
      const { RoomEnvironment } = await import("./vendor/RoomEnvironment.js");
      const { RoundedBoxGeometry } = await import("./vendor/RoundedBoxGeometry.js");

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      palco.appendChild(renderer.domElement);
      renderer.domElement.setAttribute("aria-hidden", "true");

      const cena = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      cena.environmentIntensity = 0.9;

      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
      const luz = new THREE.DirectionalLight(0xfff1e0, 2.2);
      luz.position.set(-4, 8, 5);
      luz.castShadow = true;
      luz.shadow.mapSize.set(2048, 2048);
      luz.shadow.radius = 5;
      luz.shadow.bias = -0.0004;
      Object.assign(luz.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 22 });
      cena.add(luz);

      const R = 3.4, N = 28, PASSO = (Math.PI * 2) / N, LADO = 0.62;
      const chao = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.28 }));
      chao.rotation.x = -Math.PI / 2;
      chao.position.y = -LADO / 2 - 0.005;
      chao.receiveShadow = true;
      cena.add(chao);

      const grupo = new THREE.Group();
      cena.add(grupo);

      // fio
      const fio = new THREE.Mesh(
        new THREE.TorusGeometry(R, 0.05, 10, 160),
        new THREE.MeshStandardMaterial({ color: 0x2a211c, roughness: 0.8 })
      );
      fio.rotation.x = Math.PI / 2;
      grupo.add(fio);

      const geoRedonda = new THREE.SphereGeometry(LADO * 0.58, 48, 32);
      const geoLetra = new RoundedBoxGeometry(LADO * 1.12, LADO, LADO, 5, 0.09);
      const materiaisCor = CORES.map((c) => new THREE.MeshPhysicalMaterial({
        color: c, roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08,
      }));
      const brancoLiso = new THREE.MeshPhysicalMaterial({ color: 0xf6f1e8, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 });
      const texturas = new Map();
      const cuboLetra = (l, girar) => {
        const chave = l + (girar ? "r" : "");
        if (texturas.has(chave)) return texturas.get(chave);
        const c = document.createElement("canvas");
        c.width = c.height = 256;
        const x = c.getContext("2d");
        x.fillStyle = "#f6f1e8";
        x.fillRect(0, 0, 256, 256);
        x.translate(128, 132);
        if (girar) x.rotate(Math.PI);
        x.fillStyle = "#15110f";
        x.font = '800 168px "DM Sans", system-ui, sans-serif';
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.fillText(l, 0, 0);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = renderer.capabilities.getMaxAnisotropy();
        texturas.set(chave, t);
        return t;
      };
      const matLetra = (l, girar) => new THREE.MeshPhysicalMaterial({
        map: cuboLetra(l, girar), roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08,
      });

      let contas = [];
      const montar = (frase) => {
        contas.forEach((m) => grupo.remove(m));
        contas = [];
        const letras = frase.split("");
        const inicio = Math.round((N - letras.length) / 2);
        let cor = Math.floor(Math.random() * CORES.length);
        for (let i = 0; i < N; i++) {
          const k = i - inicio;
          const theta = Math.PI / 2 - (i - N / 2) * PASSO; // lê da esquerda para a direita na frente
          let m;
          const ehLetra = k >= 0 && k < letras.length && letras[k] !== " ";
          if (ehLetra) {
            const l = letras[k];
            m = new THREE.Mesh(geoLetra, [brancoLiso, brancoLiso, matLetra(l, true), brancoLiso, brancoLiso, brancoLiso]);
          } else {
            cor = (cor + 1 + (i % 2)) % CORES.length;
            m = new THREE.Mesh(geoRedonda, materiaisCor[cor]);
          }
          m.position.set(R * Math.cos(theta), 0, R * Math.sin(theta));
          m.rotation.y = -theta - Math.PI / 2;
          m.castShadow = true;
          m.receiveShadow = true;
          grupo.add(m);
          contas.push(m);
        }
        legenda.textContent = frase;
      };

      let fraseAtual = 0;
      montar(FRASES[0]);

      const ajustar = () => {
        const w = palco.clientWidth, h = palco.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // enquadra a pulseira inteira: largura ~9 unidades e profundidade ~6
        const dist = Math.max(12.8, 18.4 / camera.aspect);
        camera.position.set(0, dist * 0.58, dist * 0.82);
        camera.lookAt(0, -0.25, 0.4);
        camera.updateProjectionMatrix();
      };
      ajustar();
      new ResizeObserver(ajustar).observe(palco);

      // arrastar para girar
      let arrasto = null, extra = 0, vel = 0;
      palco.addEventListener("pointerdown", (e) => {
        arrasto = { x: e.clientX, base: extra };
        palco.setPointerCapture(e.pointerId);
        palco.classList.add("is-drag");
      });
      palco.addEventListener("pointermove", (e) => {
        if (!arrasto) return;
        const novo = arrasto.base + (e.clientX - arrasto.x) * 0.012;
        vel = novo - extra;
        extra = novo;
      });
      const soltar = () => { arrasto = null; palco.classList.remove("is-drag"); };
      palco.addEventListener("pointerup", soltar);
      palco.addEventListener("pointercancel", soltar);

      botao.addEventListener("click", () => {
        fraseAtual = (fraseAtual + 1) % FRASES.length;
        montar(FRASES[fraseAtual]);
        extra = 0;
      });

      let visivel = true;
      new IntersectionObserver((es) => { visivel = es[0].isIntersecting; }).observe(palco);
      const relogio = new THREE.Clock();
      const quadro = () => {
        requestAnimationFrame(quadro);
        if (!visivel) return;
        const t = relogio.getElapsedTime();
        if (!arrasto) { extra *= 0.985; if (Math.abs(vel) > 0.0005) { extra += vel; vel *= 0.92; } }
        const balanco = reduzir ? 0 : Math.sin(t * 0.45) * 0.5;
        grupo.rotation.y = balanco + extra;
        grupo.position.y = reduzir ? 0 : Math.sin(t * 0.9) * 0.04;
        renderer.render(cena, camera);
      };
      quadro();
      raiz.classList.add("is-ready");
    } catch (erro) {
      console.warn("Pulseira 3D indisponível:", erro);
      raiz.hidden = true; // sem WebGL a seção simplesmente não aparece
    }
  };

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); iniciar(); }
    }, { rootMargin: "300px" });
    io.observe(raiz);
  } else iniciar();
}
