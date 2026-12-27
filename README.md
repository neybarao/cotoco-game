# Cotoco

Jogo de plataforma retrô para celular: Cotoco, um toco de lápis travesso, foge da prancheta do designer roubando as cores do mundo. Estética de desenho animado dos anos 1930, preto e branco, cor só no que importa.

Jogue em: https://www.neybarao.com/cotoco-game/

## Controles

| Ação | Celular | Teclado |
| --- | --- | --- |
| Andar | Setas | A / D ou setas |
| Pular (segure para ir mais alto) | PULA | Espaço, W ou seta para cima |
| Golpe de ponta (no ar; segure para quicar) | PULA de novo | Espaço de novo |
| Arremessar tinta | TINTA | J, X ou Enter |
| Pausa / som | Botões na tela | P / M |

## Instalar como app

No iPhone: Safari > Compartilhar > Adicionar à Tela de Início. No Android: menu do Chrome > Instalar app.

## Fases

Mundo 1 (amarelo): `1-1 A prancheta`, `1-2 Régua acima` e `1-3 Foge da borracha!`. Cada fase dá até 3 marcas: terminar, pegar 80% das gotas e achar os 3 tubos. O progresso fica salvo no aparelho.

## Estrutura

Canvas + JavaScript, sem build. Os arquivos em `js/` são carregados nesta ordem:

- `js/cotoco.js`: o Cotoco em vetor. As poses são calculadas a cada quadro, sem sprite sheet.
- `js/art.js`: inimigos, tinta, objetos e cenário, também em vetor.
- `js/audio.js`: música e efeitos sintetizados na hora, sem arquivos de som.
- `js/levels.js`: o mapa das fases, em dados.
- `js/game.js`: física, regras, câmera, telas e controles.
- `sprites/`: só o que continua em imagem (logo, botões, ícones, pote e fundo).
- `fonts/`: Titan One (licença OFL em `fonts/OFL.txt`).
- `sw.js`, `manifest.webmanifest`, `icons/`: PWA (offline, tela cheia, ícone).
- `tools/release.py`: carimba a versão antes de cada publicação.

## Publicar

```
python3 tools/release.py
git add -A && git commit -m "..." && git push
```
