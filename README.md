# Cotoco

Jogo de plataforma retrô para celular: Cotoco, um toco de lápis travesso, foge da prancheta do designer roubando as cores do mundo. Estética de desenho animado dos anos 1930, preto e branco, cor só no que importa.

Jogue em: https://neybarao.github.io/cotoco-game/

## Controles

| Ação | Celular | Teclado |
| --- | --- | --- |
| Andar | Setas | A / D ou setas |
| Pular (segure para ir mais alto) | PULA | Espaço, W ou seta para cima |
| Arremessar tinta | TINTA | J, X ou Enter |

## Instalar como app

No iPhone: Safari > Compartilhar > Adicionar à Tela de Início. No Android: menu do Chrome > Instalar app.

## Estrutura

- `index.html`: o jogo inteiro (canvas + JavaScript, sem build).
- `sprites/`: sprite sheets alinhados pelos pés; `sprites.json` diz quadros, tamanho e ponto de apoio.
- `sw.js`, `manifest.webmanifest`, `icons/`: PWA (offline, tela cheia, ícone).
- `tools/release.py`: carimba a versão antes de cada publicação.

## Publicar

```
python3 tools/release.py
git add -A && git commit -m "..." && git push
```
