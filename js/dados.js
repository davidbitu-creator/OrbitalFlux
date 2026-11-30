/*
 * ============================================================================
 *  dados.js — A "BASE DE DADOS" DO SITE
 * ============================================================================
 *
 *  Aqui ficam TODAS as informações dos planetas. As outras
 *  partes do site (cards, comparação, explorador 3D...) apenas LEEM esta lista.
 *  Assim, para corrigir um número, basta mudá-lo aqui.
 *
 *  Fonte dos números: NASA — Planetary Fact Sheet (versão métrica) e
 *  NASA Science — Solar System Exploration (acesso em 19/11/2026).
 *
 *  Unidades usadas (sempre as mesmas, para a comparação fazer sentido):
 *    diâmetro .............. quilômetros (km)
 *    distância do Sol ...... milhões de km (média)
 *    ano ................... dias terrestres (uma volta ao redor do Sol)
 *    dia ................... horas (do nascer ao nascer do Sol)
 *    temperatura ........... graus Celsius (média)
 *    gravidade ............. m/s² (na Terra, 9,8)
 *
 *  Este arquivo é um <script> comum: ele cria variáveis globais (TIPOS e
 *  PLANETAS) que ficam disponíveis para app.js e cena3d.js.
 */

/** Os três tipos de planeta, usados nas abas de filtro e nas etiquetas dos cards. */
const TIPOS = {
  rochoso: 'Rochoso',
  gasoso: 'Gigante gasoso',
  gelo: 'Gigante de gelo',
};

/** Os oito planetas, em ordem de distância do Sol. */
const PLANETAS = [
  {
    id: 'mercurio',
    nome: 'Mercúrio',
    nomeIngles: 'Mercury',
    tipo: 'rochoso',
    cor: '#C9BFA9',
    resumo: 'O menor planeta e o mais próximo do Sol. Sua superfície cheia de crateras lembra a da Lua.',
    diametroKm: 4879,
    distanciaSol: 57.9,
    anoDias: 88,
    diaHoras: 4222.6,
    temperaturaC: 167,
    notaTemperatura: 'Média de 167 °C, mas a superfície varia de cerca de 430 °C de dia a −180 °C à noite.',
    gravidade: 3.7,
    luas: 0,
    atmosfera: 'Praticamente nenhuma: apenas uma exosfera finíssima de oxigênio, sódio, hidrogênio, hélio e potássio.',
    curiosidades: [
      'Um dia solar em Mercúrio dura cerca de 176 dias terrestres — mais que o seu ano de 88 dias.',
      'Apesar de ser o mais próximo do Sol, Mercúrio não é o planeta mais quente: Vênus é, por causa do efeito estufa.',
      'Mercúrio tem um núcleo metálico enorme, que ocupa grande parte do seu volume.',
    ],
    inclinacaoEixo: 0.03,
  },
  {
    id: 'venus',
    nome: 'Vênus',
    nomeIngles: 'Venus',
    tipo: 'rochoso',
    cor: '#E7C48E',
    resumo: 'O planeta mais quente do Sistema Solar, envolto em nuvens espessas que aprisionam o calor.',
    diametroKm: 12104,
    distanciaSol: 108.2,
    anoDias: 224.7,
    diaHoras: 2802,
    temperaturaC: 464,
    notaTemperatura: 'Temperatura média de superfície; quente o suficiente para derreter chumbo.',
    gravidade: 8.9,
    luas: 0,
    atmosfera: 'Muito densa, de dióxido de carbono, com nuvens de ácido sulfúrico. A pressão na superfície é cerca de 92 vezes a da Terra.',
    curiosidades: [
      'Vênus gira "ao contrário" (rotação retrógrada): lá, o Sol nasce no oeste.',
      'Uma rotação completa de Vênus leva cerca de 243 dias terrestres, mais do que o seu ano.',
      'É o objeto natural mais brilhante do céu noturno depois da Lua.',
    ],
    inclinacaoEixo: 177.4,
  },
  {
    id: 'terra',
    nome: 'Terra',
    nomeIngles: 'Earth',
    tipo: 'rochoso',
    cor: '#7FB8D8',
    resumo: 'Nosso planeta: o único conhecido com água líquida estável na superfície e com vida.',
    diametroKm: 12756,
    distanciaSol: 149.6,
    anoDias: 365.2,
    diaHoras: 24,
    temperaturaC: 15,
    notaTemperatura: 'Temperatura média global da superfície.',
    gravidade: 9.8,
    luas: 1,
    atmosfera: 'Cerca de 78% nitrogênio e 21% oxigênio, com argônio, dióxido de carbono e vapor de água.',
    curiosidades: [
      'Cerca de 71% da superfície da Terra é coberta por água.',
      'A Terra é o planeta mais denso do Sistema Solar.',
      'A inclinação de 23,4° do eixo terrestre é o que causa as estações do ano.',
    ],
    inclinacaoEixo: 23.4,
  },
  {
    id: 'marte',
    nome: 'Marte',
    nomeIngles: 'Mars',
    tipo: 'rochoso',
    cor: '#D9714E',
    resumo: 'O planeta vermelho: frio, desértico e marcado por vulcões e cânions gigantes.',
    diametroKm: 6792,
    distanciaSol: 228,
    anoDias: 687,
    diaHoras: 24.7,
    temperaturaC: -65,
    notaTemperatura: 'Temperatura média; varia bastante entre dia, noite e estações.',
    gravidade: 3.7,
    luas: 2,
    atmosfera: 'Fina, principalmente de dióxido de carbono, com nitrogênio e argônio. A pressão é cerca de 1% da terrestre.',
    curiosidades: [
      'A cor avermelhada vem de minerais de ferro oxidado (ferrugem) na poeira e nas rochas.',
      'O Monte Olimpo, em Marte, é o maior vulcão conhecido do Sistema Solar.',
      'Marte tem duas pequenas luas: Fobos e Deimos.',
    ],
    inclinacaoEixo: 25.2,
  },
  {
    id: 'jupiter',
    nome: 'Júpiter',
    nomeIngles: 'Jupiter',
    tipo: 'gasoso',
    cor: '#D9A06B',
    resumo: 'O maior planeta do Sistema Solar: mais de duas vezes a massa de todos os outros planetas somados.',
    diametroKm: 142984,
    distanciaSol: 778.5,
    anoDias: 4331,
    diaHoras: 9.9,
    temperaturaC: -110,
    notaTemperatura: 'Medida no nível de pressão de 1 bar (não existe superfície sólida).',
    gravidade: 23.1,
    luas: 95,
    atmosfera: 'Principalmente hidrogênio e hélio, com faixas de nuvens de amônia e tempestades gigantes.',
    curiosidades: [
      'A Grande Mancha Vermelha é uma tempestade maior que a Terra, observada há séculos.',
      'Júpiter tem o dia mais curto do Sistema Solar: cerca de 10 horas.',
      'Sua lua Ganimedes é a maior lua do Sistema Solar — maior até que Mercúrio.',
    ],
    inclinacaoEixo: 3.1,
  },
  {
    id: 'saturno',
    nome: 'Saturno',
    nomeIngles: 'Saturn',
    tipo: 'gasoso',
    cor: '#D9B878',
    resumo: 'Famoso pelos anéis mais espetaculares do Sistema Solar.',
    diametroKm: 120536,
    distanciaSol: 1432,
    anoDias: 10747,
    diaHoras: 10.7,
    temperaturaC: -140,
    notaTemperatura: 'Medida no nível de pressão de 1 bar (não existe superfície sólida).',
    gravidade: 9.0,
    luas: 274,
    atmosfera: 'Principalmente hidrogênio e hélio. Os anéis são bilhões de fragmentos de gelo e rocha.',
    curiosidades: [
      'Saturno é o planeta menos denso: sua densidade média (687 kg/m³) é menor que a da água.',
      'Os anéis se estendem por centenas de milhares de quilômetros, mas têm em geral poucas dezenas de metros de espessura.',
      'É o planeta com mais luas conhecidas; a contagem muda conforme novas descobertas são confirmadas.',
    ],
    inclinacaoEixo: 26.7,
    aneis: true,
  },
  {
    id: 'urano',
    nome: 'Urano',
    nomeIngles: 'Uranus',
    tipo: 'gelo',
    cor: '#8FD6D9',
    resumo: 'Um gigante de gelo que gira praticamente deitado, com o eixo inclinado em quase 98°.',
    diametroKm: 51118,
    distanciaSol: 2867,
    anoDias: 30589,
    diaHoras: 17.2,
    temperaturaC: -195,
    notaTemperatura: 'Medida no nível de pressão de 1 bar. É a atmosfera mais fria registrada entre os planetas.',
    gravidade: 8.7,
    luas: 28,
    atmosfera: 'Hidrogênio e hélio, com metano — que absorve a luz vermelha e dá ao planeta sua cor azul-esverdeada.',
    curiosidades: [
      'Por causa da inclinação extrema, cada polo passa cerca de 42 anos sob luz contínua e 42 anos no escuro.',
      'Urano foi o primeiro planeta descoberto com um telescópio, por William Herschel, em 1781.',
      'Urano também tem anéis, mais escuros e finos que os de Saturno.',
    ],
    inclinacaoEixo: 97.8,
  },
  {
    id: 'netuno',
    nome: 'Netuno',
    nomeIngles: 'Neptune',
    tipo: 'gelo',
    cor: '#5D8BF0',
    resumo: 'O planeta mais distante do Sol: escuro, frio e varrido por ventos supersônicos.',
    diametroKm: 49528,
    distanciaSol: 4515,
    anoDias: 59800,
    diaHoras: 16.1,
    temperaturaC: -200,
    notaTemperatura: 'Medida no nível de pressão de 1 bar (não existe superfície sólida).',
    gravidade: 11.0,
    luas: 16,
    atmosfera: 'Hidrogênio, hélio e metano. Tem os ventos mais rápidos já medidos no Sistema Solar.',
    curiosidades: [
      'Netuno foi o primeiro planeta encontrado por cálculo matemático, antes de ser observado, em 1846.',
      'Um ano em Netuno dura cerca de 165 anos terrestres.',
      'Sua maior lua, Tritão, orbita no sentido contrário ao da rotação do planeta.',
    ],
    inclinacaoEixo: 28.3,
  },
];

/**
 * Slides do carrossel (seção "Galeria"). As imagens são ilustrações geradas
 * pelo motor 3D da versão completa do OrbitalFlux — não são fotografias.
 */
const SLIDES = [
  {
    imagem: 'img/galeria/sistema-solar.webp',
    titulo: 'O Sistema Solar',
    texto: 'Oito planetas orbitam o Sol. Nesta ilustração as distâncias foram muito encurtadas: em escala real, os planetas seriam pontos invisíveis.',
    alt: 'Ilustração do Sistema Solar visto de cima, com o Sol no centro e as órbitas dos oito planetas.',
  },
  {
    imagem: 'img/galeria/sol.webp',
    titulo: 'O Sol',
    texto: 'A estrela concentra cerca de 99,8% da massa do Sistema Solar. Sua luz leva pouco mais de 8 minutos para chegar à Terra.',
    alt: 'Ilustração do Sol com manchas solares e a coroa luminosa ao redor; ao fundo, a Terra e Vênus.',
  },
  {
    imagem: 'img/galeria/terra.webp',
    titulo: 'Terra',
    texto: 'Cerca de 71% da superfície é coberta por água. A atmosfera aparece como uma fina linha azul na borda.',
    alt: 'Ilustração da Terra com oceanos, continentes, nuvens em redemoinho e a Lua ao lado.',
  },
  {
    imagem: 'img/galeria/marte.webp',
    titulo: 'Marte',
    texto: 'A poeira rica em óxido de ferro deixa o planeta avermelhado. No polo, uma calota de gelo.',
    alt: 'Ilustração de Marte, avermelhado, com crateras e calota polar branca.',
  },
  {
    imagem: 'img/galeria/jupiter.webp',
    titulo: 'Júpiter',
    texto: 'Faixas de nuvens que circulam em sentidos opostos criam redemoinhos e tempestades gigantes.',
    alt: 'Ilustração de Júpiter com faixas claras e alaranjadas cheias de redemoinhos.',
  },
  {
    imagem: 'img/galeria/saturno.webp',
    titulo: 'Saturno',
    texto: 'Os anéis são feitos de gelo e rocha. Repare na sombra que o planeta projeta sobre eles.',
    alt: 'Ilustração de Saturno inclinado, com os anéis e suas divisões, e a sombra do planeta sobre os anéis.',
  },
  {
    imagem: 'img/galeria/urano.webp',
    titulo: 'Urano',
    texto: 'O eixo inclinado em quase 98° faz Urano "rolar" em sua órbita. Seus anéis são finos e escuros.',
    alt: 'Ilustração de Urano azul-esverdeado visto pelo polo, cercado por anéis finos e duas luas.',
  },
  {
    imagem: 'img/galeria/netuno.webp',
    titulo: 'Netuno',
    texto: 'Ventos de mais de 2.000 km/h sopram nuvens brancas de metano sobre o azul profundo.',
    alt: 'Ilustração de Netuno azul-escuro com nuvens brancas alongadas e uma mancha escura.',
  },
];
