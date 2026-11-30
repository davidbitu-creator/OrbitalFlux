/*
 * ============================================================================
 *  app.js — A INTERAÇÃO DO SITE
 * ============================================================================
 *
 *  Este arquivo "dá vida" ao HTML. Ele está dividido em blocos numerados:
 *
 *    0. FERRAMENTAS ......... pequenas funções reutilizadas (formatar números etc.)
 *    1. PREFERÊNCIAS ........ tema, tamanho da fonte, animações, modo sem 3D
 *    2. MENU ................ menu do celular e indicação da seção atual
 *    3. EXPLORADOR .......... planeta em destaque, destinos, 3D e teclado
 *    4. CARDS ............... catálogo com busca e abas
 *    5. DETALHES ............ janela com todos os dados de um planeta
 *    6. CARROSSEL ........... galeria de imagens
 *    7. COMPARAR ............ tabela entre dois planetas
 *    8. CONTA ............... cadastro, login e coleção de favoritos
 *    9. CONTATO ............. validação do formulário
 *   10. INÍCIO .............. chama tudo na ordem certa
 *
 *  Conceitos usados o tempo todo:
 *   - document.querySelector('#id')  → pega um elemento do HTML
 *   - elemento.addEventListener('click', funcao) → reage a uma ação do usuário
 *   - localStorage → pequena memória do navegador que sobrevive ao recarregar
 *   - PLANETAS, TIPOS, SLIDES → listas vindas de dados.js
 */

/* ===================================================================== */
/* 0. FERRAMENTAS                                                        */
/* ===================================================================== */

/** Atalho para document.querySelector. */
const $ = (seletor) => document.querySelector(seletor);

/** Formata números no padrão brasileiro (1.234,5). */
function numero(valor, casas = 0) {
  return valor.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

/* Formatação de cada medida, com a unidade (sempre a mesma em todo o site). */
const formatar = {
  diametro: (p) => `${numero(p.diametroKm)} km`,
  distancia: (p) => (p.distanciaSol < 1000 ? `${numero(p.distanciaSol, 1)} mi km` : `${numero(p.distanciaSol / 1000, 2)} bi km`),
  ano: (p) => (p.anoDias < 1000 ? `${numero(p.anoDias)} dias` : `${numero(p.anoDias / 365.25, 1)} anos`),
  dia: (p) => (p.diaHoras < 100 ? `${numero(p.diaHoras, 1)} h` : `${numero(p.diaHoras / 24)} dias`),
  temperatura: (p) => `${numero(p.temperaturaC)} °C`,
  gravidade: (p) => `${numero(p.gravidade, 1)} m/s²`,
  luas: (p) => numero(p.luas),
};

/** Busca um planeta pelo id ('terra', 'marte'...). */
function planetaPorId(id) {
  return PLANETAS.find((p) => p.id === id);
}

/** Lê e grava no localStorage sem quebrar o site se ele estiver bloqueado. */
const memoria = {
  ler(chave, padrao) {
    try {
      const valor = localStorage.getItem(chave);
      return valor === null ? padrao : JSON.parse(valor);
    } catch (e) {
      return padrao;
    }
  },
  gravar(chave, valor) {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch (e) {
      /* armazenamento indisponível: segue sem salvar */
    }
  },
};

/** Mostra um aviso rápido na parte de baixo da tela (e o leitor de tela o anuncia). */
let temporizadorAviso;
function avisar(mensagem) {
  const aviso = $('#aviso');
  aviso.classList.add('visivel'); // primeiro fica visível, depois recebe o texto (assim o leitor de tela anuncia)
  aviso.textContent = mensagem;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => aviso.classList.remove('visivel'), 3500);
}

/**
 * Comportamento de ABAS acessíveis (usado no catálogo e na conta):
 * clique ou setas ← → trocam a aba; só a aba ativa entra no Tab.
 */
function configurarAbas(lista, aoTrocar) {
  const abas = [...lista.querySelectorAll('[role="tab"]')];
  function ativar(aba, darFoco) {
    abas.forEach((a) => {
      const ativa = a === aba;
      a.setAttribute('aria-selected', String(ativa));
      a.tabIndex = ativa ? 0 : -1;
    });
    if (darFoco) aba.focus();
    aoTrocar(aba);
  }
  abas.forEach((aba, i) => {
    aba.addEventListener('click', () => ativar(aba, false));
    aba.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const passo = e.key === 'ArrowRight' ? 1 : -1;
      ativar(abas[(i + passo + abas.length) % abas.length], true);
    });
  });
}

/* ===================================================================== */
/* 1. PREFERÊNCIAS (tema, fonte, animações, 3D)                          */
/* ===================================================================== */

const raiz = document.documentElement; // o elemento <html>
const preferencias = {
  // Se a pessoa já pediu menos movimento no sistema operacional, respeitamos.
  movimentoReduzido: memoria.ler('of-movimento', window.matchMedia('(prefers-reduced-motion: reduce)').matches),
  sem3d: memoria.ler('of-sem3d', false),
};

function aplicarTema(tema) {
  raiz.dataset.tema = tema;
  const claro = tema === 'claro';
  const botao = $('#botao-tema');
  botao.setAttribute('aria-pressed', String(claro));
  botao.querySelector('.sr').textContent = claro ? 'Ativar tema escuro' : 'Ativar tema claro';
  try {
    localStorage.setItem('of-tema', tema);
  } catch (e) {
    /* ignora */
  }
}

function aplicarFonte(tamanho) {
  raiz.dataset.fonte = tamanho;
  document.querySelectorAll('[data-fonte]').forEach((b) => {
    if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', String(b.dataset.fonte === tamanho));
  });
  try {
    localStorage.setItem('of-fonte', tamanho);
  } catch (e) {
    /* ignora */
  }
}

function aplicarMovimento(reduzir) {
  preferencias.movimentoReduzido = reduzir;
  raiz.classList.toggle('movimento-reduzido', reduzir);
  $('#opcao-movimento').checked = reduzir;
  memoria.gravar('of-movimento', reduzir);
  Cena3D.definirMovimentoReduzido(reduzir);
  carrossel.atualizarAutomatico();
}

function iniciarPreferencias() {
  aplicarTema(raiz.dataset.tema || 'escuro');
  aplicarFonte(raiz.dataset.fonte || 'pequena');

  $('#botao-tema').addEventListener('click', () => {
    aplicarTema(raiz.dataset.tema === 'claro' ? 'escuro' : 'claro');
  });

  // Abre/fecha o painel de acessibilidade.
  const botao = $('#botao-acessibilidade');
  const painel = $('#painel-acessibilidade');
  function abrirPainel(abrir) {
    painel.hidden = !abrir;
    botao.setAttribute('aria-expanded', String(abrir));
  }
  botao.addEventListener('click', () => abrirPainel(painel.hidden));
  // Esc fecha o painel e devolve o foco ao botão (o usuário não "se perde").
  painel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      abrirPainel(false);
      botao.focus();
    }
  });
  // Clicar fora do painel também fecha.
  document.addEventListener('click', (e) => {
    if (!painel.hidden && !painel.contains(e.target) && !botao.contains(e.target)) abrirPainel(false);
  });

  painel.querySelectorAll('button[data-fonte]').forEach((b) => {
    b.addEventListener('click', () => aplicarFonte(b.dataset.fonte));
  });
  $('#opcao-movimento').addEventListener('change', (e) => aplicarMovimento(e.target.checked));
  $('#opcao-sem3d').checked = preferencias.sem3d;
  $('#opcao-sem3d').addEventListener('change', (e) => definirSem3d(e.target.checked));

  aplicarMovimento(preferencias.movimentoReduzido);
}

/* ===================================================================== */
/* 2. MENU                                                               */
/* ===================================================================== */

function iniciarMenu() {
  const botao = $('.menu-botao');
  const menu = $('#menu');
  botao.addEventListener('click', () => {
    const abrir = !menu.classList.contains('aberto');
    menu.classList.toggle('aberto', abrir);
    botao.setAttribute('aria-expanded', String(abrir));
    botao.querySelector('.sr').textContent = abrir ? 'Fechar menu' : 'Abrir menu';
  });
  // Ao escolher um link no celular, o menu fecha.
  menu.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') {
      menu.classList.remove('aberto');
      botao.setAttribute('aria-expanded', 'false');
    }
  });

  // Indica no menu a seção que está na tela (visibilidade do estado do sistema).
  // IntersectionObserver avisa quando um elemento entra ou sai da área visível.
  const links = [...menu.querySelectorAll('a')];
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        links.forEach((l) => l.setAttribute('aria-current', String(l.getAttribute('href') === '#' + entrada.target.id)));
      });
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  document.querySelectorAll('main > section').forEach((s) => observador.observe(s));
}

/* ===================================================================== */
/* 3. EXPLORADOR (planeta em destaque + 3D)                              */
/* ===================================================================== */

let planetaSelecionado = memoria.ler('of-planeta', 'terra');
if (!planetaPorId(planetaSelecionado)) planetaSelecionado = 'terra';
let estado3d = 'parado'; // 'parado' | 'carregando' | 'pronto' | 'falhou'

/** Cria os botões de destino (um por planeta). */
function montarDestinos() {
  const lista = $('#lista-destinos');
  lista.innerHTML = PLANETAS.map(
    (p) => `
      <li>
        <button type="button" data-id="${p.id}">
          <img src="img/planetas/${p.id}.webp" alt="" width="28" height="28" />${p.nome}
        </button>
      </li>`,
  ).join('');
  lista.addEventListener('click', (e) => {
    const botao = e.target.closest('button[data-id]');
    if (botao) selecionarPlaneta(botao.dataset.id);
  });
}

/** Troca o planeta: atualiza o 3D, o texto em destaque e os indicadores. */
function selecionarPlaneta(id) {
  const p = planetaPorId(id);
  if (!p) return;
  planetaSelecionado = id;
  memoria.gravar('of-planeta', id);

  // Texto do cartão "Em destaque"
  $('#destaque-nome').textContent = p.nome;
  $('#destaque-tipo').textContent = TIPOS[p.tipo];
  $('#destaque-resumo').textContent = p.resumo;
  $('#destaque-dados').innerHTML = `
    <div><dt>Diâmetro</dt><dd>${formatar.diametro(p)}</dd></div>
    <div><dt>Do Sol</dt><dd>${formatar.distancia(p)}</dd></div>
    <div><dt>Ano</dt><dd>${formatar.ano(p)}</dd></div>`;
  $('.destaque').style.setProperty('--cor-planeta', p.cor);
  atualizarBotaoSalvar();

  // Indicador do planeta selecionado (posição e botão marcado).
  const indice = PLANETAS.indexOf(p);
  $('#posicao').textContent = `${indice + 1} / ${PLANETAS.length}`;
  document.querySelectorAll('#lista-destinos button').forEach((b) => {
    b.setAttribute('aria-current', String(b.dataset.id === id));
  });

  // 3D (ou a imagem, no modo sem 3D)
  Cena3D.mostrar(id);
  const imagem = $('#cena-imagem');
  imagem.src = `img/planetas/${id}.webp`;
  imagem.alt = `Ilustração do planeta ${p.nome}`;

  registrarVisita(id);
}

/** Anda para o planeta anterior (-1) ou próximo (+1), em círculo. */
function passarPlaneta(passo) {
  const indice = PLANETAS.findIndex((p) => p.id === planetaSelecionado);
  const novo = PLANETAS[(indice + passo + PLANETAS.length) % PLANETAS.length];
  selecionarPlaneta(novo.id);
}

/** Progresso discreto: quantos planetas a pessoa já viu (sem precisar de conta). */
function registrarVisita(id) {
  const visitados = memoria.ler('of-visitados', []);
  if (!visitados.includes(id)) {
    visitados.push(id);
    memoria.gravar('of-visitados', visitados);
  }
  $('#progresso').textContent =
    visitados.length === PLANETAS.length
      ? 'Você já explorou os oito planetas. ✦'
      : `Planetas explorados: ${visitados.length} de ${PLANETAS.length}`;
}

/** Mostra uma mensagem de estado sobre a cena (carregando, erro, modo imagem). */
function estadoCena(mensagem) {
  $('#cena-estado').textContent = mensagem;
}

/** Liga ou desliga a imagem no lugar do 3D. */
function mostrarImagem(sim) {
  $('#cena-imagem').hidden = !sim;
  $('#canvas-3d').style.visibility = sim ? 'hidden' : 'visible';
}

/** Inicia o Three.js (só uma vez). Se falhar, o site continua com imagens. */
function iniciar3d() {
  if (estado3d !== 'parado') return;
  estado3d = 'carregando';
  estadoCena('Carregando a cena 3D…');
  Cena3D.iniciar($('#canvas-3d'), {
    idInicial: planetaSelecionado,
    reduzirMovimento: preferencias.movimentoReduzido,
    aoFicarPronto() {
      estado3d = 'pronto';
      estadoCena('');
      mostrarImagem(false);
    },
    aoFalhar(motivo) {
      estado3d = 'falhou';
      mostrarImagem(true);
      estadoCena(`3D indisponível: ${motivo} Todo o conteúdo continua acessível pelas imagens e cards.`);
    },
  });
}

/** Opção "Desativar o 3D" do painel de acessibilidade. */
function definirSem3d(sim) {
  preferencias.sem3d = sim;
  memoria.gravar('of-sem3d', sim);
  if (sim) {
    Cena3D.pausar(true);
    mostrarImagem(true);
    estadoCena('Modo imagem: o 3D está desligado.');
  } else if (estado3d === 'falhou') {
    estadoCena('O 3D não está disponível neste navegador.');
  } else {
    Cena3D.pausar(false);
    estadoCena('');
    if (estado3d === 'parado') iniciar3d();
    else mostrarImagem(false);
  }
}

function iniciarExplorador() {
  montarDestinos();
  selecionarPlaneta(planetaSelecionado);

  // Botões de controle (equivalentes ao mouse).
  $('#btn-anterior').addEventListener('click', () => passarPlaneta(-1));
  $('#btn-proximo').addEventListener('click', () => passarPlaneta(1));
  $('#btn-aproximar').addEventListener('click', () => Cena3D.zoom(0.8));
  $('#btn-afastar').addEventListener('click', () => Cena3D.zoom(1.25));
  $('#btn-girar').addEventListener('click', () => Cena3D.girar(Math.PI / 4));
  $('#btn-centralizar').addEventListener('click', () => Cena3D.centralizar());

  // Teclado quando o foco está na cena: ← → trocam de planeta; + − zoom; R centraliza.
  $('#cena').addEventListener('keydown', (e) => {
    const acoes = {
      ArrowLeft: () => passarPlaneta(-1),
      ArrowRight: () => passarPlaneta(1),
      '+': () => Cena3D.zoom(0.8),
      '=': () => Cena3D.zoom(0.8),
      '-': () => Cena3D.zoom(1.25),
      r: () => Cena3D.centralizar(),
      R: () => Cena3D.centralizar(),
    };
    if (acoes[e.key]) {
      e.preventDefault();
      acoes[e.key]();
    }
  });

  $('#destaque-detalhes').addEventListener('click', () => abrirDetalhes(planetaSelecionado));
  $('#destaque-salvar').addEventListener('click', () => alternarFavorito(planetaSelecionado));

  // Pausa o 3D quando a seção inicial sai da tela (economia de bateria/processamento).
  new IntersectionObserver(([entrada]) => {
    if (!preferencias.sem3d) Cena3D.pausar(!entrada.isIntersecting);
  }).observe($('#inicio'));

  if (preferencias.sem3d) definirSem3d(true);
  else iniciar3d();
}

/* ===================================================================== */
/* 4. CARDS (catálogo com busca e abas)                                  */
/* ===================================================================== */

let filtroTipo = 'todos';

/** Remove acentos e deixa minúsculo: "Júpiter" e "jupiter" viram iguais na busca. */
function normalizar(texto) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** HTML de um card. As informações vêm do objeto do planeta. */
function htmlCard(p) {
  return `
    <li>
      <article class="card" style="--cor-planeta: ${p.cor}">
        <div class="card-imagem">
          <img src="img/planetas/${p.id}.webp" alt="Ilustração do planeta ${p.nome}" loading="lazy" width="256" height="256" />
        </div>
        <h3>${p.nome}</h3>
        <p class="etiqueta">${TIPOS[p.tipo]}</p>
        <p>${p.resumo}</p>
        <dl class="dados-rapidos">
          <div><dt>Do Sol</dt><dd>${formatar.distancia(p)}</dd></div>
          <div><dt>Ano</dt><dd>${formatar.ano(p)}</dd></div>
          <div><dt>Luas</dt><dd>${formatar.luas(p)}</dd></div>
        </dl>
        <p class="card-curiosidade"><strong>Curiosidade:</strong> ${p.curiosidades[0]}</p>
        <div class="card-botoes">
          <button class="botao botao-contorno" type="button" data-acao="detalhes" data-id="${p.id}">Detalhes</button>
          <button class="botao botao-texto" type="button" data-acao="ver3d" data-id="${p.id}"><svg aria-hidden="true"><use href="#i-cubo" /></svg>Ver em 3D</button>
          <button class="botao botao-texto botao-salvar" type="button" data-acao="salvar" data-id="${p.id}" aria-pressed="false"><svg aria-hidden="true"><use href="#i-estrela" /></svg><span>Salvar</span></button>
        </div>
      </article>
    </li>`;
}

/** Aplica a busca e a aba atual, e redesenha a grade. */
function filtrarCards() {
  const termo = normalizar($('#busca').value);
  const lista = PLANETAS.filter((p) => {
    const tipoOk = filtroTipo === 'todos' || p.tipo === filtroTipo;
    const nomeOk = !termo || normalizar(p.nome).includes(termo) || normalizar(p.nomeIngles).includes(termo);
    return tipoOk && nomeOk;
  });

  $('#grade-cards').innerHTML = lista.map(htmlCard).join('');
  $('#estado-vazio').hidden = lista.length > 0;
  $('#resultado-busca').textContent =
    lista.length === 1 ? '1 planeta encontrado.' : `${lista.length} planetas encontrados.`;
  atualizarBotoesSalvar();
}

function iniciarCards() {
  $('#busca').addEventListener('input', filtrarCards);
  $('#limpar-busca').addEventListener('click', () => {
    $('#busca').value = '';
    filtrarCards();
    $('#busca').focus();
  });
  configurarAbas($('#planetas .abas'), (aba) => {
    filtroTipo = aba.dataset.tipo;
    filtrarCards();
  });

  // "Delegação de eventos": um único ouvinte na grade atende todos os botões dos cards.
  $('#grade-cards').addEventListener('click', (e) => {
    const botao = e.target.closest('button[data-acao]');
    if (!botao) return;
    const id = botao.dataset.id;
    if (botao.dataset.acao === 'detalhes') abrirDetalhes(id);
    if (botao.dataset.acao === 'salvar') alternarFavorito(id);
    if (botao.dataset.acao === 'ver3d') {
      selecionarPlaneta(id);
      $('#inicio').scrollIntoView({ behavior: preferencias.movimentoReduzido ? 'auto' : 'smooth' });
      $('#cena').focus({ preventScroll: true });
    }
  });
  filtrarCards();
}

/* ===================================================================== */
/* 5. DETALHES (janela <dialog>)                                         */
/* ===================================================================== */

function abrirDetalhes(id) {
  const p = planetaPorId(id);
  const linhas = [
    ['Diâmetro', formatar.diametro(p)],
    ['Distância média do Sol', formatar.distancia(p)],
    ['Duração do ano', `${formatar.ano(p)} (${numero(p.anoDias)} dias terrestres)`],
    ['Duração do dia', formatar.dia(p)],
    ['Temperatura média', `${formatar.temperatura(p)} — ${p.notaTemperatura}`],
    ['Gravidade', `${formatar.gravidade(p)} (Terra: 9,8)`],
    ['Luas conhecidas', formatar.luas(p)],
    ['Inclinação do eixo', `${numero(p.inclinacaoEixo, 1)}°`],
  ];
  $('#dialogo-conteudo').innerHTML = `
    <div class="dialogo-topo">
      <img src="img/planetas/${p.id}.webp" alt="Ilustração do planeta ${p.nome}" width="144" height="144" />
      <div>
        <p class="etiqueta">${TIPOS[p.tipo]}</p>
        <h2 id="dialogo-titulo">${p.nome}</h2>
        <p>${p.resumo}</p>
      </div>
    </div>
    <table class="tabela">
      <caption class="sr">Dados científicos de ${p.nome}</caption>
      <tbody>${linhas.map(([nome, valor]) => `<tr><th scope="row">${nome}</th><td>${valor}</td></tr>`).join('')}</tbody>
    </table>
    <h3>Atmosfera</h3>
    <p>${p.atmosfera}</p>
    <h3>Curiosidades</h3>
    <ul>${p.curiosidades.map((c) => `<li>${c}</li>`).join('')}</ul>
    <p class="dica">Fonte: NASA — Planetary Fact Sheet e NASA Science.</p>`;
  $('#dialogo').showModal(); // showModal(): abre por cima de tudo e prende o foco dentro
}

function iniciarDetalhes() {
  const dialogo = $('#dialogo');
  $('#dialogo-fechar').addEventListener('click', () => dialogo.close());
  // Clicar no fundo escuro (fora da caixa) também fecha.
  dialogo.addEventListener('click', (e) => {
    if (e.target === dialogo) dialogo.close();
  });
}

/* ===================================================================== */
/* 6. CARROSSEL                                                          */
/* ===================================================================== */

const carrossel = {
  atual: 0,
  pausadoPeloUsuario: false,
  pausadoTemporariamente: false, // mouse em cima ou foco dentro
  temporizador: null,

  montar() {
    $('#carrossel-trilho').innerHTML = SLIDES.map(
      (s, i) => `
        <li class="slide" aria-roledescription="slide" aria-label="${i + 1} de ${SLIDES.length}">
          <figure>
            <img src="${s.imagem}" alt="${s.alt}" loading="lazy" width="1280" height="800" />
            <figcaption><h3>${s.titulo}</h3><p>${s.texto}</p></figcaption>
          </figure>
        </li>`,
    ).join('');
    $('#carrossel-pontos').innerHTML = SLIDES.map(
      (s, i) => `<button type="button" data-indice="${i}" aria-label="Mostrar imagem ${i + 1} de ${SLIDES.length}: ${s.titulo}"></button>`,
    ).join('');

    $('#carrossel-anterior').addEventListener('click', () => this.ir(this.atual - 1, true));
    $('#carrossel-proximo').addEventListener('click', () => this.ir(this.atual + 1, true));
    $('#carrossel-pontos').addEventListener('click', (e) => {
      const ponto = e.target.closest('button');
      if (ponto) this.ir(Number(ponto.dataset.indice), true);
    });
    $('#carrossel-pausa').addEventListener('click', () => {
      this.pausadoPeloUsuario = !this.pausadoPeloUsuario;
      this.atualizarAutomatico();
    });

    // Pausa enquanto o mouse está em cima ou o foco está dentro (dá tempo de ler).
    const caixa = $('#carrossel');
    caixa.addEventListener('mouseenter', () => this.pausarTemporariamente(true));
    caixa.addEventListener('mouseleave', () => this.pausarTemporariamente(false));
    caixa.addEventListener('focusin', () => this.pausarTemporariamente(true));
    caixa.addEventListener('focusout', () => this.pausarTemporariamente(false));

    this.ir(0, false);
    this.atualizarAutomatico();
  },

  /** Vai para o slide n (volta ao começo depois do último). */
  ir(n, peloUsuario) {
    this.atual = (n + SLIDES.length) % SLIDES.length;
    // Move o "trilho" com todos os slides: -100% = um slide para a esquerda.
    $('#carrossel-trilho').style.transform = `translateX(-${this.atual * 100}%)`;
    document.querySelectorAll('.slide').forEach((slide, i) => {
      slide.setAttribute('aria-hidden', String(i !== this.atual)); // slides escondidos não são lidos
    });
    document.querySelectorAll('#carrossel-pontos button').forEach((b, i) => {
      b.setAttribute('aria-current', String(i === this.atual));
    });
    // Só anunciamos a troca quando foi a pessoa que pediu (não a cada avanço automático).
    $('#carrossel-trilho').setAttribute('aria-live', peloUsuario ? 'polite' : 'off');
  },

  pausarTemporariamente(sim) {
    this.pausadoTemporariamente = sim;
    this.atualizarAutomatico();
  },

  /** Liga ou desliga a passagem automática (a cada 6 s). */
  atualizarAutomatico() {
    clearInterval(this.temporizador);
    const botao = $('#carrossel-pausa');
    // Com "reduzir animações" ligado, o carrossel começa parado.
    const parado = this.pausadoPeloUsuario || preferencias.movimentoReduzido;
    botao.setAttribute('aria-pressed', String(parado));
    botao.querySelector('.sr').textContent = parado ? 'Retomar a passagem automática' : 'Pausar a passagem automática';
    if (!parado && !this.pausadoTemporariamente) {
      this.temporizador = setInterval(() => this.ir(this.atual + 1, false), 6000);
    }
  },
};

/* ===================================================================== */
/* 7. COMPARAR                                                           */
/* ===================================================================== */

/*
 * Cada linha da tabela: nome da medida, campo do objeto, como formatar e
 * a palavra usada na relação ("maior", "mais longo"...).
 */
const MEDIDAS = [
  { nome: 'Diâmetro', campo: 'diametroKm', formato: formatar.diametro, palavra: 'maior' },
  { nome: 'Distância média do Sol', campo: 'distanciaSol', formato: formatar.distancia, palavra: 'mais distante' },
  { nome: 'Duração do ano', campo: 'anoDias', formato: formatar.ano, palavra: 'mais longo' },
  { nome: 'Duração do dia', campo: 'diaHoras', formato: formatar.dia, palavra: 'mais longo' },
  { nome: 'Gravidade', campo: 'gravidade', formato: formatar.gravidade, palavra: 'mais forte' },
  { nome: 'Luas conhecidas', campo: 'luas', formato: formatar.luas, palavra: 'mais luas' },
];

function compararPlanetas() {
  const a = planetaPorId($('#planeta-a').value);
  const b = planetaPorId($('#planeta-b').value);
  $('#cabecalho-a').textContent = a.nome;
  $('#cabecalho-b').textContent = b.nome;
  const corpo = $('#tabela-comparar tbody');

  if (a === b) {
    $('#comparar-resumo').textContent = 'Escolha dois planetas diferentes para comparar.';
    corpo.innerHTML = '';
    return;
  }

  // Frase-resumo com o diâmetro (a comparação mais intuitiva).
  const maior = a.diametroKm >= b.diametroKm ? a : b;
  const menor = maior === a ? b : a;
  $('#comparar-resumo').textContent = `${maior.nome} é ${numero(maior.diametroKm / menor.diametroKm, 1)} vezes maior que ${menor.nome} em diâmetro.`;

  const linhas = MEDIDAS.map((m) => {
    const va = a[m.campo];
    const vb = b[m.campo];
    let relacao;
    if (va === vb) relacao = 'iguais';
    else if (Math.min(va, vb) === 0) relacao = `só ${(va > vb ? a : b).nome} tem`;
    else {
      const vencedor = va > vb ? a : b;
      const razao = Math.max(va, vb) / Math.min(va, vb);
      // perto de 1, uma casa decimal mostraria "1,0×"; então usamos duas (ex.: 1,03×)
      relacao = `${vencedor.nome}: ${numero(razao, razao < 1.1 ? 2 : 1)}× ${m.palavra}`;
    }
    return `<tr><th scope="row">${m.nome}</th><td>${m.formato(a)}</td><td>${m.formato(b)}</td><td>${relacao}</td></tr>`;
  });
  // Temperatura: diferença em graus (não faz sentido "x vezes" com valores negativos).
  const diferenca = Math.abs(a.temperaturaC - b.temperaturaC);
  const quente = a.temperaturaC > b.temperaturaC ? a : b;
  linhas.push(
    `<tr><th scope="row">Temperatura média</th><td>${formatar.temperatura(a)}</td><td>${formatar.temperatura(b)}</td><td>${diferenca === 0 ? 'iguais' : `${quente.nome}: ${numero(diferenca)} °C mais quente`}</td></tr>`,
  );
  corpo.innerHTML = linhas.join('');
}

function iniciarComparar() {
  const opcoes = PLANETAS.map((p) => `<option value="${p.id}">${p.nome}</option>`).join('');
  $('#planeta-a').innerHTML = opcoes;
  $('#planeta-b').innerHTML = opcoes;
  $('#planeta-a').value = 'terra';
  $('#planeta-b').value = 'jupiter';
  $('#planeta-a').addEventListener('change', compararPlanetas);
  $('#planeta-b').addEventListener('change', compararPlanetas);
  $('#comparar-trocar').addEventListener('click', () => {
    const a = $('#planeta-a').value;
    $('#planeta-a').value = $('#planeta-b').value;
    $('#planeta-b').value = a;
    compararPlanetas();
  });
  compararPlanetas();
}

/* ===================================================================== */
/* 8. CONTA (cadastro, login e coleção)                                  */
/* ===================================================================== */

/*
 * IMPORTANTE: é uma conta de DEMONSTRAÇÃO. Não existe servidor; os dados ficam
 * no localStorage deste navegador. Mesmo assim, seguimos uma boa prática:
 * a senha NUNCA é guardada como texto. Guardamos um "hash" (SHA-256) da senha
 * misturada com um "sal" aleatório — um código do qual não dá para voltar à
 * senha original. No login, calculamos o hash de novo e comparamos.
 */

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function lerUsuarios() {
  return memoria.ler('of-usuarios', {});
}
function gravarUsuarios(usuarios) {
  memoria.gravar('of-usuarios', usuarios);
}
function usuarioAtual() {
  const email = memoria.ler('of-sessao', null);
  return email ? lerUsuarios()[email] || null : null;
}

/** Calcula o hash SHA-256 de (sal + senha), em hexadecimal. */
async function gerarHash(senha, sal) {
  const bytes = new TextEncoder().encode(sal + senha);
  const resumo = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(resumo)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Sal: 16 bytes aleatórios, gerados pelo próprio navegador. */
function gerarSal() {
  return [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Mostra (ou limpa) a mensagem de erro de um campo. */
function erroCampo(idCampo, mensagem) {
  const campo = document.getElementById(idCampo);
  document.getElementById('erro-' + idCampo).textContent = mensagem || '';
  campo.setAttribute('aria-invalid', mensagem ? 'true' : 'false');
  return !mensagem; // true = campo válido
}

/**
 * Valida um formulário: "regras" é um objeto { idDoCampo: função que devolve
 * a mensagem de erro ou '' }. Foca o primeiro campo com problema.
 */
function validar(regras) {
  let primeiroInvalido = null;
  for (const [id, regra] of Object.entries(regras)) {
    const ok = erroCampo(id, regra(document.getElementById(id)));
    if (!ok && !primeiroInvalido) primeiroInvalido = id;
  }
  if (primeiroInvalido) document.getElementById(primeiroInvalido).focus();
  return !primeiroInvalido;
}

/** Depois de um erro, o campo é revalidado enquanto a pessoa digita. */
function revalidarAoDigitar(regras) {
  for (const [id, regra] of Object.entries(regras)) {
    const campo = document.getElementById(id);
    const evento = campo.type === 'checkbox' ? 'change' : 'input';
    campo.addEventListener(evento, () => {
      if (campo.getAttribute('aria-invalid') === 'true') erroCampo(id, regra(campo));
    });
  }
}

const regrasEntrar = {
  'entrar-email': (c) => (!c.value.trim() ? 'Digite seu e-mail.' : !REGEX_EMAIL.test(c.value.trim()) ? 'Digite um e-mail válido, como nome@exemplo.com.' : ''),
  'entrar-senha': (c) => (!c.value ? 'Digite sua senha.' : ''),
};

const regrasCadastro = {
  'cad-nome': (c) => (c.value.trim().length < 2 ? 'Digite seu nome (pelo menos 2 letras).' : ''),
  'cad-email': (c) => {
    const email = c.value.trim().toLowerCase();
    if (!email) return 'Digite seu e-mail.';
    if (!REGEX_EMAIL.test(email)) return 'Digite um e-mail válido, como nome@exemplo.com.';
    if (lerUsuarios()[email]) return 'Já existe uma conta com este e-mail. Use a aba "Entrar".';
    return '';
  },
  'cad-senha': (c) => {
    if (c.value.length < 8) return 'A senha precisa ter pelo menos 8 caracteres.';
    if (!/[a-zA-Z]/.test(c.value) || !/[0-9]/.test(c.value)) return 'Use letras e números na senha.';
    return '';
  },
  'cad-confirmar': (c) => (!c.value ? 'Repita a senha.' : c.value !== $('#cad-senha').value ? 'As senhas não são iguais.' : ''),
  'cad-aceite': (c) => (!c.checked ? 'Marque esta opção para continuar.' : ''),
};

async function entrar(e) {
  e.preventDefault(); // impede o envio "de verdade" (que recarregaria a página)
  const msg = $('#msg-entrar');
  msg.textContent = '';
  msg.className = 'mensagem-form';
  if (!validar(regrasEntrar)) return;

  const email = $('#entrar-email').value.trim().toLowerCase();
  const usuario = lerUsuarios()[email];
  if (!usuario) {
    msg.textContent = 'Não encontramos uma conta com este e-mail. Confira ou crie uma conta na aba ao lado.';
    msg.classList.add('falha');
    return;
  }
  const hash = await gerarHash($('#entrar-senha').value, usuario.sal);
  if (hash !== usuario.hash) {
    erroCampo('entrar-senha', 'Senha incorreta. Confira e tente de novo.');
    $('#entrar-senha').focus();
    return;
  }
  memoria.gravar('of-sessao', email);
  e.target.reset();
  atualizarConta();
  avisar(`Bem-vindo(a), ${usuario.nome}!`);
}

async function cadastrar(e) {
  e.preventDefault();
  if (!validar(regrasCadastro)) return;
  const email = $('#cad-email').value.trim().toLowerCase();
  const sal = gerarSal();
  const usuarios = lerUsuarios();
  usuarios[email] = {
    nome: $('#cad-nome').value.trim(),
    email,
    sal,
    hash: await gerarHash($('#cad-senha').value, sal), // a senha em si nunca é salva
    favoritos: [],
  };
  gravarUsuarios(usuarios);
  memoria.gravar('of-sessao', email);
  e.target.reset();
  atualizarConta();
  avisar('Conta criada! Agora você pode salvar planetas na sua coleção.');
}

/** Mostra a área do visitante ou a do usuário conectado. */
function atualizarConta() {
  const usuario = usuarioAtual();
  $('#conta-visitante').hidden = Boolean(usuario);
  $('#conta-usuario').hidden = !usuario;
  if (usuario) {
    $('#usuario-nome').textContent = usuario.nome;
    $('#colecao').innerHTML = usuario.favoritos
      .map((id) => planetaPorId(id))
      .map(
        (p) => `
        <li>
          <img src="img/planetas/${p.id}.webp" alt="" width="40" height="40" />
          <span>${p.nome}</span>
          <button class="botao botao-texto" type="button" data-remover="${p.id}">Remover<span class="sr"> ${p.nome}</span></button>
        </li>`,
      )
      .join('');
    $('#colecao-vazia').hidden = usuario.favoritos.length > 0;
  }
  atualizarBotaoSalvar();
  atualizarBotoesSalvar();
}

/** Salva ou remove um planeta da coleção (exige estar conectado). */
function alternarFavorito(id) {
  const usuario = usuarioAtual();
  const p = planetaPorId(id);
  if (!usuario) {
    avisar('Para montar sua coleção, entre ou crie uma conta na seção "Conta".');
    return;
  }
  const usuarios = lerUsuarios();
  const favoritos = usuarios[usuario.email].favoritos;
  const indice = favoritos.indexOf(id);
  if (indice >= 0) favoritos.splice(indice, 1);
  else favoritos.push(id);
  gravarUsuarios(usuarios);
  atualizarConta();
  avisar(indice >= 0 ? `${p.nome} saiu da sua coleção.` : `${p.nome} foi salvo na sua coleção. ★`);
}

/** Atualiza o texto e o estado (aria-pressed) dos botões "Salvar". */
function estaNaColecao(id) {
  const usuario = usuarioAtual();
  return Boolean(usuario && usuario.favoritos.includes(id));
}
function atualizarBotaoSalvar() {
  const botao = $('#destaque-salvar');
  const salvo = estaNaColecao(planetaSelecionado);
  botao.setAttribute('aria-pressed', String(salvo));
  botao.querySelector('span').textContent = salvo ? 'Na sua coleção' : 'Salvar na coleção';
}
function atualizarBotoesSalvar() {
  document.querySelectorAll('#grade-cards [data-acao="salvar"]').forEach((b) => {
    const salvo = estaNaColecao(b.dataset.id);
    b.setAttribute('aria-pressed', String(salvo));
    b.querySelector('span').textContent = salvo ? 'Salvo' : 'Salvar';
  });
}

function iniciarConta() {
  configurarAbas($('#conta .abas'), (aba) => {
    const entrarAtivo = aba.id === 'aba-entrar';
    $('#painel-entrar').hidden = !entrarAtivo;
    $('#painel-cadastrar').hidden = entrarAtivo;
  });
  $('#painel-entrar').addEventListener('submit', entrar);
  $('#painel-cadastrar').addEventListener('submit', cadastrar);
  revalidarAoDigitar(regrasEntrar);
  revalidarAoDigitar(regrasCadastro);
  $('#botao-sair').addEventListener('click', () => {
    memoria.gravar('of-sessao', null);
    $('#aba-entrar').click(); // ao sair, a área volta para a aba "Entrar"
    atualizarConta();
    avisar('Você saiu da conta.');
  });
  $('#colecao').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-remover]');
    if (botao) alternarFavorito(botao.dataset.remover);
  });
  if (!window.crypto || !crypto.subtle) {
    $('#msg-entrar').textContent = 'Este navegador não oferece criptografia segura; a conta de demonstração está indisponível.';
  }
  atualizarConta();
}

/* ===================================================================== */
/* 9. CONTATO                                                            */
/* ===================================================================== */

const regrasContato = {
  'contato-nome': (c) => (c.value.trim().length < 2 ? 'Digite seu nome (pelo menos 2 letras).' : ''),
  'contato-email': (c) => (!c.value.trim() ? 'Digite seu e-mail para podermos responder.' : !REGEX_EMAIL.test(c.value.trim()) ? 'Digite um e-mail válido, como nome@exemplo.com.' : ''),
  'contato-mensagem': (c) =>
    c.value.trim().length < 10 ? 'Escreva uma mensagem com pelo menos 10 caracteres.' : c.value.length > 500 ? 'A mensagem passou de 500 caracteres.' : '',
};

function iniciarContato() {
  const form = $('#form-contato');
  const texto = $('#contato-mensagem');
  texto.addEventListener('input', () => {
    $('#contador').textContent = `${texto.value.length} / 500 caracteres`;
  });
  revalidarAoDigitar(regrasContato);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = $('#msg-contato');
    msg.className = 'mensagem-form';
    msg.textContent = '';
    if (!validar(regrasContato)) return;
    const nome = $('#contato-nome').value.trim().split(' ')[0];
    // Sem servidor, não há envio real — dizemos isso com honestidade.
    msg.textContent = `Obrigado, ${nome}! Sua mensagem passou na validação. (Projeto acadêmico sem servidor: nada foi enviado de fato.)`;
    msg.classList.add('sucesso');
    form.reset();
    $('#contador').textContent = '0 / 500 caracteres';
  });
}

/* ===================================================================== */
/* 10. INÍCIO — chama tudo na ordem certa                                */
/* ===================================================================== */

iniciarMenu();
iniciarDetalhes();
carrossel.montar();
iniciarPreferencias();
iniciarExplorador();
iniciarCards();
iniciarComparar();
iniciarConta();
iniciarContato();
