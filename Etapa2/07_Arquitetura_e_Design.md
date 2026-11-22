# 7. Arquitetura e design — Vitrine de Extensão

**Disciplina:** INF01127 Engenharia de Software · **Etapa 2**
**Escopo:** tornar a extensão universitária mais visível e acessível.
**Funcionalidades cobertas:** (F1) Publicar oportunidade de extensão · (F2) Buscar e filtrar oportunidades · e a funcionalidade de referência da aula, Candidatar-se.

As figuras das seções 7.2 a 7.6 estão em PNG para uso no relatório. Os arquivos editáveis ficam junto das imagens.

---

## 7.1 Visão geral e direcionadores

A arquitetura parte dos requisitos da etapa 1. Os pontos que mais pesaram nas decisões foram:

| Direcionador | Origem (etapa 1) | Consequência na arquitetura |
| --- | --- | --- |
| Consulta pública, sem login | RF-B1, caso de uso "Buscar e filtrar" | Busca e detalhes de oportunidades publicadas acessíveis sem login. Operações privadas exigem sessão. |
| Publicação por professor ou pesquisador autenticado. Gestão pelo autor | RF-P1, RF-P3 | Verificação de perfil na publicação e de autoria na edição, no encerramento e na reativação |
| Encerramento automático pelo prazo | RF-P4 (defeito do Mural de Bolsas) | Situação calculada a partir das datas, nunca guardada como texto fixo |
| Filtros que não "quebram" | RNF de confiabilidade (defeito da PROEX UFMG) | Estado da busca serializado na URL; cada consulta é independente e idempotente |
| Resposta em menos de 2 s | RNF de desempenho | Índices, busca textual no banco e paginação |
| Funcionar no celular | RNF de compatibilidade | Front-end responsivo, mobile-first nos componentes críticos |
| Escopo de MVP | Enunciado (versão intermediária) | Monólito modular em camadas, sem microsserviços |

A solução proposta usa um **monólito modular em camadas** no servidor e um **front-end web que consome uma API REST**. A apresentação chama o controle, que usa o domínio e os repositórios. Os repositórios também dependem das entidades do domínio.

O protótipo executa as telas e as regras no navegador. Os scripts de cada página coordenam as operações, `js/shared/sessao.js` simula a sessão e `js/shared/repositorio.js` grava os dados no `localStorage`. A API, o PostgreSQL e o SSO fazem parte da arquitetura proposta.

## 7.2 Componentes e responsabilidades

![Resumo da arquitetura proposta e sua correspondência com o protótipo](diagramas/resumo-arquitetura.png)

[Arquivo editável](diagramas/resumo-arquitetura.drawio)

| Componente | Responsabilidade |
| --- | --- |
| **Front-end web** | Mostrar cards, filtros, formulários, mensagens de erro e estados vazios. Validar no navegador para dar retorno rápido. |
| **API REST** | Receber requisições, converter JSON em objetos, chamar os serviços e devolver as respostas HTTP. |
| **Autenticação e autorização** | Validar a sessão do SSO, identificar o perfil e verificar a autoria nas operações sobre oportunidades. |
| **Serviço de Publicação** | Criar, editar, encerrar e reativar oportunidades de acordo com as regras do domínio. |
| **Serviço de Busca** | Consultar as oportunidades publicadas com os filtros e devolver os resultados ordenados e paginados. |
| **Serviço de Candidatura** | Conferir o prazo no envio, registrar mudanças de situação e mensagens, listar o histórico e marcar atualizações como lidas. |
| **Domínio** | Validar os campos e as transições e definir os critérios de situação, filtro e ordenação. |
| **Repositórios** | Persistir e consultar os dados das entidades. |

## 7.3 Visão lógica (pacotes e classes)

As classes refinam o modelo da Etapa 1. As marcações ★ indicam alterações discutidas em 7.7. Os pacotes organizam as duas funcionalidades e a candidatura em uma visão conjunta. As setas entre os pacotes indicam dependências.

![Classes do domínio da Vitrine de Extensão](diagramas/classes.png)

[Arquivo editável](diagramas/classes.mmd)

![Pacotes de apresentação, controle, domínio e persistência](diagramas/pacotes.png)

[Arquivo editável](diagramas/pacotes.mmd)

## 7.4 Situação da oportunidade (máquina de estados)

Este diagrama resolve o requisito RF-P4 e a regra de encerrar/reativar (RF-P3). A situação **não é gravada**: ela é calculada a cada leitura a partir de `inicioInscricoes`, `fimInscricoes`, `encerradaManualmente` e da data atual.

![Estados da oportunidade e condições de publicação, encerramento e reativação](diagramas/estados-oportunidade.png)

[Arquivo editável](diagramas/estados-oportunidade.mmd)

Regras derivadas:

- O encerramento manual tem prioridade. Nos demais casos, a situação é **Em breve** antes do início, **Aberta** do início ao término e **Encerrada** depois do término.
- O término é **inclusivo**: no dia do término as inscrições ainda estão abertas ("Último dia de inscrições").
- O autor pode reativar uma oportunidade com novo término igual ou posterior a hoje. Se o novo término vier antes do início anterior, o sistema ajusta o início para hoje. Após a reativação, a situação é **Em breve** se o início efetivo estiver no futuro. Caso contrário, é **Aberta**.
- Candidatura só é aceita se `situacao(agora) = ABERTA`, verificado **no servidor no momento do envio**.

### 7.4.1 Acompanhamento da candidatura (máquina de estados)

O grupo definiu que o estudante deve acompanhar a seleção **pela própria plataforma**, sem depender do e-mail institucional. Por isso a candidatura tem uma situação **gravada** (diferente da oportunidade, aqui quem decide é uma pessoa) e um histórico com data, autor e mensagem de cada passo.

![Estados da candidatura e condições para entrevista, seleção e desistência](diagramas/estados-candidatura.png)

[Arquivo editável](diagramas/estados-candidatura.mmd)

Regras derivadas:

- O responsável atualiza a situação. O próprio estudante pode desistir enquanto a candidatura estiver em andamento. **Selecionada**, **Não selecionada** e **Desistência** encerram o fluxo.
- Ao agendar entrevista, o responsável informa data, horário e local ou link na mensagem. Na seleção, informa os próximos passos. O protótipo exige mensagem preenchida nas duas ações e limita o texto a 600 caracteres.
- Toda seleção exige uma vaga livre, inclusive quando o responsável seleciona sem passar por análise ou entrevista.
- Cada mudança feita pelo responsável marca a candidatura como **não lida**; o menu "Minhas candidaturas" mostra um contador até o estudante abrir a página. Um e-mail pode ser enviado como **aviso opcional** ("há uma atualização"), mas o conteúdo fica na plataforma.

## 7.5 Comunicação: API REST

| Método e rota | Uso | Autenticação | Respostas principais |
| --- | --- | --- | --- |
| `GET /api/oportunidades?q=&situacao=&area=&turno=&modalidade=&remuneracao=&bolsaMin=&cargaMax=&ordem=&pagina=` | Buscar e filtrar (F2) | Pública | 200 com `{itens, total, pagina}` |
| `GET /api/oportunidades/{id}` | Detalhes | Pública | 200; 404 se não existe ou não publicada |
| `POST /api/oportunidades` | Publicar (F1) | Professor/pesquisador | 201 com `Location`, 401 sem sessão, 403 sem permissão ou 422 com `{erros: {campo: mensagem}}` |
| `PUT /api/oportunidades/{id}` | Editar | Autor | 200; 403 se não é autor; 422 |
| `POST /api/oportunidades/{id}/encerramento` | Encerrar antecipadamente | Autor | 200; 409 se já encerrada |
| `POST /api/oportunidades/{id}/reativacao` `{novoFim}` | Reativar | Autor | 200; 409 se não encerrada; 422 se data inválida |
| `GET /api/minhas-oportunidades` | Painel do professor | Professor/pesquisador | 200 com contagem de candidaturas |
| `POST /api/oportunidades/{id}/candidaturas` `{mensagem}` | Candidatar-se | Estudante | 201; 409 se já candidatou; 422 se prazo encerrado |
| `GET /api/minhas-candidaturas` | Acompanhar candidaturas, com histórico e mensagens | Estudante | 200 com `{itens, naoLidas}` |
| `POST /api/minhas-candidaturas/leitura` | Marcar novidades como lidas | Estudante | 204 |
| `POST /api/candidaturas/{id}/desistencia` `{motivo}` | Desistir | Estudante dono | 200; 409 se já finalizada |
| `GET /api/oportunidades/{id}/candidaturas` | Ver candidatos | Autor | 200; 403 se não é autor |
| `POST /api/candidaturas/{id}/situacao` `{situacao, nota}` | Mudar situação e deixar mensagem ao estudante | Autor | 200; 409 se transição inválida ou vagas esgotadas; 422 se faltar a mensagem obrigatória |

Exemplo de corpo JSON para uma resposta HTTP `422`, com as mensagens dos critérios de aceitação da US1:

```json
{
  "erros": {
    "fimInscricoes": "A data de início não pode ser após a data de término.",
    "titulo": "Informe o título da oportunidade."
  }
}
```

Sequência de publicação com validação nas duas pontas:

![Sequência da publicação com validação no cliente e na API](diagramas/sequencia-publicacao.png)

[Arquivo editável](diagramas/sequencia-publicacao.mmd)

## 7.6 Persistência e dados

A versão proposta usa **PostgreSQL** para manter a relação entre usuários, oportunidades, candidaturas e histórico. O modelo ER representa o banco previsto. O protótipo guarda essas informações no navegador.

![Modelo ER de usuários, oportunidades, candidaturas e histórico](diagramas/modelo-er.png)

[Arquivo editável](diagramas/modelo-er.mmd)

Decisões de dados:

- `CHECK (fim_inscricoes >= inicio_inscricoes)` no banco repete a regra de RF-P2 como última linha de defesa.
- `UNIQUE (oportunidade_id, estudante_id)` em CANDIDATURA impede candidatura duplicada mesmo com dois cliques simultâneos.
- A proposta usa `tsvector` em português com `unaccent` e índice GIN para a busca textual. A consulta deve encontrar “Saúde” ao buscar “saude”. Índices B-tree podem apoiar os filtros por área e data de término. O teste de carga de 7.8 verifica a meta de desempenho.
- O banco guarda as datas de inscrição como `date`, sem horário. A aplicação calcula o dia de referência no fuso `America/Sao_Paulo`. O prazo inclui todo o dia do término.

## 7.7 Decisões técnicas (registro de decisões)

| # | Decisão | Alternativas consideradas | Por quê |
| --- | --- | --- | --- |
| D1 | Monólito modular em camadas | Microsserviços ou funções serverless | Escopo pequeno, uma equipe, deploy simples. As camadas já isolam as responsabilidades e permitem extrair serviços depois. |
| D2 | Situação **calculada** a partir das datas | Coluna `status` atualizada por tarefa agendada (cron) | Calcula a situação em cada consulta. Uma falha em tarefa agendada não deixa oportunidades vencidas abertas. |
| D3 | `encerradaManualmente` + `dataEncerramento` em vez de mexer em `fimInscricoes` | Antecipar `fimInscricoes` para hoje | Registra a data de encerramento manual e preserva o prazo enquanto a oportunidade está encerrada. A reativação atualiza as datas conforme a regra de 7.4. |
| D4 | Estado da busca na URL (query string) | Estado só em memória na página | Permite reabrir e compartilhar uma combinação de filtros. O protótipo atualiza a URL da página atual. |
| D5 | Filtros de situação (flags) separados da ordenação | Situação dentro do menu "Ordenar" | RNF de usabilidade e defeito observado na PROEX UFMG. |
| D6 | Validação no cliente **e** no servidor, com as mesmas mensagens | Só no cliente | A tela dá retorno imediato. Na solução proposta, o servidor aplica as regras em cada requisição. No protótipo, o repositório local revalida os dados. |
| D7 | Consulta pública e operações privadas com autenticação via SSO institucional | Cadastro próprio com senha | A consulta pública atende ao RF-B1. O SSO previsto centraliza o login e fornece dados para identificar vínculo e perfil. |
| D8 | Candidatura revalida o prazo no envio | Confiar no botão desabilitado | Cobre o caso-limite da etapa 1 (prazo acaba enquanto o aluno lê a página). |
| D9 | Novos campos no domínio (★ em 7.3) | Manter a classe da etapa 1 | RF-P1 já pedia modalidade e carga horária e chamava de "requisitos" o que a classe chamava de `restricoes` (renomeado). RF-P3 pedia encerrar/reativar e o `publicada: boolean` não representava isso. A carga horária é o dado que liga a solução ao problema (horas de extensão para formar). |
| D10 | Repositório local com `localStorage` para demonstrar as operações do sistema | Protótipo só com telas estáticas | Permite validar, publicar e acompanhar candidaturas no navegador. Uma futura integração HTTP precisa adaptar os retornos locais ao contrato da API. Por exemplo, a busca local devolve uma lista e a API prevê `{itens, total, pagina}`. |
| D11 | Acompanhamento da candidatura **dentro da plataforma** (situação + histórico + mensagens) | Responsável responde por e-mail institucional | Decisão do grupo: o estudante não deve depender do e-mail para saber se avançou na seleção. O histórico fica visível para o estudante e o responsável. O e-mail serve como aviso opcional. |
| D12 | Carga horária **semanal** e turnos combinados, no formato do Mural de Bolsas | Carga total e um único turno | É como as vagas da UFRGS já são anunciadas ("20h, manhã/tarde, R$ 700,00"). O estudante consegue comparar cargas horárias diretamente. |
| D13 | Dez áreas temáticas definidas pelo grupo, valor mínimo da bolsa e limite de horas semanais nos filtros | Áreas da Política Nacional de Extensão e filtro "com bolsa / voluntária" | Ajuste após o retorno da professora: as áreas ficam próximas dos cursos, e o estudante filtra pela bolsa de que precisa e pelo tempo de que dispõe. |

Para a versão com servidor, as opções são HTML/CSS/JS no front-end, Java/Spring Boot ou Node/Express no back-end e PostgreSQL. A implantação pode usar um contêiner na infraestrutura da universidade.

## 7.8 Qualidade e requisitos não funcionais

| RNF | Etapa 2, protótipo | Arquitetura proposta e verificação |
| --- | --- | --- |
| Desempenho | A busca mede o tempo local de filtrar e exibir a lista. | Meta de **p95 < 2 s** em `GET /api/oportunidades` com 5.000 oportunidades. Validar em teste de carga com índices e páginas de 20 cards. |
| Confiabilidade dos filtros | A tela valida parâmetros da URL e permite combinar filtros, remover seleções e restaurar o estado inicial. | Validar os parâmetros da API e testar as combinações de filtros, a ordenação e o retorno ao estado inicial. |
| Usabilidade | O painel de filtros, a ordenação separada, os controles para remover filtros e o estado vazio aparecem nas capturas de 7.10.1. | Teste proposto com cinco estudantes. A tarefa é encontrar uma vaga de Educação à noite. |
| Responsividade | A tela usa grade fluida e abre os filtros em uma gaveta nas larguras menores. | Conferir legibilidade e uso dos controles em 375 px, 768 px e 1366 px. |
| Segurança | Login simulado. O CA-12 de 10.5 registra a recusa de edição por outro professor no repositório local. | Verificar `401` e `403` na API, HTTPS, escape de conteúdo e proteção CSRF quando a sessão usar cookies. |
| Acessibilidade | O formulário oferece rótulos, indicação nos campos inválidos e resumo de erros. | Verificar navegação por teclado, foco, anúncio de erros em leitor de tela e contraste AA. |

## 7.9 Design de interface

### Mapa de navegação

```mermaid
flowchart LR
  B["Busca e filtros<br/>index.html"] -- "clicar no card" --> D["Detalhes<br/>oportunidade.html"]
  D -- "voltar (mantém filtros)" --> B
  D -- "Candidatar-se (estudante)" --> DLG(["Diálogo de candidatura"])
  D -- "Entrar para se candidatar" --> L["Login<br/>login.html"]
  L -- "retorna à página de origem" --> D
  B -- "+ Publicar (professor)" --> P["Publicar / editar<br/>publicar.html"]
  P -- "publicado" --> D
  P -- "cancelar" --> PN["Minhas oportunidades<br/>painel.html"]
  PN -- "Editar" --> P
  PN -- "Ver" --> D
  PN -- "Encerrar / Reativar" --> PN
  PN -- "Candidatos" --> CO["Candidatos<br/>candidatos.html"]
  CO -- "Atualizar situação + mensagem" --> CO
  DLG -- "enviada" --> MC["Minhas candidaturas<br/>candidaturas.html"]
  D -- "Acompanhar candidatura" --> MC
  MC -- "Desistir" --> MC
```

### Telas e como cobrem os requisitos

| Tela | Elementos principais | Requisitos e critérios atendidos |
| --- | --- | --- |
| **Busca** | Campo de busca; painel de filtros (situação, área, turno, modalidade, remuneração com valor mínimo da bolsa, limite de horas semanais); ordenação separada; chips com "×" e "Limpar todos"; cards; estado vazio com botão | RF-B1 a RF-B4; US2 (três critérios); RNFs de usabilidade e confiabilidade |
| **Detalhes** | Etiquetas de área e situação; descrição; requisitos; resumo lateral com prazo destacado; aviso quando encerrada; botão de candidatura conforme perfil e situação | RF-B5; fluxo alternativo "inscrições encerradas"; teste-limite do prazo |
| **Publicar/editar** | Formulário em 3 blocos; contador de caracteres; remuneração em cartões; pré-visualização do card; resumo de erros clicável; confirmação ao cancelar | RF-P1, RF-P2; US1 (três critérios); fluxos alternativos do caso de uso |
| **Minhas oportunidades** | Indicadores (inclui "aguardando sua resposta"); tabela com situação, prazo, candidaturas, "sem resposta" e "X de M vagas preenchidas"; diálogo de reativação | RF-P3, RF-P4 |
| **Candidatos** | Lista de candidatos com curso e mensagem; filtro por situação; diálogo "Atualizar situação" com mensagem ao estudante; limite de vagas | Acompanhamento da candidatura (D11) |
| **Minhas candidaturas** | Indicadores; abas Todas/Em andamento/Finalizadas; etapas Enviada → Em análise → Entrevista → Resultado; última mensagem do responsável; histórico; selo "Nova atualização"; desistir | Acompanhamento da candidatura (D11) |
| **Login (simulado)** | Escolha de perfil; volta à página de origem | Pré-condição "autenticado" |

### Linguagem visual

- **Marca:** emblema original em forma de brasão com a fachada clássica de um prédio universitário (colunas e frontão) e o nome "Vitrine de Extensão" em fonte serifada. Não usa a logo oficial da UFRGS. O arquivo `img/logo.svg` também serve de ícone da aba.
- **Estilo institucional:** faixa superior com o nome da universidade, azul-marinho `#1D3A5F` como cor principal, fundo cinza-claro e bordas finas. A cor aparece só para **informar** (situação, prazo, bolsa), nunca como decoração.
- **Situação sempre com cor e texto:** verde "Inscrições abertas"/"Selecionada", azul "Em breve"/"Em análise", roxo "Entrevista agendada", vermelho "Não selecionada" e prazo urgente (≤ 3 dias), cinza "Encerrada"/"Enviada"/"Desistência".
- **Card no formato do Mural de Bolsas:** título no padrão "Bolsa de extensão | Projeto", responsável e unidade, descrição curta e um rodapé com horas semanais, turnos ("manhã/tarde") e valor ("R$ 700,00") ou "Voluntária".
- **Áreas temáticas:** rótulo neutro com um pequeno marcador colorido (a grade fica sóbria e ainda se distingue a área).
- **Tipografia:** fonte do sistema (carrega instantaneamente, sem dependência externa); títulos com peso 650.
- **Componentes reutilizados:** card de oportunidade (busca e pré-visualização), selos de situação da oportunidade e da candidatura, etiqueta de área, indicadores, histórico da candidatura, toast, diálogo de confirmação.
- **Feedback:** toda ação tem resposta visível (toast, mensagem no campo, estado vazio ou aviso).

O protótipo navegável está na raiz do repositório. O roteiro para apresentá-lo está no [README](../README.md), e a jornada visual com as capturas está na seção seguinte.

## 7.10 Jornada do usuário — fotos do protótipo

As capturas abaixo registram os estados principais das três jornadas. O protótipo é demonstrativo: a autenticação é simulada e os dados são persistidos no `localStorage` do navegador. A data do rodapé permite demonstrar prazos sem depender do calendário real.

### 7.10.1 Estudante — busca e filtragem (F2)

1. **Busca pública:** o estudante chega a `index.html` sem autenticação e vê as oportunidades disponíveis. A busca textual pode ser combinada com as opções do painel lateral; a ordenação permanece em um controle separado.
2. **Refinamento reversível:** cada critério ativo aparece como chip. O estudante pode remover critérios individualmente ou usar **Limpar todos**, que restaura a lista sem apagar a consulta digitada.
3. **Estado vazio:** uma consulta sem correspondências comunica que nenhum resultado foi encontrado e oferece caminho para ajustar ou limpar os critérios.
4. **Decisão informada:** em `oportunidade.html`, uma vaga aberta apresenta a ação de candidatura. Uma vaga encerrada continua visível para consulta, mas informa o encerramento e bloqueia o envio de candidatura.

| Estado | Captura |
| --- | --- |
| Busca textual combinada com filtros, ordenação e chips ativos | ![Busca textual com filtros e chips ativos](capturas/01-busca-inicial.png) |
| Busca inicial sem filtros ativos | ![Busca inicial sem filtros ativos](capturas/14-busca-inicial-sem-filtros.png) |
| Busca sem resultados | ![Estado vazio da busca](capturas/02-busca-sem-resultados.png) |
| Detalhe de oportunidade aberta | ![Detalhes de oportunidade aberta](capturas/03-detalhe-aberto.png) |
| Detalhe encerrado com candidatura bloqueada | ![Detalhes de oportunidade encerrada](capturas/04-detalhe-encerrado.png) |

### 7.10.2 Professor/pesquisador — publicação e gerenciamento (F1)

1. **Acesso simulado:** em `login.html`, escolhe-se o perfil de professor/pesquisador. A simulação identifica o papel e retorna ao fluxo de publicação.
2. **Preenchimento acompanhado:** em `publicar.html`, o card de pré-visualização acompanha os dados preenchidos. Ao tentar publicar sem preencher os obrigatórios, o resumo de erros aponta os campos a corrigir; uma data final anterior à inicial também é rejeitada.
3. **Publicação e gestão:** após corrigir os dados, a confirmação de sucesso leva ao gerenciamento em `painel.html`. Ali o responsável pode editar a oportunidade, encerrá-la antes do prazo ou reativá-la informando uma nova data final.

| Estado | Captura |
| --- | --- |
| Login simulado como professor | ![Login simulado com perfis de professor](capturas/05-login-professor.png) |
| Formulário e pré-visualização em tempo real | ![Formulário preenchido e pré-visualização](capturas/06-formulario-e-previa.png) |
| Resumo de erros ao publicar com campos vazios | ![Resumo de erros com campos vazios](capturas/07-erros-validacao.png) |
| Validação de data final anterior ao início | ![Erro ao informar término anterior ao início](capturas/15-data-final-anterior.png) |
| Publicação concluída e painel de gerenciamento | ![Oportunidade publicada no painel de gerenciamento](capturas/08-publicacao-no-painel.png) |
| Modal de reativação com nova data | ![Modal de reativação de inscrições](capturas/09-modal-reativacao.png) |

### 7.10.3 Jornada completa de candidatura e acompanhamento

1. **Envio pelo estudante:** a partir do detalhe de uma oportunidade aberta, o estudante abre o modal, escreve a mensagem de apresentação e confirma a candidatura.
2. **Acompanhamento:** em `candidaturas.html`, acompanha as etapas da seleção, as mensagens do responsável e o histórico registrado na plataforma.
3. **Avaliação pelo responsável:** em `candidatos.html`, o professor vê os inscritos e atualiza a situação com uma mensagem que passa a integrar o acompanhamento do estudante.
4. **Demonstração de prazos:** a ferramenta de simulação de data no rodapé permite avançar ou retroceder a data de referência e observar oportunidades abrindo ou encerrando automaticamente.

| Estado | Captura |
| --- | --- |
| Modal para enviar candidatura | ![Modal de envio de candidatura](capturas/10-modal-candidatura.png) |
| Etapas, mensagens e histórico do estudante | ![Acompanhamento de candidaturas do estudante](capturas/11-acompanhamento-estudante.png) |
| Avaliação de inscritos pelo professor | ![Lista de candidatos para avaliação](capturas/12-avaliacao-candidatos.png) |
| Modal de atualização da situação com mensagem ao estudante | ![Modal do professor para atualizar a situação e escrever uma mensagem](capturas/16-modal-atualizacao-candidatura.png) |
| Simulador de data no rodapé | ![Ferramenta de simulação da data de referência](capturas/13-simulador-data.png) |
