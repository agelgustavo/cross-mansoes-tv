# Lógica de treinos — Mansões Crosstraining

Este documento reúne a lógica de programação usada para adaptar os treinos da Mayhem Affiliate. Ele complementa, e não substitui, as regras de marca e publicação:

- `AGENTS.md`: instruções permanentes do projeto.
- `MANSOES_BRAND_STANDARD.md`: identidade visual, composição de artes e padrão da TV.
- `QUALITY_GATE.md`: testes exigidos antes de publicar.
- `UPLOAD_TREINOS.md`: fluxo de envio e aprovação de artes.

**Regra máxima:** preservar exatamente os exercícios, cargas, tempos, scores, nomes de categorias e datas fornecidos. Nunca inventar dados ausentes; sinalizar a ausência.

---

## 1. Fluxo de trabalho

1. **Receber** o treino da Mayhem (PDF ou texto) com a data e a modalidade.
2. **Interpretar** a intenção: qual estímulo, qual sistema energético, qual padrão de movimento.
3. **Conferir** equipamentos, quantidade de atletas, tempo de aula e formato (For Time, AMRAP, EMOM, etc.).
4. **Converter** unidades (lb → kg) e cardio (cal → m, quando aplicável).
5. **Adaptar** para RX+, RX, INT, SC e INI (somente as categorias que a box usa).
6. **Calcular** Time Cap e Score.
7. **Entregar a visão do dia** ao proprietário para aprovação.
8. **Publicar** após aprovação, seguindo `UPLOAD_TREINOS.md` e o quality gate.

Cada dia é tratado separadamente. Um pedido por vez; a aprovação de um dia não aprova os demais.

---

## 2. Estímulo antes de tudo

Todo treino tem um estímulo principal. Identificá-lo define o que pode ser adaptado.

| Estímulo | Característica | O que preservar |
|---|---|---|
| Sprint curto / potência | Alta intensidade, pouco volume | Velocidade e potência, não o volume |
| Capacidade glicolítica | 1–5 min de esforço intenso | Intensidade e duração |
| Resistência aeróbica / endurance | Ritmo sustentado | Ritmo e distância/tempo total |
| Força máxima | Cargas altas, poucas reps | Carga relativa e descanso |
| Força resistente / RML | Cargas moderadas, muitas reps | Volume e tempo sob tensão |
| Volume ginástico | Muitas reps de movimentos complexos | Quantidade de reps e padrão |
| Técnica | Execução controlada | Padrão de movimento |

**Princípio fundamental:** categorias diferentes devem ter **estímulo fisiológico equivalente**, mesmo com exercícios, cargas ou distâncias diferentes. Não basta reduzir tudo: a melhor adaptação é a que aproxima o atleta do estímulo pretendido.

---

## 3. Categorias

### CrossFit

| Categoria | Perfil | Princípio de adaptação |
|---|---|---|
| RX+ | Avançado / competitivo | Movimento mais difícil; não significa mais volume |
| RX | Experiente | Movimento e volume próximos ao original |
| INT | Intermediário | Ajuste de volume, carga ou complexidade |
| SC | Experiência limitada | Movimento simplificado, cargas menores |
| INI | Iniciante | Movimento básico, baixa complexidade |

### Hybrid Run / HYROX

Usar **RX, INT e SC** por padrão. Outras categorias só se solicitadas.

**Ordem de exibição sempre:** RX+ → RX → INT → SC → INI. Preservar os nomes de categoria enviados; não criar categorias ausentes.

---

## 4. Cargas de referência

Referências iniciais, não valores absolutos. Sempre considerar modalidade, movimento, duração e número de reps.

**Formato:** masculino/feminino, nessa ordem, em kg.

**Dumbbell (M/F)**

| Cat. | Carga |
|---|---|
| RX+ | 24/18 kg |
| RX | 22,5/15 kg |
| INT | 20/12,5 kg |
| SC | 15/10 kg |
| INI | 10/7,5 kg |

**Kettlebell (M/F)**

| Cat. | Carga |
|---|---|
| RX+ | 32/24 kg |
| RX | 24/16 kg |
| INT | 20/12 kg |
| SC | 16/12 kg |
| INI | 12/8 kg |

Kettlebell Swing pode ter prescrição própria, acima da tabela.

**Wall Ball (M/F)**

| Cat. | Carga |
|---|---|
| RX+ | 30 lb |
| RX | 20/14 lb |
| INT | 20/14 lb |
| SC | 14/10 lb |
| INI | leve, com movimento adaptado |

**Barra (referência genérica, M/F em kg)**

| Cat. | M | F |
|---|---:|---:|
| RX+ | 70 | 49 |
| RX | 60 | 42 |
| INT | 50 | 35 |
| SC | 40 | 28 |
| INI | 30 | 20 |

A barra **não** se aplica automaticamente a todos os movimentos. Deadlift, Snatch, Thruster, Front Squat e Shoulder to Overhead exigem carga própria. Precedentes de Deadlift (RX+ 142,5/92,5; RX 125/85; INT 102,5/70) são referências de contexto, não padrões.

### Regras de carga

1. Feminino: arredondar para cima quando não comprometer segurança ou estímulo (42,5 → 43 kg).
2. Masculino: não arredondar quando o padrão permitir frações.
3. Feminino sem prescrição específica: aproximadamente 70% do masculino.
4. Manter a proporção entre categorias, ajustando à capacidade real.
5. Dois movimentos com a mesma barra: uma carga única, se coerente com o objetivo.
6. Cargas em lb da Mayhem: converter para kg e apresentar a carga utilizável na box.
7. Carga já definida não muda sem justificativa.

---

## 5. Equipamentos (inventário de referência)

- 4 Assault Bikes
- 2 RowErgs
- Sled
- Kettlebells até 32/24 kg
- Dumbbells até 24/18 kg
- Caixas 24/20" e 30/24"
- Barras, anilhas e racks
- Estruturas para pull-ups e ginástica
- Wall Balls
- Cordas e materiais funcionais

**Não presumir disponibilidade ilimitada.** Se o treino usar mais ergômetros ou bikes do que a box tem ao mesmo tempo, prever rodízio, equipes ou substituição. Equipamento fora do inventário: sinalizar para confirmação.

### Substituições de cardio

**Row por Run:** manter a mesma distância numérica em metros, para ambos os sexos. É convenção da box, não equivalência fisiológica exata.

**Row em calorias:** não há conversão universal para corrida. Propor distância compatível com o tempo esperado ou confirmar com o proprietário.

**Referências Bike / Row / Shuttle por categoria** (cal M/F, shuttle em reps):

| Cat. | Bike M/F | Row M/F | Shuttle |
|---|---|---|---|
| RX+ | 25/20 | 33/26 | 16 |
| RX | 20/16 | 28/22 | 14 |
| INT | 16/12 | 21/17 | 12 |
| SC | 12/10 | 16/13 | 8 |
| INI | 10/8 | 11/8 | 6 |

Para volumes diferentes, ajustar proporcionalmente e checar se o tempo e a intensidade continuam equivalentes. Sempre explicitar a distância de cada Shuttle Run.

---

## 6. Adaptações de movimentos

Organizar **por movimento**, em lista, na ordem RX+ → INI. Exemplo de referência:

**Pull-Ups**
- RX+: 10 Chest-to-Bar Pull-Ups
- RX: 10 Pull-Ups
- INT: 8 Pull-Ups ou Jumping Pull-Ups
- SC: 10 Jumping Pull-Ups
- INI: 10 Ring Rows

**Handstand Walk**
- RX+: 15 m Handstand Walk com 1 pirouette
- RX: 15 m Handstand Walk
- INT: 10 m Handstand Walk ou 3 Wall Walks
- SC: 2 Wall Walks
- INI: 3 Inchworms

**Toes-to-Bar**
- RX+/RX: movimento completo
- INT: volume reduzido
- SC: Hanging Knee Raises
- INI: Knee Raises ou core básico

**Bar Muscle-Ups**
- RX+: Bar Muscle-Ups
- RX: Bar Muscle-Ups quando exigido
- INT: Chest-to-Bar Pull-Ups
- SC: Jumping Pull-Ups
- INI: Ring Rows

**Rope Climb** (precedente; não aplicar automaticamente a outro volume)
- RX+ M: 4 Legless Rope Climbs
- RX+ F: 2 Legless Rope Climbs, ou 4 subidas (metade legless, metade convencional)
- RX: 4 Rope Climbs
- INT: 3 Rope Climbs ou 16 Strict Pull-Ups
- SC: 4 Zombie Rope Climbs ou 20 Jumping Pull-Ups
- INI: 20 Ring Rows

**Box Jump**
- RX+: Box Jump ou Burpee Box Jump, conforme estímulo
- RX: Box Jump
- INT: menor volume ou altura ajustada
- SC: Box Step-Up
- INI: Step-Up em caixa baixa

**Push-Ups**
- SC: com joelhos apoiados
- INI: inclinados ou de menor dificuldade

### Observações de execução

- **Dumbbell Snatch:** EVA obrigatório quando aplicável; nunca soltar o dumbbell no chão.
- **Step-Up com Wall Ball:** quando prescrito, o atleta segura a bola durante o Step-Up.

---

## 7. Equipes

**Teams of 2**
- **I GO, YOU GO:** um trabalha enquanto o outro descansa, conforme o bloco.
- **1:1:** um conclui uma rodada, o outro a seguinte.
- **Divisão livre:** os atletas dividem o volume como quiserem, respeitando as regras.

**Teams of 3 e 4**
- Revezamento, estações simultâneas, movimentos sincronizados, corrida alternada, AMRAP enquanto outro corre, divisão de carga e volume.

**Sincronismo**
- **SYNC 1:** apenas um atleta executa por vez.
- **SYNC 2:** dois atletas executam juntos (ex.: corrida em dupla).
- **SYNC 3:** três atletas juntos.
- **PING-PONG:** alternância de reps ou pequenos blocos.

Convenções de referência: corrida em dupla = SYNC 2; movimentos divididos = SYNC 1. Ajustar quando o WOD pedir.

**Equipes mistas por categoria** (ex.: um RX, um INT, um SC, um INI): respeitar a composição quando solicitada.

**Uma barra por equipe** (formato específico): carga masculina fixa de 45 kg, feminina ~70%, sem mudar por categoria, divisão de reps livre. Regra só desse tipo de treino.

Em qualquer treino em equipe, definir claramente o revezamento e quem executa cada bloco.

---

## 8. Hybrid Run

- Combinar corrida e trabalho funcional de forma coerente.
- Movimentos comuns: Run, Assault Bike, RowErg, Sled Push, Farmer Carry, Front Rack Carry, Suitcase Carry, Wall Ball, Burpee Broad Jump, Walking Lunge, Air Squat, Push-Up, Sit-Up, KB Russian Swing, Double Under.
- Em treinos de endurance: priorizar ritmo sustentado e controle de pacing.
- Considerar o tempo real de carries, sled e trabalhos longos.
- Avaliar o volume total de corrida e o trabalho acumulado entre os segmentos.
- Usar PSE quando apropriado: PSE 7–8 é alto mas sustentável; PSE 9–10 é próximo do máximo.
- Max Reps ou Max Distance: definir quando começa o trabalho máximo, se as tarefas anteriores são obrigatórias e qual é o Score.

---

## 9. Time Cap

Estimativa realista, não número arbitrário. Para cada movimento:

1. Estimar a velocidade para RX.
2. Ajustar para cada categoria (RX+, RX, INT, SC, INI).
3. Calcular o tempo para o volume.
4. Somar transições entre estações.
5. Considerar descansos e perda de ritmo.
6. Avaliar gargalos de equipamento e filas.
7. Em equipes, aplicar o sincronismo e a divisão corretamente.

**Regras de decisão**
- Movimentos técnicos (Double Unders, Toes-to-Bar, Box Jumps) geram queda de ritmo; considerar fadiga e séries quebradas.
- O cap deve ser desafiador, mas permitir que uma proporção razoável da turma conclua, salvo treino deliberadamente limitado pelo tempo.
- Em treinos com descanso programado (ex.: "5 SETS | EVERY 3:30"), calcular o tempo do relógio separadamente do tempo efetivo de trabalho.

Se o usuário pedir só o treino final, entregar o Time Cap sem expor os cálculos.

---

## 10. Score

Todo treino precisa de um Score claro e sem ambiguidade.

| Formato | Score |
|---|---|
| For Time | Tempo total |
| AMRAP | Rounds + reps |
| EMOM / Every | Séries concluídas ou trabalho acumulado |
| Max Reps | Total de reps válidas |
| Max Load | Maior carga válida |
| Tonnage | Soma das cargas movimentadas |
| Hybrid Run | Distância, trabalho total, reps ou tempo, conforme o formato |

Se houver mais de um indicador, definir critério de classificação e desempate.

---

## 11. Formato de entrega

**Visão do dia (para aprovação):**
1. Modalidade e formato em destaque (ex.: TEAMS OF 2 | AMRAP 24').
2. Movimentos em lista, com estrutura de equipe quando houver.
3. Time Cap e Score.
4. Adaptações por movimento, em lista.
5. Regras de segurança, se houver.
6. Aquecimento, Skill e Accessory, quando solicitados.

**Regras:**
- Sem tabelas nas adaptações, salvo pedido explícito.
- Sem explicações longas na versão final.
- Não repetir informações.
- "Somente WOD e adaptações": não enviar aquecimento nem comentários.
- "Versão final": texto consolidado, sem histórico de revisões.
- Alterações pedidas mantêm todas as decisões anteriores não modificadas.

---

## 12. Aquecimento, skill e accessory

- **Aquecimento:** simples, relacionado ao WOD, fácil de conduzir em turma, poucos equipamentos, duração definida. Se o pedido for "6 minutos em bloco único", entregar exatamente isso.
- **Skill:** desenvolver os movimentos que o WOD exige (complexos olímpicos, progressões ginásticas, controle de amplitude, eficiência).
- **Strength:** percentuais de 1RM ou RPE, séries de aproximação, séries principais, progressão semanal. Explicar a lógica de intensidade quando relevante.
- **Accessory / Pump:** hipertrofia, unilateral, core, estabilidade de ombro, cadeia posterior, mobilidade ativa. Evitar acessórios que comprometam a recuperação de um treino já exigente.

---

## 13. Prioridades ao decidir

1. **Intenção do treino** — qual estímulo o treinador quer.
2. **Segurança e execução** — os movimentos e cargas fazem sentido para o nível.
3. **Aplicabilidade na box** — equipamentos, turmas e logística.
4. **Equivalência entre categorias** — esforço e duração parecidos.
5. **Clareza** — conteúdo utilizável, sem excesso.
6. **Evolução** — pensar na progressão ao longo de semanas e meses.

**Regras de decisão**
- Instrução explícita do proprietário prevalece sobre padrões gerais, exceto quando há risco relevante de segurança.
- Regra de um WOD específico não vira regra universal.
- Dados históricos servem de referência, com contexto.
- Inconsistência importante deve ser sinalizada.
- Dados não essenciais ausentes: assumir premissa razoável e deixá-la explícita.
- Não inventar capacidades, equipamentos ou limitações.
- Não tratar estimativas de desempenho como dados medidos.
- Dor, lesão ou limitação: ajustar o movimento e, se necessário, recomendar avaliação profissional.

---

## 14. Verificação antes de publicar

Padrão adotado em todo treino (vale para arte, HTML e JSON):

1. Cada texto da arte ou da tela é conferido contra o JSON: movimentos, reps, cargas, distâncias, Time Cap, Score, adaptações e nomes de categoria.
2. Datas e modalidades batem com `data/index.json`.
3. O proprietário aprova a visão do dia antes da publicação.
4. A publicação segue `UPLOAD_TREINOS.md` e o `QUALITY_GATE.md`.
5. Nunca afirmar que um treino foi publicado sem confirmar que a operação foi executada com sucesso.
