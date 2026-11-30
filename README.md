# OrbitalFlux — versão simples

Explorador interativo do Sistema Solar: os oito planetas em 3D, cards com dados da NASA, busca e abas, galeria,
comparação, conta de demonstração com coleção de favoritos, contato e recursos de acessibilidade.

Projeto final de **Desenvolvimento de Interfaces — 2/2026** · Autoria: David Caldwell Bitu

## Como abrir

Dê **dois cliques no `index.html`**. Não precisa instalar nada nem rodar servidor.
O 3D baixa a biblioteca Three.js da internet; sem conexão, o site mostra imagens no lugar do 3D.

Para publicar (GitHub Pages ou Netlify), envie a pasta inteira: é um site estático.

## Tecnologias

- **HTML5** semântico, **CSS3** (variáveis, Grid, Flexbox, media queries) e **JavaScript** puro
- **Three.js 0.170** (via CDN) para o planeta em 3D
- Web Crypto (hash das senhas), localStorage (preferências, conta e coleção)

## Entenda o código

- Cada arquivo começa com um comentário que explica o que ele faz, e os blocos internos são numerados.
- O guia completo, com o mapa dos requisitos e as perguntas mais prováveis, está em
  **[COMO-FUNCIONA.md](COMO-FUNCIONA.md)**.
- Os prints da página estão em `capturas/`.

## Créditos

- Dados: NASA — Planetary Fact Sheet e NASA Science (acesso em 19/11/2026).
- Imagens: ilustrações procedurais geradas pelo próprio projeto (versão completa do OrbitalFlux), não são
  fotografias.
- Fontes: Cormorant Garamond e Space Grotesk (SIL Open Font License, em `fonts/`).
- 3D: Three.js (licença MIT).
