# Game FNP · Cenário e corrida

- `scene/` contém quatro PNGs com transparência. Use as colinas ao fundo, a arquibancada à frente delas, as setas sobre as raias e a folhagem no primeiro plano.
- `chickens/<frango>/` contém cinco PNGs RGBA de 256 × 256 px. Reproduza em ordem de 01 a 05, 90 ms por quadro, e repita.
- `gif-preview/` contém um GIF de referência para cada frango.
- `headgear/` contém os cinco acessórios do pacote anterior. Desenhe o PNG do acessório sobre o quadro atual do frango e aplique o deslocamento do quadro indicado em `animation.json`. Os valores são pixels na tela de origem de 256 × 256. Escale o deslocamento junto com o sprite ao renderizar em outro tamanho.

No webapp, o loop anima a passada no lugar. O deslocamento ao longo da raia é controlado pela pontuação: mova o elemento que agrupa frango e acessório. Assim a velocidade do GIF de referência pode ser avaliada independentemente da velocidade com que a posição no ranking muda.
