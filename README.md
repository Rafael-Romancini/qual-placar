# ⚽ Qual Placar?

Jogo web em **HTML, CSS e JavaScript puro** para adivinhar o placar exato de partidas reais do futebol brasileiro e mundial, combinando **dicas progressivas**, **ranking de dificuldade** e feedback visual no estilo **Termo / Wordle**.

## Como jogar

- Você tem **5 tentativas** para cravar o placar exato da partida.
- A cada palpite, cada lado do placar recebe feedback:
  - 🟩 **Verde**: acertou exatamente os gols desse time.
  - 🟨 **Amarelo**: errou por apenas **1 gol** (`▲` indica que o placar real é maior; `▼` indica menor).
  - ⬛ **Cinza**: diferença de 2 ou mais gols (siga a seta `▲` ou `▼`).
  - **Resultado (✓ / ✗)**: indica se você acertou quem venceu ou se houve empate.
- A cada erro, uma **nova dica** é desbloqueada (estádio, panorama de gols, artilheiros e contexto do jogo).
- Cada partida recebe automaticamente um **nível de dificuldade e pontuação** (`🟢 Fácil`, `🟡 Médio`, `🟠 Difícil`, `🔴 Lendário`), com bônus por acertar em menos tentativas.

## Competições (via ESPN API)

1. **Brasileirão Série A** (`bra.1`)
2. **Copa do Brasil** (`bra.copa_do_brazil`)
3. **Copa Libertadores** (`conmebol.libertadores`)
4. **Champions League** (`uefa.champions`)
5. **Copa do Mundo** (`fifa.world`)

## Modos de Jogo

- **Desafio Diário**: uma partida por dia **idêntica para todos os jogadores** (sincronizada pelo horário de Brasília), com estatísticas salvas em `localStorage`, contador regressivo e compartilhamento com emojis + link do jogo.
- **Modo Livre**: jogue sem limites puxando partidas das 5 competições na API, com filtros por campeonato, dificuldade, pontuação (`⭐`) e sequência (`🔥`).

## Como hospedar grátis no GitHub Pages

1. Crie um repositório público no GitHub (ex.: `qual-placar`).
2. Na pasta do projeto (`c:\Workspace\qual-placar`), rode no terminal:
   ```bash
   git init
   git add .
   git commit -m "Versão inicial do Qual Placar"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/qual-placar.git
   git push -u origin main
   ```
3. No GitHub, abra o repositório e vá em **Settings → Pages**.
4. Em **Build and deployment → Source**, selecione **Deploy from a branch**.
5. Escolha a branch **`main`** e a pasta **`/ (root)`**, depois clique em **Save**.
6. Aguarde ~1 minuto e acesse o link gerado: `https://SEU-USUARIO.github.io/qual-placar/`.

## Estrutura do Projeto

- `index.html` — Interface principal, meta tags Open Graph e modais.
- `css/styles.css` — Visual responsivo de telão de estádio e animações.
- `js/api.js` — Integração com a API pública da ESPN (5 competições), Desafio Diário determinístico e cálculo de dificuldade.
- `js/matches.js` — Base local usada como *fallback* automático caso a API esteja indisponível.
- `js/storage.js` — Persistência de progresso, pontuação, streak e estatísticas em `localStorage`.
- `js/sound.js` — Efeitos sonoros sintetizados via Web Audio API.
- `js/game.js` — Lógica do jogo, dicas progressivas, compartilhamento e confete.
- `.nojekyll` — Garante que o GitHub Pages sirva os arquivos estáticos diretamente.
