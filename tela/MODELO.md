# Modelo de treino em texto

Padrão dos treinos em texto desde 29/12/2026. Usado pela TV, pelo editor e pela página de teste `/prototipo/`.

## Visual

- Só texto e marcações. Sem personagem, textura de fundo ou ícone.
- Fundo preto, texto branco. Vermelho no CrossFit e azul no Hybrid Run, só em etiquetas e quadros.
- Etiqueta colorida: repetições, distância, tempo, sequência (`21-15-9`) e categoria.
- Marca branca: carga, `Sync N` e trechos escritos `*entre asteriscos*`.
- Quadro com título: bloco com regra própria e cada movimento das adaptações.
- Títulos curtos em caixa alta; movimentos como foram escritos.
- Não cabe? Primeiro duas colunas, depois o segundo tamanho de letra, depois três colunas (bloco de um movimento só ocupa a linha toda embaixo), depois outra tela. Nunca menor que isso, fora as adaptações.
- Adaptações (CrossFit e Hyrox): todas em uma tela só, em fileiras de até três quadros, na ordem RX+, RX, INT, SC, INI. Têm um terceiro tamanho de letra, só delas. Se os quadros não cabem, viram tabela: movimentos nas linhas, categorias nas colunas, carga marcada embaixo. Dividir em duas telas é exceção, quando nem assim cabe.

## Como escrever

- Seções: `Aquecimento`, `Técnica`, `WOD`, `Regras`, `Adaptações`, `Optional Accessory`.
- `CROSSFIT`, `HYBRID RUN` ou `HYROX` no começo do WOD define a cor (os dois últimos em azul). Com nome: `HYBRID RUN | MOMO`. Depois de outra seção, essa linha já abre o WOD, mesmo sem `WOD` antes.
- Linha em branco separa blocos. Linha terminada em `:` ou `...` abre um bloco com título.
- `10 Air Squats (leve)`: quantidade, movimento e detalhe. Detalhe curto vira marca branca.
- `21-15-9` sozinho vale para os movimentos logo abaixo.
- `Time Cap:`, `Score:`, `Rest:` e `Descanso:` vão para o rodapé da tela.
- `BLOCO 1`, `BLOCO 2`…: cada bloco vira um quadro.
- Frase com ponto final é observação: antes dos movimentos fica no alto; depois deles, embaixo.
- Linha não reconhecida aparece como observação. Nada some e nada é inventado.

## Publicar um treino

No calendário, `+` no dia → modalidade → colar o texto → conferir a prévia → aprovar.

## Incluir um treino de teste

Salvar o texto em `prototipo/treinos/<nome>.txt` e pôr `["<nome>", "Título"]` no começo de `prototipo/treinos/index.json`. Os testes conferem todos os treinos da lista: palavras, cortes e tamanho da letra.
