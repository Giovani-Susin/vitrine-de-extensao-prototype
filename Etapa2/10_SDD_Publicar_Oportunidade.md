# 10. SDD e SDLC apoiado por IA — Publicar oportunidade de extensão

**Funcionalidade escolhida:** F1 · Publicar (e gerenciar) oportunidade de extensão.
**Por que esta:** é a funcionalidade com mais regras (campos obrigatórios, datas, autoria, encerramento automático, reativação), então é onde uma especificação estruturada mais ajuda e onde ambiguidades aparecem com mais facilidade.

**Abordagem SDD usada:** o fluxo do **GitHub Spec Kit** (`constitution → specify → clarify → plan → tasks → implement → analyze`), que é o mesmo fluxo citado no enunciado. Cada fase produz um artefato em texto que vira entrada da fase seguinte, tanto para o grupo quanto para a IA. Os artefatos estão reproduzidos abaixo na ordem em que foram produzidos.

---

## 10.0 Constituição (princípios que valem para todas as fases)

1. **A especificação é a fonte da verdade.** Código e testes se ajustam à spec; se a spec estiver errada, corrige-se a spec primeiro.
2. **Toda regra vira teste.** Cada requisito funcional tem pelo menos um cenário Dado/Quando/Então.
3. **Regras no domínio, não na tela.** Validação e situação da oportunidade ficam em um módulo sem dependência de interface (`dominio.js`), reaproveitado pelo "servidor" simulado.
4. **Simplicidade de MVP.** Nada de rascunho nem aprovação institucional nesta versão. A comunicação com o estudante acontece na própria plataforma (ver 7.4.1), não por e-mail.
5. **Acessível e responsivo por padrão.** Todo campo tem rótulo, todo erro é anunciado e a tela funciona em 375 px.
6. **Decisão humana registrada.** Toda sugestão da IA aceita, alterada ou rejeitada é anotada (ver item 9).

---

## 10.1 Specify — o quê e por quê

**Problema:** professores e pesquisadores não têm um canal único e confiável para divulgar vagas de extensão; estudantes chegam ao fim do curso sem as horas de extensão necessárias. No Mural de Bolsas, vagas vencidas continuam aparecendo.

**Objetivo:** permitir que um responsável publique uma oportunidade completa e confiável, que aparece na busca imediatamente e sai de circulação sozinha quando o prazo acaba.

### Histórias priorizadas

| ID | História | Prioridade |
| --- | --- | --- |
| HU-1 | Como professor/pesquisador, quero **publicar** uma oportunidade com título, descrição, requisitos, área, turnos, modalidade, carga horária semanal, vagas, remuneração e período de inscrição, para divulgá-la a todos os estudantes. | P1 (MVP) |
| HU-2 | Como autor, quero **editar** uma oportunidade publicada, para corrigir informações. | P2 |
| HU-3 | Como autor, quero **encerrar antecipadamente** ou **reativar** inscrições, para controlar quando recebo candidatos. | P2 |
| HU-4 | Como estudante, quero que oportunidades **vencidas saiam da lista de abertas sozinhas**, para não perder tempo com vagas encerradas. | P1 |

### Cenários de aceitação

| ID | Dado | Quando | Então |
| --- | --- | --- | --- |
| CA-01 | um professor autenticado com todos os campos obrigatórios válidos | clica em "Publicar" | a oportunidade é salva, aparece na busca para qualquer visitante e ele vê a página da oportunidade com a confirmação "Oportunidade publicada!" |
| CA-02 | ao menos um campo obrigatório vazio | clica em "Publicar" | nada é salvo; um resumo lista os campos com problema e cada campo mostra sua mensagem |
| CA-03 | término das inscrições anterior ao início | clica em "Publicar" | nada é salvo; aparece "A data de início não pode ser após a data de término." |
| CA-04 | início igual ao término | clica em "Publicar" | a oportunidade é salva com 1 dia de inscrições |
| CA-05 | término no passado (nova publicação) | clica em "Publicar" | nada é salvo; aparece "A data de término não pode estar no passado." |
| CA-06 | "Com bolsa" selecionado sem valor | clica em "Publicar" | nada é salvo; aparece "Informe o valor mensal da bolsa." |
| CA-07 | o professor preencheu algo | clica em "Cancelar" e confirma | nada é publicado e ele volta ao painel |
| CA-08 | uma oportunidade cujo término foi ontem | qualquer pessoa abre a busca hoje | ela não aparece em "Inscrições abertas", aparece em "Encerradas" e o botão de candidatura fica desabilitado |
| CA-09 | uma oportunidade aberta | o autor clica em "Encerrar" e confirma | a situação vira "Encerrada" no mesmo dia |
| CA-10 | uma oportunidade encerrada cujo início já chegou | o autor reativa com novo término ≥ hoje | a situação volta a "Inscrições abertas" |
| CA-10b | uma oportunidade encerrada antes do início | o autor reativa com novo término igual ou posterior ao início previsto, que ainda está no futuro | a situação passa a "Em breve" |
| CA-11 | uma oportunidade encerrada | o autor tenta reativar com término no passado | a reativação é recusada com mensagem |
| CA-12 | uma oportunidade de outro professor | um professor tenta editá-la | o sistema recusa ("Apenas o responsável pode editar…") |
| CA-13 | um estudante autenticado | tenta abrir a tela de publicação | é redirecionado com aviso de área exclusiva |

### Requisitos funcionais (spec)

| ID | Requisito | Origem |
| --- | --- | --- |
| FR-001 | Somente usuários com perfil professor/pesquisador autenticados acessam publicar, editar e o painel. | RF-P1 |
| FR-002 | Campos obrigatórios: título, descrição, requisitos, área temática, pelo menos um turno, modalidade, carga horária semanal, vagas, tipo de remuneração e datas de início e término. | RF-P1 |
| FR-003 | Validar limites: título ≤ 120; descrição 30–2000; requisitos ≤ 1000; carga horária semanal inteira 1–40 (formato do Mural de Bolsas); vagas inteiras 1–100; bolsa > 0 quando "Com bolsa". | Clarify C9 |
| FR-004 | Bloquear início > término com a mensagem exata da US1. | RF-P2, US1 |
| FR-005 | Bloquear término no passado na criação; na edição, só se a data de término foi alterada. | Clarify C3 |
| FR-006 | A situação (Em breve / Aberta / Encerrada) é calculada pela data atual e o término é inclusivo. | RF-P4, Clarify C5 |
| FR-007 | O autor pode encerrar antecipadamente uma oportunidade aberta ou em breve. | RF-P3 |
| FR-008 | O autor pode reativar uma encerrada informando novo término ≥ hoje. Se o término vier antes do início anterior, o início passa para hoje. O sistema recalcula a situação conforme 7.4. | RF-P3, Clarify C6 |
| FR-009 | Somente o autor edita, encerra ou reativa a própria oportunidade. | RF-P3 |
| FR-010 | Toda validação feita na tela é repetida na camada de persistência/servidor. | Constituição 3 |
| FR-011 | Publicação bem-sucedida leva à página da oportunidade e ela aparece na busca imediatamente. | US1 CA1 |
| FR-012 | Cancelar com dados preenchidos pede confirmação; cancelar não salva nada. | UC fluxo alternativo |

### Entidades-chave
`Oportunidade`, `Responsavel`, `Candidatura` (contagens no painel; o acompanhamento completo é descrito em 7.4.1). Detalhes no item 7.3.

### Critérios de sucesso (mensuráveis)
- SC-1: um professor publica uma oportunidade em **menos de 3 minutos** na primeira vez.
- SC-2: **0** oportunidades com término vencido aparecem como "abertas".
- SC-3: **100 %** dos erros de formulário identificam o campo e dizem como corrigir.

---

## 10.2 Clarify — ambiguidades e decisões

Esta fase foi a que mais gerou valor. Lendo a etapa 1 com olhar de "especificação executável", encontramos pontos que um desenvolvedor (humano ou IA) teria que adivinhar.

> **Atenção, grupo:** as decisões abaixo são **propostas** usadas para construir o protótipo. Revisem cada linha e marquem se aceitam, alteram ou rejeitam; isso alimenta o item 8 do relatório ("decisões humanas").

| # | Ambiguidade encontrada | Onde | Decisão proposta | Origem da questão |
| --- | --- | --- | --- | --- |
| C1 | CA da US1 diz "divulgada para todos os **usuários cadastrados**", mas RF-B1 diz que a busca **não exige autenticação**. | US1 × RF-B1 | Visível para todos, inclusive sem login. "Divulgar" = aparecer na busca. | Revisão com IA |
| C2 | Início das inscrições pode ser no passado? | RF-P1 | Sim: a oportunidade já nasce "Aberta". Usado para registrar vagas já em andamento. | Revisão com IA |
| C3 | Término no passado é permitido? E ao editar uma oportunidade antiga? | RF-P2 | Bloqueado ao criar. Ao editar, só bloqueia se o término foi alterado (senão seria impossível corrigir um erro de digitação em uma vaga encerrada). | Revisão com IA |
| C4 | Início = término é válido? | Teste-limite da etapa 1 | Sim (o teste-limite já previa). | Etapa 1 |
| C5 | "Ultrapassada a data de término": a partir de que momento? | RF-P4 | Término **inclusivo**: encerra no fim do dia do término, fuso de Brasília. | Revisão com IA |
| C6 | Reativar uma vaga encerrada por prazo, sem mudar a data, a reencerra no mesmo instante. | RF-P3 × RF-P4 | Reativar exige novo término ≥ hoje. | Revisão com IA |
| C7 | O que significa "encerrar antecipadamente" no modelo? A classe só tem `publicada: boolean`. | RF-P3 × diagrama de classes | Novos atributos `encerradaManualmente` e `dataEncerramento`; o prazo original é preservado. | Revisão com IA |
| C8 | Remuneração é `decimal` na classe, mas o filtro precisa de "com bolsa / voluntária". | Classe × RF-B2 | Escolha explícita "Voluntária / Com bolsa" + valor mensal; voluntária grava 0. | Revisão com IA |
| C9 | Não há limites de tamanho nem de valores. | RF-P1 | Limites de FR-003. São **hipóteses do grupo** e devem ser validados com a pró-reitoria de extensão. | Revisão com IA |
| C10 | Existe rascunho? | UC "Cancelar publicação" | Não no MVP. Cancelar descarta. | Revisão com IA |
| C11 | Editar uma oportunidade que já recebeu candidaturas é permitido? | — | Permitido no MVP; registrado como risco (requisitos podem mudar depois que alunos se candidataram). Futuro: avisar candidatos. | Revisão com IA |
| C12 | Teste-limite da busca diz que, com o prazo vencido, "não deve mais ser permitido **visualizar** a bolsa"; o caso de uso diz que encerradas são **exibidas** identificando o encerramento. | Testes × UC (F2) | Visualização permitida, candidatura bloqueada (revalidada no envio). O teste da etapa 1 deve ser corrigido. | Revisão com IA |
| C13 | Quem é "pesquisador"? Técnicos administrativos coordenam extensão? | RF-P1 | MVP: perfil "Responsável" vindo do vínculo institucional; quem tem esse perfil é definido pela universidade. | Em aberto (perguntar à professora) |

---

## 10.3 Plan — como construir

- **Arquitetura:** a do item 7 (camadas `apresentacao → controle → dominio ← persistencia`; API REST; PostgreSQL).
- **Para esta etapa (protótipo):** front-end estático em HTML/CSS/JS sem framework, seguindo as regras do grupo (uma página por HTML, sem CSS/JS inline, um CSS e um JS por página, CSS global e JS compartilhado). A camada de persistência é simulada com `localStorage` e um repositório que executa as operações previstas na API (decisão D10). A integração HTTP exige adaptar o formato dos retornos.
- **Mapeamento de módulos:**

| Camada | Arquivo do protótipo | Na versão real |
| --- | --- | --- |
| Domínio | `js/shared/dominio.js` (`validar`, `statusDe`, `textoPrazo`) | Classe `Oportunidade` no servidor |
| Persistência | `js/shared/repositorio.js` (`salvar`, `encerrar`, `reativar`) | `RepositorioOportunidade` + endpoints do item 7.5 |
| Sessão | `js/shared/sessao.js` (`exigirPerfil`) | Middleware de autenticação via SSO |
| Tela de publicação | `publicar.html`, `css/publicar.css`, `js/publicar.js` | Front-end com um adaptador para chamadas HTTP |
| Painel | `painel.html`, `css/painel.css`, `js/painel.js` | Idem |

- **Contrato de validação:** `validar(dados, {fimOriginal}) → {campo: mensagem}`. Objeto vazio = válido. As mensagens são as mesmas no cliente e no "servidor".
- **Estratégia de teste:** cada CA vira um roteiro executável no navegador (preenche campos, envia, confere DOM e dados). Na versão real, os mesmos casos viram testes unitários do domínio e testes de API.

---

## 10.4 Tasks — decomposição

`[P]` = pode ser feita em paralelo com a anterior.

| ID | Tarefa | Requisitos | Depende de | Arquivo(s) |
| --- | --- | --- | --- | --- |
| T01 | Definir tokens de design e componentes base (botões, campos, avisos, diálogo, toast) | Constituição 5 | — | `css/global.css` |
| T02 [P] | Utilitários de data ISO, data de referência simulada, escape de HTML e diálogo de confirmação | FR-006 | — | `js/shared/util.js` |
| T03 | Regras do domínio: listas de áreas/turnos/modalidades, `validar`, `statusDe`, `textoPrazo` | FR-002 a FR-006 | T02 | `js/shared/dominio.js` |
| T04 | Repositório: dados de exemplo relativos a hoje, `salvar` com revalidação e checagem de autoria, `encerrar`, `reativar` | FR-007 a FR-010 | T03 | `js/shared/repositorio.js` |
| T05 [P] | Sessão simulada e `exigirPerfil` com retorno seguro | FR-001 | T02 | `js/shared/sessao.js`, `login.*` |
| T06 | Cabeçalho/rodapé comuns e ferramentas de demonstração (data simulada) | — | T05 | `js/shared/layout.js` |
| T07 | Componente card (reutilizado na busca e na pré-visualização) | FR-011 | T03 | `js/shared/componentes.js` |
| T08 | Tela de publicação: 3 blocos, contadores, campo de bolsa condicional | FR-002, FR-003 | T01, T07 | `publicar.html`, `css/publicar.css` |
| T09 | Lógica da publicação: coletar, validar, resumo de erros com links, salvar, redirecionar | FR-004, FR-005, FR-011 | T04, T08 | `js/publicar.js` |
| T10 | Modo edição (`?id=`), bloqueio para não autor | HU-2, FR-009 | T09 | `js/publicar.js` |
| T11 | Cancelar com confirmação e aviso ao sair da página | FR-012 | T09 | `js/publicar.js` |
| T12 | Painel com indicadores, tabela e ações encerrar/reativar | HU-3, FR-007, FR-008 | T04, T07 | `painel.*` |
| T13 | Página de detalhes refletindo situação e permissões | FR-006, FR-011 | T07 | `oportunidade.*` |
| T14 | Executar os roteiros CA-01 a CA-13 e registrar resultados | todos | T09–T13 | — |

---

## 10.5 Implement — construção e testes

A implementação foi feita com apoio de IA (Claude) a partir dos artefatos acima: o prompt de implementação continha a constituição, a spec, as decisões do Clarify, o plano e a lista de tarefas. Os roteiros abaixo foram executados por script no navegador; **o grupo ainda deve revisar o código e repetir o roteiro manualmente antes da entrega**. O protótipo está na raiz deste repositório.

### Execução dos testes (roteiros no navegador, 10/11/2026)

| CA | Roteiro | Resultado obtido | Situação |
| --- | --- | --- | --- |
| CA-01 | Publicar com todos os campos válidos | Redirecionou para `oportunidade.html?id=12`, toast "Oportunidade publicada! Ela já aparece na busca." | ✅ |
| CA-02 | Enviar formulário vazio | Resumo com 9 erros (datas vêm pré-preenchidas), cada campo marcado | ✅ |
| CA-03 | Início 20/11, término 15/11 | "Término das inscrições: A data de início não pode ser após a data de término." Nada salvo | ✅ |
| CA-04 | Início = término = 15/11 | Salvo; tela mostra "Inscrições abertas por 1 dia" | ✅ |
| CA-05 | Término no passado | Mensagem "A data de término não pode estar no passado." | ✅ |
| CA-06 | "Com bolsa" sem valor | "Informe o valor mensal da bolsa." | ✅ |
| CA-07 | Cancelar após preencher | Diálogo "Cancelar publicação?"; ao confirmar volta ao painel e nada foi salvo | ✅ |
| CA-08 | Oportunidade "Horta comunitária" (término há 3 dias) | Não aparece em "abertas"; aparece em "Encerradas" com botão desabilitado | ✅ |
| CA-09 | Encerrar "Inclusão digital" | Situação "Encerrada", toast "Inscrições encerradas." | ✅ |
| CA-10 | Reativar com término 01/12/2026 | Situação volta a "Inscrições abertas" | ✅ |
| CA-11 | Reativar com término em 2020 | "A nova data de término não pode estar no passado." | ✅ |
| CA-12 | Professor p2 chama `salvar` em oportunidade de p1 | Recusado: "Apenas o responsável pode editar esta oportunidade." | ✅ |
| CA-13 | Estudante abre `publicar.html` | Redirecionado à busca com aviso "Esta área é exclusiva para professores e pesquisadores." | ✅ |
| extra | Prazo vence com o diálogo de candidatura aberto (teste-limite da etapa 1) | "O prazo de inscrição desta oportunidade terminou. Sua candidatura não foi enviada." | ✅ |

**Evidência visual do CA-03 — término anterior ao início:**

![Mensagem de validação quando o término das inscrições antecede o início](capturas/15-data-final-anterior.png)

---

## 10.6 Analyze / Converge — coerência entre spec, plano, tarefas, código e testes

### Matriz de rastreabilidade

| Requisito | Cenários | Tarefas | Implementação | Teste |
| --- | --- | --- | --- | --- |
| FR-001 | CA-13 | T05 | `sessao.exigirPerfil` | ✅ |
| FR-002 | CA-02 | T03, T08 | `dominio.validar` | ✅ |
| FR-003 | CA-02, CA-06 | T03 | `dominio.validar` + `LIMITES` | ✅ parcial (limites máximos testados só por inspeção) |
| FR-004 | CA-03 | T03, T09 | `dominio.validar` | ✅ |
| FR-005 | CA-05 | T03 | `dominio.validar(…, {fimOriginal})` | ✅ |
| FR-006 | CA-04, CA-08 | T03 | `dominio.statusDe`, `textoPrazo` | ✅ |
| FR-007 | CA-09 | T04, T12 | `repositorio.encerrar` | ✅ |
| FR-008 | CA-10, CA-10b, CA-11 | T04, T12 | `repositorio.reativar` | CA-10 e CA-11 registrados no roteiro. CA-10b verificado no repositório local. |
| FR-009 | CA-12 | T04, T10 | `repositorio.salvar` / `alterarDoResponsavel` | ✅ |
| FR-010 | CA-12 | T04 | `repositorio.salvar` chama `validar` de novo | ✅ |
| FR-011 | CA-01 | T09 | `publicar.js` → `definirFlash` + redirecionamento | ✅ |
| FR-012 | CA-07 | T11 | `publicar.js#cancelar` | ✅ |

### Divergências encontradas e como convergimos

| Divergência | Entre | Resolução |
| --- | --- | --- |
| Classe `Oportunidade` da etapa 1 não tem modalidade, carga horária, vagas nem encerramento manual. | UML etapa 1 × spec | Diagrama de classes atualizado no item 7.3. **Ação do grupo:** atualizar o diagrama original no draw.io. |
| `FiltroOportunidade` não tem situação, modalidade nem ordenação, mas RF-B2 pede aberto/encerrado. | UML etapa 1 × RF-B2 | Atributos adicionados (item 7.3). |
| Teste-limite de F2 contradiz o caso de uso (C12). | Testes × UC | Reescrever o teste: "a oportunidade continua visível como Encerrada e a candidatura é recusada". |
| Notificação por e-mail aparece na arquitetura, mas não na spec. | Plano × spec | Revisto com o grupo: o acompanhamento é feito na plataforma (7.4.1); o e-mail fica só como aviso opcional. |
| No protótipo, a pré-visualização mostra "Voluntária" antes de o professor escolher a remuneração. | Código × spec | Aceito como limitação visual menor; não afeta o que é salvo (validação exige a escolha). |
| PostgreSQL e SSO pertencem à solução proposta. | Plano × código | O protótipo usa `localStorage` e login simulado. A integração usa o contrato HTTP de 7.5. |

---

## 10.7 Comparação: processo da etapa 1 × fluxo SDD apoiado por IA

| Fase SDD | Como fizemos na etapa 1 (processo clássico/ágil) | Como foi com SDD + IA | Efeito observado |
| --- | --- | --- | --- |
| **Specify** | US + critérios, requisitos, caso de uso e UML, escritos separadamente | Uma spec única com HU priorizadas, CAs numerados, FRs rastreáveis e critérios de sucesso | Menos repetição; cada regra tem um ID que é citado nas fases seguintes |
| **Clarify** | Não existia como etapa explícita; dúvidas ficavam implícitas | Lista de 13 ambiguidades, várias apontadas pela IA ao "tentar implementar" a spec | Achou contradições reais entre artefatos (C1, C12) que passaram pela etapa 1 |
| **Plan** | Diagrama de pacotes e de classes | Plano ligando cada camada a arquivos e contratos | Decisões técnicas ficaram explícitas e justificadas (item 7.7) |
| **Tasks** | Não havia decomposição formal | 14 tarefas com dependência e rastreio a FRs | Facilitou dividir trabalho e saber o que estava pronto |
| **Implement** | Não havia implementação | Protótipo funcional gerado com IA a partir da spec e revisado | Rapidez muito maior; o custo passou a ser **revisar e testar** |
| **Analyze** | Revisão informal | Matriz de rastreabilidade e lista de divergências | Mostrou exatamente quais artefatos da etapa 1 precisam ser corrigidos |

### Benefícios
- A spec virou um **contrato** que a IA consegue seguir: quanto mais precisos os CAs, mais fiel o código.
- O Clarify obriga a decidir antes de codificar; as decisões ficam registradas em vez de "escondidas" no código.
- Rastreabilidade de ponta a ponta (requisito → tarefa → função → teste) facilita defender as escolhas na apresentação.

### Limitações
- **A IA não sabe o que a universidade quer.** Limites (C9) e perfis (C13) são hipóteses; a spec pode ficar precisa e errada ao mesmo tempo.
- **Excesso de formalismo** para funcionalidades simples: para F2 (busca), boa parte da spec repetiria os requisitos.
- **Risco de "spec inflada":** a IA tende a propor requisitos extras (notificação, rascunho, aprovação). Foi preciso cortar pela constituição.
- **Código gerado rápido exige revisão rigorosa.** Durante os testes, encontramos um problema de compatibilidade (o evento `close` dos diálogos não disparava no navegador embutido), corrigido trocando para os eventos `submit`/`cancel`. Sem os roteiros de teste da fase Analyze, isso teria passado.

### Impacto no processo
O esforço se deslocou de **escrever código** para **escrever especificação e verificar**. O papel humano passou a ser decidir (Clarify), cortar escopo (constituição) e validar (Analyze). O ciclo ficou mais curto, mas só é confiável quando a especificação e os testes são bons.
