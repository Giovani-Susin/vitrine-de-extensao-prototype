# 9. Experiência com GenAI — crítica e complemento dos artefatos

O enunciado pede **pelo menos duas ferramentas** de GenAI, usadas **depois** de o grupo ter a sua própria versão do artefato. A versão própria é o documento da etapa 1. Este arquivo registra:

- **E1 e E2** — experimentos já feitos com **Claude** (Anthropic): crítica da etapa 1 e geração de arquitetura/protótipo a partir da spec.
- **E3** — roteiro pronto para o grupo repetir a crítica com uma **segunda ferramenta** (ChatGPT, Gemini ou Copilot) e comparar.
- **9.5 e 9.6** — tabela de comparação e os complementos propostos para os artefatos.

> **Importante:** a coluna "Decisão" de cada achado é uma **sugestão**. O enunciado avalia as decisões humanas, então o grupo precisa revisar e confirmar (ou mudar) cada uma. Não inventem resultados da segunda ferramenta: rodem o E3 e colem as respostas reais.

---

## 9.1 Ficha dos experimentos

| Campo | E1 — Crítica da etapa 1 | E2 — Arquitetura e protótipo via SDD |
| --- | --- | --- |
| Ferramenta/modelo | Claude (Anthropic), via Claude Code | Claude (Anthropic), via Claude Code |
| Data | 10/11/2026 | 10/11/2026 |
| Estratégia | Revisor crítico: comparar artefatos entre si, procurar contradições, omissões e problemas de modelagem | Spec-Driven: constituição → spec → clarify → plano → tarefas → implementação → análise (item 10) |
| Contexto fornecido | PDF da etapa 1 (texto + 7 diagramas UML) e enunciado do trabalho | O mesmo, mais as regras de código do grupo (uma página por HTML, sem CSS/JS inline, um CSS e um JS por página, CSS global, JS compartilhado) |
| Resultado | 17 achados (9.2) | Itens 7 e 10, protótipo na raiz do repositório |

### Prompt do E1 (reutilizar no E3)

```text
Você é um revisor de Engenharia de Software. Anexei o documento da etapa 1 do nosso
trabalho (escopo: extensão universitária; funcionalidades: publicar oportunidade e
buscar/filtrar oportunidades) e o enunciado.

1. Compare User Stories, critérios de aceitação, requisitos, casos de uso, diagramas
   UML e casos de teste ENTRE SI. Liste contradições, omissões e termos ambíguos.
2. Avalie se os diagramas UML estão corretos e no nível certo de detalhe.
3. Verifique se cada caso de teste deriva de um requisito ou critério existente.
4. Aponte o que está bom e deve ser mantido.

Para cada achado informe: artefato, trecho, tipo (contradição / omissão /
ambiguidade / erro de modelagem / boa prática), gravidade (alta/média/baixa)
e uma sugestão concreta de correção. Não invente requisitos que não estejam no texto.
```

---

## 9.2 Resultados do E1 — crítica da etapa 1 (Claude)

| # | Artefato | Achado | Tipo | Grav. | Sugestão da IA | Decisão sugerida |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | US1 × RF-B1 | CA da US1 diz que a oportunidade é divulgada "para todos os usuários **cadastrados**", mas RF-B1 diz que a busca **não exige autenticação**. | Contradição | Alta | Trocar por "fica visível na busca para qualquer visitante". | **Aceitar** |
| 2 | Teste-limite F2 × UC F2 | Teste diz que, vencido o prazo, "não deve mais ser permitido **visualizar** a bolsa"; o fluxo alternativo do UC diz que encerradas são **exibidas** com o prazo identificado. | Contradição | Alta | Manter visível como "Encerrada" e recusar a candidatura no envio. | **Aceitar** |
| 3 | Classe `Oportunidade` × RF-P1 | RF-P1 pede modalidade e carga horária; a classe não tem. Também faltam vagas. | Omissão | Média | Adicionar `modalidade`, `cargaHoraria`, `vagas`. | **Aceitar** |
| 4 | Classe `Oportunidade` × RF-P3/RF-P4 | `publicada: boolean` não representa "encerrada antecipadamente" nem "reativada". | Erro de modelagem | Alta | Situação calculada por datas + `encerradaManualmente` e `dataEncerramento`; diagrama de estados. | **Aceitar** (ver item 7.4) |
| 5 | Classe `FiltroOportunidade` × RF-B2 | Filtro não tem situação (aberto/encerrado), nem ordenação, embora RF-B2 e o RNF de usabilidade falem disso. | Omissão | Média | Adicionar `situacao`, `ordem`, listas para múltipla seleção. | **Aceitar** |
| 6 | RF-P3 | Editar, encerrar e reativar não têm User Story, caso de uso nem teste. | Omissão | Média | Criar HU-2/HU-3 e cenários (feito no item 10). | **Aceitar** |
| 7 | Teste de sucesso F2 | Usa "filtro para apenas bolsas **PRAE**", mas não existe filtro por programa/pró-reitoria nos requisitos. | Teste não rastreável | Média | Trocar por um filtro especificado, ex.: "área Educação". | **Aceitar** |
| 8 | Testes F1 | Não há teste para campo obrigatório vazio (segundo CA da US1). | Omissão | Média | Novo caso de teste (9.6). | **Aceitar** |
| 9 | US2 CA3 × RF-B3 | US2 diz que o filtro é aplicado "ao clicar em buscar"; RF-B3 fala em retorno "imediato" ao limpar. Não está claro se filtros aplicam na hora. | Ambiguidade | Baixa | Texto aplica ao enviar; filtros aplicam ao marcar. | **Alterar**: o grupo deve escolher e reescrever o CA |
| 10 | RF-B2 | "Filtro de remuneração" sem definição (faixa de valor? sim/não?). | Ambiguidade | Baixa | Opções "Qualquer / Com bolsa / Voluntária". | **Aceitar**, com valor mínimo da bolsa acrescentado pelo grupo |
| 11 | RNF desempenho | "< 2 s" sem condição: quantos registros? qual conexão? | Ambiguidade | Baixa | "p95 < 2 s com 5.000 oportunidades em conexão 4G". | Investigar (número é hipótese) |
| 12 | RNF usabilidade | Frase com erro de redação ("devem ser diferentes visualmente separados"). | Redação | Baixa | "Filtros de situação devem ficar visualmente separados da ordenação." | **Aceitar** |
| 13 | Diagrama de casos de uso F1 | "Informar dados" e "Corrigir dados" como casos de uso com «include»/«extend» são decomposição funcional; "Corrigir dados" é fluxo alternativo, não objetivo do ator. "Verificar período" e "Verificar campos" são passos internos. | Erro de modelagem | Média | Deixar "Publicar oportunidade" (e "Editar/Encerrar/Reativar") e mover validações para a especificação textual. | **Investigar** com a professora: a turma pode ter aprendido a usar include assim |
| 14 | UC F1 | Pré-condição "possuir uma conta" deveria ser "estar autenticado com perfil de professor/pesquisador". | Imprecisão | Baixa | Reescrever pré-condição. | **Aceitar** |
| 15 | Problema × requisitos | O problema é **falta de horas de extensão**, mas nenhum requisito usa a carga horária para ajudar o aluno (filtro ou ordenação). | Omissão | Média | Exibir carga horária no card e ordenar por "maior carga horária" (feito no protótipo). | **Aceitar**; o grupo depois incluiu o filtro de limite de horas semanais |
| 16 | Terminologia | "bolsa", "vaga", "oportunidade" e "atividade" usados como sinônimos. | Ambiguidade | Baixa | Glossário: *oportunidade* = anúncio; *vaga* = posição; *bolsa* = remuneração. | **Aceitar** |
| 17 | Benchmarking → requisitos | Boa prática: RF-P4 nasce do defeito do Mural de Bolsas e o RNF de usabilidade nasce do defeito da PROEX UFMG. | Boa prática | — | Manter e destacar na apresentação. | **Manter** |

### Avaliação crítica do próprio E1
- **Acertos da IA:** as duas contradições de gravidade alta (1 e 2) passaram despercebidas na etapa 1 e são verificáveis no texto.
- **Pontos que exigem julgamento humano:** os achados 11 e 13 dependem do que a disciplina espera; a IA não sabe como a professora ensinou «include»/«extend».
- **Risco de alucinação a checar:** a lista das 8 áreas temáticas usada no protótipo (Comunicação, Cultura, Direitos Humanos e Justiça, Educação, Meio Ambiente, Saúde, Tecnologia e Produção, Trabalho) veio do conhecimento da IA sobre a Política Nacional de Extensão. **Atualização:** após o retorno da professora, o grupo substituiu essa lista por 10 áreas próprias (Informática; Humanas e sociais; Artes; Biológicas, naturais e agrárias; Economia, gestão e negócios; Engenharia e arquitetura; Matemática e física; Comunicação e informação; Educação; Saúde).

---

## 9.3 Resultados do E2 — arquitetura e protótipo via SDD (Claude)

| Saída da IA | Aceito | Alterado / limitação encontrada | Rejeitado ou cortado |
| --- | --- | --- | --- |
| Arquitetura em camadas + API REST + PostgreSQL (item 7) | Estrutura alinhada ao diagrama de pacotes da etapa 1 | Tecnologias do back-end ficaram como **sugestão**, não decisão | Microsserviços (exagero para o escopo) |
| Situação calculada pelas datas | Sim: resolve o defeito do Mural de Bolsas sem depender de job agendado | — | Coluna `status` atualizada por cron |
| Protótipo navegável (5 páginas) | Segue as regras de código do grupo; testado com 13 cenários + o caso-limite | Diálogos usavam o evento `close`, que **não disparou** no navegador embutido: corrigido para `submit`/`cancel` | — |
| Painel com "N de M vagas" | — | Ficava estranho ("3 de 2 vagas") quando há mais candidatos que vagas, o que é normal. Com o acompanhamento da candidatura, passou a mostrar o total de candidaturas e "X de M vagas preenchidas", contando só os selecionados | — |
| Pré-visualização do card | Sim | Mostra "Voluntária" antes de escolher a remuneração (limitação visual aceita) | — |
| Escopo extra que a IA tende a propor | — | — | Notificação por e-mail, rascunho, aprovação pela pró-reitoria, recomendação personalizada: **cortados** pela constituição do SDD (item 10.0) |

### Revisão do grupo sobre o E2 (correção feita depois da primeira entrega da IA)

| O que a IA tinha feito | O que o grupo apontou | Como ficou |
| --- | --- | --- |
| Depois de se candidatar, o estudante via "O responsável entrará em contato pelo seu e-mail institucional"; a IA também cortou a notificação por e-mail como "escopo extra" | A ideia do grupo é justamente que o estudante acompanhe a seleção **pela plataforma**, sem depender do e-mail | Situação da candidatura com histórico e mensagens (7.4.1, decisão D11), página "Minhas candidaturas" para o estudante e página "Candidatos" para o professor |
| Exemplos inventados, com carga horária total (60 h, 90 h) e um único turno | Os exemplos deveriam se parecer com as vagas reais da UFRGS, usando a foto do Mural de Bolsas da etapa 1 como base | Títulos "Bolsa de extensão \| Projeto", horas semanais (20h), turnos combinados ("manhã/tarde") e "R$ 700,00" ou "Voluntária" (decisão D12) |
| Visual com laranja e etiquetas coloridas | O grupo pediu uma estética mais profissional | Visual institucional em azul-marinho, cor só para informar |

**Lição:** a IA interpretou "fora do escopo" de forma ampla demais e cortou exatamente o diferencial que o grupo queria. A constituição do SDD foi corrigida (10.0, princípio 4), o que mostra que a spec precisa registrar **a intenção do grupo**, e não só os requisitos escritos.

**Lição do E2:** a IA produz rapidamente um código coerente com a spec, mas os erros aparecem em detalhes de ambiente (evento do navegador) e de linguagem (rótulos). Só os roteiros de teste derivados dos critérios de aceitação pegaram esses problemas.

---

## 9.4 E3 — roteiro para a segunda ferramenta (a fazer pelo grupo)

1. Abrir **ChatGPT** ou **Gemini** em conversa nova.
2. Anexar o PDF da etapa 1 e o enunciado.
3. Colar **exatamente** o prompt do E1 (seção 9.1).
4. Salvar a resposta completa em `Etapa2/anexos/E3_resposta_<ferramenta>.md`.
5. Preencher a tabela abaixo comparando com os 17 achados do Claude.

| # achado Claude | A outra IA também achou? (sim/não/parcial) | Diferença na sugestão | Decisão do grupo |
| --- | --- | --- | --- |
| 1 | | | |
| 2 | | | |
| … | | | |
| Achados **só** da outra IA → | | | |

Sugestão de experimento extra (opcional, também conta para o item 9): pedir à segunda ferramenta **casos de teste** para a busca a partir só da US2 e dos RF-B1 a B4, e comparar com os testes da etapa 1 e com os da seção 9.6.

---

## 9.5 Comparação entre as IAs (preencher após o E3)

| Critério | Claude (E1/E2) | Segunda ferramenta (E3) |
| --- | --- | --- |
| Encontrou as contradições de gravidade alta (1 e 2)? | Sim | |
| Achados que não estavam no texto (alucinações) | Nenhum achado inventado; 1 risco de fato externo a conferir (áreas temáticas) | |
| Respeitou o escopo (não inventou requisitos)? | Propôs extras na geração (E2), cortados pelo grupo | |
| Qualidade das sugestões de modelagem UML | Boa, mas o achado 13 depende da convenção da disciplina | |
| Utilidade para o protótipo | Alta: gerou código executável a partir da spec | |
| Pontos fracos | Detalhes de ambiente e de redação de rótulos | |

**Comparação grupo × IA (para o relatório):** a versão do grupo acertou o problema, o benchmarking e o encadeamento benchmarking → requisitos (achado 17). A IA foi mais forte em **consistência entre artefatos** e em **completar o modelo** (achados 1–8); o grupo continua necessário para decidir o que a universidade realmente quer (achados 9, 11, 13 e Clarify C9/C13 do item 10).

---

## 9.6 Complementos propostos aos artefatos da etapa 1

### US1 — critérios de aceitação reescritos
1. **Dado** que estou autenticado como professor/pesquisador e preenchi todos os campos obrigatórios com valores válidos, **quando** clico em "Publicar", **então** a oportunidade é salva e fica visível na busca para qualquer visitante.
2. **Dado** que deixei ao menos um campo obrigatório vazio, **quando** clico em "Publicar", **então** nada é salvo e o sistema indica cada campo a corrigir.
3. **Dado** que a data de término das inscrições é anterior à data de início, **quando** clico em "Publicar", **então** nada é salvo e vejo "A data de início não pode ser após a data de término."

### US2 — terceiro critério reescrito
3. **Dado** que não digitei texto na busca, **quando** marco um filtro, **então** a lista mostra imediatamente só as oportunidades com aquele rótulo, e o filtro aparece como um chip removível.

### Novos casos de teste

| Funcionalidade | Tipo | Cenário | Resultado esperado |
| --- | --- | --- | --- |
| Publicar | Erro | Professor deixa "Título" vazio e clica em Publicar | Nada é salvo; resumo de erros aponta "Título" |
| Publicar | Erro | Professor marca "Com bolsa" e não informa valor | "Informe o valor mensal da bolsa." |
| Publicar | Limite | Término = hoje | Publicada com "Último dia de inscrições" |
| Gerenciar | Sucesso | Autor encerra uma oportunidade aberta | Situação "Encerrada" no mesmo dia |
| Gerenciar | Erro | Autor reativa com término no passado | Reativação recusada com mensagem |
| Busca | Sucesso (substitui o teste "PRAE") | Estudante marca área "Educação" | Só aparecem oportunidades de Educação |
| Busca | Confiabilidade (RNF) | Marca 3 filtros, troca a ordenação, remove um chip, clica "Limpar todos" | A lista volta ao padrão sem erro e o contador bate com os cards |
| Busca | Limite (substitui o atual) | O prazo vence enquanto o aluno está na página de detalhes e ele tenta se candidatar | A oportunidade continua visível como "Encerrada" e a candidatura é recusada |

### Glossário (novo)
- **Oportunidade:** anúncio de uma atividade de extensão com período de inscrição.
- **Vaga:** posição disponível dentro de uma oportunidade.
- **Bolsa:** remuneração mensal; oportunidade sem bolsa é **voluntária**.
- **Responsável:** professor/pesquisador que publica e gerencia a oportunidade.
- **Situação:** Em breve, Inscrições abertas ou Encerrada, calculada pelas datas.

---

## 9.7 Para a apresentação: exemplo de sugestão modificada

**Sugestão inicial (IA):** "bloquear qualquer data de término no passado".
**Problema percebido na revisão:** ao editar uma oportunidade antiga só para corrigir um erro de digitação, o professor seria obrigado a mudar a data, o que reabriria inscrições sem querer.
**Decisão:** a regra vale na criação e, na edição, só se a data de término foi alterada (Clarify C3, FR-005).
Esse caso mostra bem a mensagem do enunciado: *a IA produz artefatos, o grupo produz entendimento e decisões.*
