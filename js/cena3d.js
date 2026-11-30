/*
 * ============================================================================
 *  cena3d.js — O PLANETA EM 3D (Three.js)
 * ============================================================================
 *
 *  Toda cena 3D do Three.js tem os mesmos ingredientes:
 *
 *    1. RENDERER (renderizador) ... desenha a cena dentro do <canvas>
 *    2. SCENE (cena) .............. a "caixa" onde colocamos os objetos
 *    3. CAMERA .................... o ponto de vista de quem olha
 *    4. LUZES ..................... sem luz, tudo ficaria preto
 *    5. OBJETOS ................... aqui: estrelas e o planeta (uma esfera)
 *    6. LOOP DE ANIMAÇÃO .......... redesenha a cena ~60 vezes por segundo
 *
 *  O planeta é uma ESFERA com uma IMAGEM "colada" na superfície (textura),
 *  igual a embrulhar uma bola com um mapa-múndi. As imagens estão em
 *  js/texturas.js.
 *
 *  Este arquivo expõe um objeto global, window.Cena3D, com as funções que o
 *  app.js usa: iniciar(), mostrar(id), zoom(), girar(), centralizar()...
 *
 *  Se algo der errado (navegador sem WebGL, sem internet para baixar o
 *  Three.js...), avisamos o app.js, que mostra uma imagem no lugar.
 */

window.Cena3D = (function () {
  // Variáveis "privadas" deste módulo (só as funções aqui de dentro as enxergam).
  let THREE = null; // a biblioteca, carregada sob demanda
  let renderer, cena, camera, controles, luz;
  let planetaAtual = null; // grupo 3D do planeta mostrado
  let idAtual = null;
  let movimentoReduzido = false;
  let pausado = false;
  let escalaEntrada = 1; // animação de entrada ao trocar de planeta
  const texturasCarregadas = {}; // cache: cada imagem só é processada uma vez

  // Distância "padrão" da câmera e limites do zoom (evitam desorientação).
  const DISTANCIA_PADRAO = 4.6;
  const DISTANCIA_MIN = 2.2;
  const DISTANCIA_MAX = 9;

  /** Verifica se o navegador consegue usar WebGL (o "motor" 3D do navegador). */
  function temWebGL() {
    try {
      const teste = document.createElement('canvas');
      return Boolean(teste.getContext('webgl2') || teste.getContext('webgl'));
    } catch (e) {
      return false;
    }
  }

  /**
   * Prepara tudo. Recebe o <canvas> e duas funções de aviso:
   *   aoFicarPronto() — o primeiro planeta já está visível
   *   aoFalhar(msg)   — algo deu errado; msg explica o quê
   */
  async function iniciar(canvas, { idInicial, reduzirMovimento, aoFicarPronto, aoFalhar }) {
    movimentoReduzido = reduzirMovimento;

    if (!temWebGL()) {
      aoFalhar('Seu navegador ou computador não tem suporte a WebGL.');
      return;
    }

    // 1) Baixa o Three.js. "import()" carrega um módulo JavaScript sob demanda;
    //    os endereços estão no "importmap" do index.html.
    let OrbitControls;
    try {
      THREE = await import('three');
      ({ OrbitControls } = await import('three/addons/controls/OrbitControls.js'));
    } catch (e) {
      aoFalhar('Não foi possível baixar a biblioteca 3D (verifique a conexão com a internet).');
      return;
    }

    try {
      // 2) RENDERER: desenha no canvas. antialias suaviza as bordas.
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // nitidez em telas de alta densidade, com limite
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping; // "curva de cinema": luzes e sombras mais naturais
      renderer.toneMappingExposure = 1.15; // "abertura" da câmera: um pouco mais de luz
      renderer.shadowMap.enabled = true; // sombras (do planeta sobre os anéis de Saturno)

      // 3) CENA e CÂMERA (perspectiva: objetos longe parecem menores).
      cena = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
      camera.position.set(0, 0.6, DISTANCIA_PADRAO);

      // 4) LUZES: uma luz forte vinda da esquerda (o "Sol") e uma luz ambiente
      //    bem fraca, para o lado noturno não ficar 100% preto.
      luz = new THREE.DirectionalLight(0xfff4e6, 4);
      luz.position.set(-5, 2, 3);
      luz.castShadow = true;
      luz.shadow.mapSize.set(2048, 2048);
      luz.shadow.camera.left = luz.shadow.camera.bottom = -3;
      luz.shadow.camera.right = luz.shadow.camera.top = 3;
      cena.add(luz);
      cena.add(new THREE.AmbientLight(0x8aa0c8, 0.15));

      // 5) ESTRELAS de fundo: milhares de pontos espalhados numa esfera grande.
      cena.add(criarEstrelas());

      // CONTROLES DE ÓRBITA: arrastar gira a câmera ao redor do planeta;
      // a roda do mouse (ou o gesto de pinça) aproxima e afasta.
      controles = new OrbitControls(camera, canvas);
      controles.enableDamping = true; // movimento suave, com "inércia"
      controles.enablePan = false; // não deixa "arrastar" o planeta para fora da tela
      controles.minDistance = DISTANCIA_MIN;
      controles.maxDistance = DISTANCIA_MAX;
      controles.minPolarAngle = 0.35; // limites de inclinação: nada de virar de cabeça para baixo
      controles.maxPolarAngle = Math.PI - 0.35;
      controles.rotateSpeed = 0.6;

      // Mantém o tamanho do desenho igual ao tamanho do quadro na página.
      new ResizeObserver(() => ajustarTamanho(canvas)).observe(canvas);
      ajustarTamanho(canvas);

      // Mostra o primeiro planeta e começa o loop de animação.
      mostrar(idInicial);
      renderer.setAnimationLoop(animar);
      aoFicarPronto();
    } catch (e) {
      aoFalhar('Ocorreu um erro ao montar a cena 3D.');
    }
  }

  function ajustarTamanho(canvas) {
    const largura = canvas.clientWidth;
    const altura = canvas.clientHeight;
    if (!largura || !altura) return;
    renderer.setSize(largura, altura, false);
    camera.aspect = largura / altura;
    camera.updateProjectionMatrix();
  }

  function criarEstrelas() {
    const quantidade = 2500;
    const posicoes = new Float32Array(quantidade * 3);
    for (let i = 0; i < quantidade; i++) {
      // ponto aleatório na superfície de uma esfera de raio 60
      const u = Math.random() * 2 - 1;
      const angulo = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u) * 60;
      posicoes[i * 3] = Math.cos(angulo) * r;
      posicoes[i * 3 + 1] = u * 60;
      posicoes[i * 3 + 2] = Math.sin(angulo) * r;
    }
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
    const material = new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.85 });
    return new THREE.Points(geometria, material);
  }

  /** Converte uma imagem de texturas.js numa textura do Three.js (com cache). */
  function textura(nome, ehCor = true) {
    if (!texturasCarregadas[nome]) {
      const t = new THREE.TextureLoader().load(window.TEXTURAS[nome]);
      // Imagens de COR precisam desta marcação para as cores saírem corretas.
      if (ehCor) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8; // nitidez quando a superfície é vista de lado
      texturasCarregadas[nome] = t;
    }
    return texturasCarregadas[nome];
  }

  /**
   * Monta o planeta: um "grupo" com a esfera e os extras
   * (nuvens, brilho da atmosfera e anéis), inclinado no ângulo real do eixo.
   */
  function criarPlaneta(p) {
    const grupo = new THREE.Group();
    const eixo = new THREE.Group(); // grupo inclinado (eixo de rotação)
    // z = inclinação real do eixo (ex.: 23,4° da Terra, 98° de Urano);
    // x = um leve giro em direção à câmera, para vermos um pouco do polo norte
    //     e a face iluminada dos anéis de Saturno.
    eixo.rotation.set(0.35, 0, THREE.MathUtils.degToRad(p.inclinacaoEixo));
    grupo.add(eixo);

    // Saturno fica menor para os anéis caberem na tela.
    const raio = p.aneis ? 0.62 : 1;

    // A ESFERA: geometria (formato) + material (aparência).
    // 96 × 64 = quantidade de "fatias" da esfera: mais fatias, borda mais redonda.
    const material = new THREE.MeshStandardMaterial({
      map: textura(p.id), // a imagem da superfície
      roughness: 1, // superfície fosca (sem brilho de plástico)
      metalness: 0,
    });
    // Relevo (crateras) em Mercúrio e Marte: o "normal map" desvia a luz em cada ponto.
    if (window.TEXTURAS[p.id + 'Relevo']) {
      material.normalMap = textura(p.id + 'Relevo', false);
    }
    const esfera = new THREE.Mesh(new THREE.SphereGeometry(raio, 96, 64), material);
    esfera.castShadow = true;
    eixo.add(esfera);

    // NUVENS da Terra: uma segunda esfera, um pouco maior e transparente.
    // A imagem de nuvens é usada como "alphaMap": branco = visível, preto = invisível.
    // MeshLambertMaterial = material fosco, sem reflexo brilhante (nuvem não brilha como plástico).
    if (p.id === 'terra') {
      const nuvens = new THREE.Mesh(
        new THREE.SphereGeometry(raio * 1.01, 96, 64),
        new THREE.MeshLambertMaterial({ color: 0xffffff, alphaMap: textura('terraNuvens', false), transparent: true, depthWrite: false }),
      );
      nuvens.name = 'nuvens';
      eixo.add(nuvens);
    }

    // ATMOSFERA: um brilho na borda do planeta (ver criarAtmosfera).
    if (p.id !== 'mercurio') grupo.add(criarAtmosfera(p, raio));

    // ANÉIS de Saturno: um disco plano com furo no meio.
    if (p.aneis) eixo.add(criarAneis(raio));

    grupo.userData.esfera = esfera;
    return grupo;
  }

  /**
   * Brilho atmosférico com um pequeno "shader" (programa que roda na placa de
   * vídeo). A ideia: quanto mais de lado vemos a superfície (borda do planeta),
   * mais atmosfera a luz atravessa — então mais brilha. Isso se chama "efeito
   * Fresnel". Também apagamos o brilho no lado onde não bate luz do Sol.
   */
  function criarAtmosfera(p, raio) {
    const material = new THREE.ShaderMaterial({
      uniforms: {
        cor: { value: new THREE.Color(p.cor) },
        direcaoLuz: { value: luz.position.clone().normalize() },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vVisao;
        void main() {
          vec4 posicaoMundo = modelMatrix * vec4(position, 1.0);
          vNormal = normalize(mat3(modelMatrix) * normal);       // para onde a superfície "aponta"
          vVisao = normalize(cameraPosition - posicaoMundo.xyz); // direção até a câmera
          gl_Position = projectionMatrix * viewMatrix * posicaoMundo;
        }
      `,
      fragmentShader: `
        uniform vec3 cor;
        uniform vec3 direcaoLuz;
        varying vec3 vNormal;
        varying vec3 vVisao;
        void main() {
          float borda = pow(1.0 - abs(dot(vNormal, vVisao)), 3.0);       // 0 no centro, 1 na borda
          float iluminado = smoothstep(-0.25, 0.6, dot(vNormal, direcaoLuz)); // só do lado do Sol
          float intensidade = borda * iluminado * 1.4;
          gl_FragColor = vec4(cor * intensidade, intensidade);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending, // soma luz à imagem (como um brilho)
    });
    return new THREE.Mesh(new THREE.SphereGeometry(raio * 1.035, 96, 64), material);
  }

  /** Anéis de Saturno: a imagem é uma faixa que vai do anel interno ao externo. */
  function criarAneis(raio) {
    const interno = raio * 1.11;
    const externo = raio * 2.34;
    const geometria = new THREE.RingGeometry(interno, externo, 256, 1);
    // Ajusta as coordenadas da imagem: a posição na faixa depende só da distância
    // ao centro (assim a imagem "dá a volta" no anel em vez de ficar esticada).
    const pos = geometria.attributes.position;
    const uv = geometria.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const distancia = Math.hypot(pos.getX(i), pos.getY(i));
      uv.setXY(i, (distancia - interno) / (externo - interno), 0.5);
    }
    const aneis = new THREE.Mesh(
      geometria,
      new THREE.MeshStandardMaterial({ map: textura('saturnoAnel'), transparent: true, side: THREE.DoubleSide, roughness: 1, depthWrite: false }),
    );
    aneis.rotation.x = -Math.PI / 2; // deita o disco no plano do equador
    aneis.receiveShadow = true; // recebe a sombra do planeta
    return aneis;
  }

  /** Troca o planeta mostrado. */
  function mostrar(id) {
    if (!cena || id === idAtual) return;
    const dados = PLANETAS.find((p) => p.id === id);
    if (!dados) return;
    if (planetaAtual) {
      cena.remove(planetaAtual);
      // libera a memória da placa de vídeo (as texturas ficam no cache)
      planetaAtual.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    }
    planetaAtual = criarPlaneta(dados);
    planetaAtual.userData.esfera.rotation.y = -0.6; // longitude inicial mostrada
    cena.add(planetaAtual);
    idAtual = id;
    escalaEntrada = movimentoReduzido ? 1 : 0.82; // começa um pouco menor e "cresce"
  }

  /** O LOOP: roda a cada quadro (~60 vezes por segundo). */
  function animar() {
    if (pausado) return;
    if (planetaAtual) {
      // rotação do planeta em torno do próprio eixo
      if (!movimentoReduzido) {
        planetaAtual.userData.esfera.rotation.y += 0.0015;
        const nuvens = planetaAtual.getObjectByName('nuvens');
        if (nuvens) nuvens.rotation.y += 0.0019; // nuvens um pouco mais rápidas
      }
      // animação de entrada: aproxima a escala de 1 aos poucos
      escalaEntrada += (1 - escalaEntrada) * 0.08;
      planetaAtual.scale.setScalar(escalaEntrada);
    }
    controles.update();
    renderer.render(cena, camera);
  }

  /* ---------- Controles por botão / teclado ---------- */

  /** Aproxima (fator < 1) ou afasta (fator > 1) a câmera, respeitando os limites. */
  function zoom(fator) {
    if (!camera) return;
    const distancia = THREE.MathUtils.clamp(camera.position.length() * fator, DISTANCIA_MIN, DISTANCIA_MAX);
    camera.position.setLength(distancia);
  }

  /** Gira a câmera ao redor do planeta (ângulo em radianos). */
  function girar(angulo) {
    if (!camera) return;
    camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), angulo);
  }

  /** Volta a câmera para a posição inicial. */
  function centralizar() {
    if (!camera) return;
    camera.position.set(0, 0.6, DISTANCIA_PADRAO);
    controles.target.set(0, 0, 0);
  }

  function definirMovimentoReduzido(valor) {
    movimentoReduzido = valor;
  }

  /** Pausa o desenho (economiza bateria quando o 3D não está visível). */
  function pausar(valor) {
    pausado = valor;
  }

  // Só estas funções ficam acessíveis de fora (pelo app.js).
  return { iniciar, mostrar, zoom, girar, centralizar, definirMovimentoReduzido, pausar };
})();
