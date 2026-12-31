---
name: publicar-treino
description: Publicar, corrigir ou desfazer um treino na TV do Mansões a partir do texto do coach. Usar sempre que chegar um treino para um dia (CrossFit, Hybrid Run ou Hyrox).
---
# Publicar treino na TV

O coach manda o dia e o treino em texto. Você monta, mostra a prévia, espera o ok e publica. Ele não abre o editor.

1. **Dia.** Resolver "hoje", "amanhã", "quinta" no fuso America/Sao_Paulo. Sem dia na mensagem, perguntar só isso.
2. **Texto.** Salvar o texto como veio em um arquivo fora do repositório. Não corrigir, traduzir nem completar exercício, carga, tempo ou categoria. Só pode ajustar o que `tela/MODELO.md` pede para a leitura (nome de seção, linha em branco, quebra de linha), e avisar. Dúvida de conteúdo (carga estranha, categoria faltando): perguntar junto da prévia. O coach quer o WOD em uma tela e as adaptações em uma tela: se dividir, juntar carga ao movimento (`45-30-15 | 50/35 kg`, `75-50-25 | *24/20"*`) e tirar repetição antes de publicar. CrossFit e Hybrid Run na mesma mensagem são dois treinos.
3. **Prévia.** Não altera nada:
   `node scripts/publicar/treino.mjs previa --data=AAAA-MM-DD --arquivo=<treino.txt> --saida=<pasta>`
   A modalidade sai do começo do WOD (`HYBRID RUN` e `HYROX` são azul); para forçar, `--modalidade=hybrid`. Título: `--titulo="..."`.
   Olhar `previa.png` antes de enviar. `linhasLongas`: quebrar a linha e refazer. `palavrasForaDaTela`: conferir cada uma no texto e na tela. `semWOD`: falta a linha `WOD` antes do treino principal.
4. **Ok.** Enviar `previa.png` com dia, modalidade e título. Dizer se `substitui` um treino já publicado ou se `dataPassada`. Esperar o ok do coach. Se ele já pediu para publicar direto, publicar sem esperar, exceto quando substituir outro treino ou houver dúvida de conteúdo.
5. **Publicar** com o código da prévia aprovada e as mesmas opções:
   `node scripts/publicar/treino.mjs publicar --data=... --arquivo=... --codigo=<codigo>`
   Grava na hora, mas o GitHub leva até 5 minutos para entregar ao site. Avisar o coach desse prazo logo depois de publicar.
6. **Conferir:** `node scripts/publicar/treino.mjs conferir --data=... --modalidade=...` (rodar com limite de 7 minutos). Só dizer que está no ar com `confirmadoNoSite: true`. Na TV: voltar ao calendário ou apertar Atualizar.

**Corrigir:** repetir os passos com o texto novo. **Desfazer:** `node scripts/publicar/treino.mjs desfazer --data=... --modalidade=crossfit` volta ao que estava antes da última publicação; depois, conferir.

O comando grava só em `workout-content-production`; não usa token no navegador, não muda `main` e não faz deploy. `--ambiente=homolog` grava na homologação. Treino em imagem: ver `UPLOAD_TREINOS.md`.
