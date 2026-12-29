# Instruções permanentes para manutenção do Cross Mansões TV

Antes de criar ou alterar qualquer arte, layout, componente, tela ou JSON de treino:

1. Ler **`MANSOES_BRAND_STANDARD.md`** — fonte oficial de identidade visual, composição de pôsteres, paleta CrossFit/Hybrid Run, mascote, hierarquia e precisão dos treinos.
2. Ler **`QUALITY_GATE.md`** — testes exigidos antes de considerar qualquer alteração aprovada.
3. Preservar **exatamente** exercícios, cargas, tempos, scores, nomes das categorias, datas e todos os dados fornecidos.
4. Usar dados estruturados em JSON; renderizar textos em HTML/CSS, não dentro de ilustrações.
5. Priorizar leitura a distância, adequação à TV TCL e navegação por controle remoto.
6. Testar as interações principais e o encaixe de todos os textos, especialmente após alterações visuais.
7. Não declarar a versão publicada nem testada em produção sem verificar os resultados efetivos.

A identidade é **preto/vermelho/branco** para CrossFit e **preto/azul/branco** para Hybrid Run. Para dias com as duas modalidades, usar as duas cores de maneira disciplinada.

## Atualização do proprietário — TV como visualizador de artes
A orientação mais recente substitui a regra anterior de textos exclusivamente em HTML para as telas de treino: usar imagens horizontais completas, incluindo títulos, exercícios e números, como pôsteres. O HTML exibe a imagem inteira sem cortes e oferece navegação direta por setas e botões. Conferir cada texto da arte contra os dados JSON antes de publicar. Manter fallback HTML para treinos ainda sem arte.

## Cabeçalho e rodapé únicos
Todos os treinos, em imagem ou HTML, devem usar o mesmo cabeçalho e rodapé fixos e sempre visíveis. Apenas a área central muda; preservar relógio, data, logo, navegação e troca de modalidade.

## Treino em texto (padrão desde 29/12/2026)
O proprietário definiu como padrão as telas só com texto e marcações, sem personagem: vermelho para CrossFit, azul para Hybrid Run e Hyrox. O coach escreve o treino no editor (formato "Texto na tela") e a TV monta as telas com o código de `tela/`; regras em `tela/MODELO.md`. Imagens continuam disponíveis no editor ("Imagens prontas") para quando fizerem sentido, e os treinos já publicados em imagem não mudam. `/prototipo/` segue como página para testar formatos novos.

## Publicar treino pelo chat
Quando o coach mandar um treino para um dia, seguir `.claude/skills/publicar-treino/SKILL.md`: prévia, ok do coach e publicação com `scripts/publicar/treino.mjs`.
