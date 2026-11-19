# 7. Arquitetura e design — Vitrine de Extensão

**Disciplina:** INF01127 Engenharia de Software · **Etapa 2**
**Escopo:** tornar a extensão universitária mais visível e acessível.
**Funcionalidades cobertas:** (F1) Publicar oportunidade de extensão · (F2) Buscar e filtrar oportunidades · e a funcionalidade de referência da aula, Candidatar-se.

> Os diagramas estão em Mermaid. Eles aparecem renderizados no GitHub, no VS Code (extensão "Markdown Preview Mermaid") ou em https://mermaid.live, de onde podem ser exportados como imagem para o relatório.

---

## 7.1 Visão geral e direcionadores

A arquitetura parte dos requisitos da etapa 1. Os pontos que mais pesaram nas decisões foram:

| Direcionador | Origem (etapa 1) | Consequência na arquitetura |
| --- | --- | --- |
| Consulta pública, sem login | RF-B1, caso de uso "Buscar e filtrar" | Endpoints de leitura abertos; escrita protegida por autenticação |
| Somente o autor publica/edita | RF-P1, RF-P3 | Autorização por dono do recurso no servidor, não só na tela |
| Encerramento automático pelo prazo | RF-P4 (defeito do Mural de Bolsas) | Situação calculada a partir das datas, nunca guardada como texto fixo |
| Filtros que não "quebram" | RNF de confiabilidade (defeito da PROEX UFMG) | Estado da busca serializado na URL; cada consulta é independente e idempotente |
| Resposta em menos de 2 s | RNF de desempenho | Índices e busca textual no banco; paginação |
| Funcionar no celular | RNF de compatibilidade | Front-end responsivo, mobile-first nos componentes críticos |
| Escopo de MVP | Enunciado (versão intermediária) | Monólito modular em camadas, sem microsserviços |

Estilo escolhido: **aplicação web em camadas (monólito modular)** com front-end separado consumindo uma **API REST**. As camadas seguem o diagrama de pacotes da etapa 1 (`apresentacao → controle → dominio ← persistencia`).

## 7.2 Componentes e responsabilidades

```mermaid
flowchart LR
  subgraph Navegador
    UI["Front-end web<br/>(HTML/CSS/JS responsivo)"]
  end
  subgraph Servidor["Servidor de aplicação (monólito modular)"]
    API["API REST<br/>(camada de controle)"]
    AUTH["Módulo de autenticação<br/>e autorização"]
    PUB["Serviço de Publicação<br/>(ControladorPublicacao)"]
    BUS["Serviço de Busca<br/>(ControladorBusca)"]
    CAND["Serviço de Candidatura"]
    DOM["Domínio<br/>Oportunidade, FiltroOportunidade,<br/>Responsavel, Candidatura"]
    REPO["Repositórios<br/>(RepositorioOportunidade,<br/>RepositorioCandidatura)"]
  end
  DB[("PostgreSQL")]
  SSO["Login institucional<br/>(SSO da universidade)"]
  MAIL["Serviço de e-mail<br/>(opcional: só um aviso)"]

  UI -- "HTTPS / JSON" --> API
  API --> AUTH
  AUTH -. "OIDC / SAML" .-> SSO
  API --> PUB & BUS & CAND
  PUB & BUS & CAND --> DOM
  PUB & BUS & CAND --> REPO
  REPO --> DB
  CAND -. "evento: situação alterada (aviso opcional)" .-> MAIL
```

| Componente | Responsabilidade | Não faz |
| --- | --- | --- |
| **Front-end web** (`TelaBusca`, `TelaPublicacao`, painel, `TelaCandidaturas`, `TelaCandidatos`) | Mostrar cards, filtros, formulários, mensagens de erro e estados vazios; validar no cliente para dar feedback rápido | Não é a última barreira de validação nem de permissão |
| **API REST** | Receber requisições, converter JSON ↔ objetos, chamar serviços, devolver códigos HTTP corretos | Não contém regra de negócio |
| **Autenticação/autorização** | Validar a sessão vinda do SSO, identificar perfil (estudante, professor/pesquisador) e verificar se o usuário é dono da oportunidade | Não guarda senha (delegado ao SSO) |
| **Serviço de Publicação** | Criar, editar, encerrar e reativar oportunidades | Não decide a situação "à mão": usa as regras do domínio |
| **Serviço de Busca** | Montar a consulta a partir do `FiltroOportunidade`, ordenar e paginar | Não devolve oportunidades não publicadas |
| **Serviço de Candidatura** | Registrar candidatura revalidando o prazo no envio; registrar cada mudança de situação com a mensagem do responsável; listar as candidaturas do estudante e marcar novidades como lidas | Não decide quem é selecionado (decisão do responsável); não depende do e-mail para o estudante saber o resultado |
| **Domínio** | Regras: validação dos campos, cálculo da situação, filtro e ordenação | Não conhece HTTP nem SQL |
| **Repositórios** | Persistir e consultar entidades | Não aplica regra de negócio |

## 7.3 Visão lógica (pacotes e classes)

Refinamento do diagrama de pacotes e de classes da etapa 1. As mudanças em relação à etapa 1 estão marcadas com ★ e justificadas em 7.7.

```mermaid
classDiagram
  direction LR
  class Responsavel {
    -id: int
    -nome: String
    -email: String
    -unidade: String ★
  }
  class Estudante {
    -id: int
    -nome: String
    -email: String
    -curso: String
  }
  class Oportunidade {
    -id: int
    -titulo: String
    -descricao: String
    -requisitos: String ★
    -area: AreaTematica
    -turnos: List~Turno~ ★
    -modalidade: Modalidade ★
    -cargaHorariaSemanal: int ★
    -vagas: int ★
    -remuneracao: decimal
    -inicioInscricoes: Date
    -fimInscricoes: Date
    -publicada: boolean
    -encerradaManualmente: boolean ★
    -dataEncerramento: Date ★
    -criadaEm: DateTime ★
    +validar(): ListaDeErros
    +situacao(hoje): Situacao ★
    +aceitaCandidaturas(hoje): boolean
    +encerrar(hoje) ★
    +reativar(novoFim, hoje) ★
  }
  class FiltroOportunidade {
    -termo: String
    -situacao: FiltroSituacao ★
    -areas: List~AreaTematica~
    -turnos: List~Turno~
    -modalidades: List~Modalidade~ ★
    -remuneracao: FiltroRemuneracao ★
    -bolsaMinima: decimal ★
    -cargaMaxima: int ★
    -ordem: Ordenacao ★
    +corresponde(op, hoje): boolean
  }
  class Candidatura {
    -id: int
    -mensagem: String
    -criadaEm: DateTime
    -situacao: SituacaoCandidatura ★
    -naoLida: boolean ★
    +atualizar(nova, nota, responsavel) ★
    +desistir(motivo) ★
  }
  class RegistroSituacao {
    -situacao: SituacaoCandidatura
    -data: Date
    -autor: Autor
    -nota: String
  }
  class SituacaoCandidatura {
    <<enumeration>>
    ENVIADA
    EM_ANALISE
    ENTREVISTA
    SELECIONADA
    NAO_SELECIONADA
    DESISTENCIA
  }
  class Situacao {
    <<enumeration>>
    EM_BREVE
    ABERTA
    ENCERRADA
  }
  Responsavel "1" -- "0..*" Oportunidade : publica
  Estudante "1" -- "0..*" Candidatura : envia
  Oportunidade "1" -- "0..*" Candidatura : recebe
  Candidatura "1" *-- "1..*" RegistroSituacao : histórico ★
  Candidatura ..> SituacaoCandidatura
  Oportunidade ..> Situacao
  FiltroOportunidade ..> Oportunidade : avalia
```

```mermaid
flowchart TB
  subgraph apresentacao
    TB[TelaBusca] --- TD[TelaDetalhe] --- TP[TelaPublicacao] --- TPa[TelaPainel]
    TCa[TelaCandidaturas] --- TCo[TelaCandidatos]
  end
  subgraph controle
    CB[ControladorBusca] --- CP[ControladorPublicacao] --- CC[ControladorCandidatura]
  end
  subgraph dominio
    O[Oportunidade] --- F[FiltroOportunidade] --- R[Responsavel] --- C[Candidatura]
  end
  subgraph persistencia
    RO[RepositorioOportunidade] --- RC[RepositorioCandidatura]
  end
  apresentacao --> controle --> dominio
  controle --> persistencia --> dominio
```

## 7.4 Situação da oportunidade (máquina de estados)

Este diagrama resolve o requisito RF-P4 e a regra de encerrar/reativar (RF-P3). A situação **não é gravada**: ela é calculada a cada leitura a partir de `inicioInscricoes`, `fimInscricoes`, `encerradaManualmente` e da data atual.

```mermaid
stateDiagram-v2
  [*] --> EmBreve: publicar [hoje < início]
  [*] --> Aberta: publicar [início ≤ hoje ≤ término]
  EmBreve --> Aberta: chega a data de início
  Aberta --> Encerrada: hoje > término (automático)
  Aberta --> Encerrada: autor encerra antecipadamente
  EmBreve --> Encerrada: autor encerra antecipadamente
  Encerrada --> Aberta: autor reativa com novo término ≥ hoje
  Encerrada --> [*]
```

Regras derivadas:

- `situacao(hoje)`: se `encerradaManualmente` → ENCERRADA; senão se `hoje < inicio` → EM_BREVE; senão se `hoje > fim` → ENCERRADA; senão ABERTA.
- O término é **inclusivo**: no dia do término as inscrições ainda estão abertas ("Último dia de inscrições").
- Reativar exige nova data de término ≥ hoje. Sem isso a oportunidade voltaria a encerrar sozinha no mesmo instante.
- Candidatura só é aceita se `situacao(agora) = ABERTA`, verificado **no servidor no momento do envio**.

### 7.4.1 Acompanhamento da candidatura (máquina de estados)

O grupo definiu que o estudante deve acompanhar a seleção **pela própria plataforma**, sem depender do e-mail institucional. Por isso a candidatura tem uma situação **gravada** (diferente da oportunidade, aqui quem decide é uma pessoa) e um histórico com data, autor e mensagem de cada passo.

```mermaid
stateDiagram-v2
  [*] --> Enviada: estudante se candidata (prazo aberto)
  Enviada --> EmAnalise: responsável inicia a análise
  Enviada --> Entrevista: responsável agenda entrevista
  EmAnalise --> Entrevista: responsável agenda entrevista
  Enviada --> Selecionada
  EmAnalise --> Selecionada
  Entrevista --> Selecionada: há vaga livre
  Enviada --> NaoSelecionada
  EmAnalise --> NaoSelecionada
  Entrevista --> NaoSelecionada
  Enviada --> Desistencia: estudante desiste
  EmAnalise --> Desistencia: estudante desiste
  Entrevista --> Desistencia: estudante desiste
  Selecionada --> [*]
  NaoSelecionada --> [*]
  Desistencia --> [*]
```

Regras derivadas:

- Só o responsável pela oportunidade muda a situação; só o próprio estudante desiste. Situações finais (Selecionada, Não selecionada, Desistência) não mudam mais.
- "Entrevista agendada" exige mensagem com data, horário e local; "Selecionada" exige mensagem com os próximos passos. Assim a informação que antes iria por e-mail fica registrada na plataforma.
- Não é possível selecionar mais estudantes do que o número de vagas.
- Cada mudança feita pelo responsável marca a candidatura como **não lida**; o menu "Minhas candidaturas" mostra um contador até o estudante abrir a página. Um e-mail pode ser enviado como **aviso opcional** ("há uma atualização"), mas o conteúdo fica na plataforma.

## 7.5 Comunicação: API REST

| Método e rota | Uso | Autenticação | Respostas principais |
| --- | --- | --- | --- |
| `GET /api/oportunidades?q=&situacao=&area=&turno=&modalidade=&remuneracao=&bolsaMin=&cargaMax=&ordem=&pagina=` | Buscar e filtrar (F2) | Pública | 200 com `{itens, total, pagina}` |
| `GET /api/oportunidades/{id}` | Detalhes | Pública | 200; 404 se não existe ou não publicada |
| `POST /api/oportunidades` | Publicar (F1) | Professor/pesquisador | 201 com `Location`; 422 com `{erros: {campo: mensagem}}` |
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

Exemplo de erro de validação (mesmas mensagens dos critérios de aceitação da US1):

```json
HTTP/1.1 422 Unprocessable Entity
{
  "erros": {
    "fimInscricoes": "A data de início não pode ser após a data de término.",
    "titulo": "Informe o título da oportunidade."
  }
}
```

Sequência de publicação com validação nas duas pontas:

```mermaid
sequenceDiagram
  actor P as Professor
  participant T as TelaPublicacao
  participant A as API / ControladorPublicacao
  participant D as Oportunidade (domínio)
  participant R as RepositorioOportunidade
  P->>T: preencher formulário e clicar Publicar
  T->>T: validar no cliente (feedback imediato)
  alt há erros no cliente
    T-->>P: resumo de erros + mensagem em cada campo
  else dados ok
    T->>A: POST /api/oportunidades
    A->>A: autenticar e verificar perfil
    A->>D: new Oportunidade(dados, responsavel).validar()
    alt erros de regra
      A-->>T: 422 {erros}
      T-->>P: mostra erros (nada é salvo)
    else válido
      A->>R: salvar(oportunidade)
      R-->>A: id
      A-->>T: 201 Created
      T-->>P: abre a página da oportunidade publicada
    end
  end
```

## 7.6 Persistência e dados

Banco relacional (**PostgreSQL**): os dados são estruturados, há relações claras (responsável → oportunidades → candidaturas) e precisamos de restrições de integridade.

```mermaid
erDiagram
  USUARIO ||--o{ OPORTUNIDADE : publica
  USUARIO ||--o{ CANDIDATURA : envia
  OPORTUNIDADE ||--o{ CANDIDATURA : recebe
  CANDIDATURA ||--|{ HISTORICO_CANDIDATURA : registra
  USUARIO {
    int id PK
    string nome
    string email UK
    string perfil "ESTUDANTE | RESPONSAVEL"
    string unidade_ou_curso
  }
  OPORTUNIDADE {
    int id PK
    int responsavel_id FK
    string titulo "<= 120"
    text descricao
    text requisitos
    string area
    string turnos "MANHA, TARDE, NOITE (1 ou mais)"
    string modalidade
    int carga_horaria_semanal "1..40"
    int vagas "1..100"
    numeric remuneracao "0 = voluntaria"
    date inicio_inscricoes
    date fim_inscricoes "CHECK fim >= inicio"
    bool publicada
    bool encerrada_manualmente
    date data_encerramento
    timestamp criada_em
    tsvector busca "titulo + descricao"
  }
  CANDIDATURA {
    int id PK
    int oportunidade_id FK
    int estudante_id FK
    text mensagem
    string situacao
    bool nao_lida
    timestamp criada_em
  }
  HISTORICO_CANDIDATURA {
    int id PK
    int candidatura_id FK
    string situacao
    string autor "ESTUDANTE | RESPONSAVEL"
    text nota "<= 600"
    timestamp registrado_em
  }
```

Decisões de dados:

- `CHECK (fim_inscricoes >= inicio_inscricoes)` no banco repete a regra de RF-P2 como última linha de defesa.
- `UNIQUE (oportunidade_id, estudante_id)` em CANDIDATURA impede candidatura duplicada mesmo com dois cliques simultâneos.
- Busca textual com `tsvector` em português + `unaccent` e índice GIN: "saude" encontra "Saúde". Índices B-tree em `area`, `turnos`, `fim_inscricoes` atendem os filtros dentro dos 2 s.
- Datas de inscrição são `date` (sem hora) no fuso `America/Sao_Paulo`, para "encerrar no fim do dia" ser inequívoco.

## 7.7 Decisões técnicas (registro de decisões)

| # | Decisão | Alternativas consideradas | Por quê |
| --- | --- | --- | --- |
| D1 | Monólito modular em camadas | Microsserviços; serverless | Escopo pequeno, uma equipe, deploy simples. As camadas já isolam as responsabilidades e permitem extrair serviços depois. |
| D2 | Situação **calculada** a partir das datas | Coluna `status` atualizada por tarefa agendada (cron) | Não depende de um job rodar: se o cron falha, vagas antigas continuam "abertas" (exatamente o defeito do Mural de Bolsas). |
| D3 | `encerradaManualmente` + `dataEncerramento` em vez de mexer em `fimInscricoes` | Antecipar `fimInscricoes` para hoje | Preserva o prazo original para histórico e permite reativar sabendo o que foi planejado. |
| D4 | Estado da busca na URL (query string) | Estado só em memória na página | Links compartilháveis, botão "voltar" funciona e cada combinação de filtros é uma consulta independente, o que evita o "travamento" observado na PROEX UFMG. |
| D5 | Filtros de situação (flags) separados da ordenação | Situação dentro do menu "Ordenar" | RNF de usabilidade e defeito observado na PROEX UFMG. |
| D6 | Validação no cliente **e** no servidor, com as mesmas mensagens | Só no cliente | Cliente dá feedback rápido; servidor garante a regra contra requisições diretas. |
| D7 | Leitura pública, escrita autenticada via SSO institucional | Cadastro próprio com senha | RF-B1 pede acesso sem login; o SSO evita guardar senhas e já identifica vínculo e perfil. |
| D8 | Candidatura revalida o prazo no envio | Confiar no botão desabilitado | Cobre o caso-limite da etapa 1 (prazo acaba enquanto o aluno lê a página). |
| D9 | Novos campos no domínio (★ em 7.3) | Manter a classe da etapa 1 | RF-P1 já pedia modalidade e carga horária e chamava de "requisitos" o que a classe chamava de `restricoes` (renomeado); RF-P3 pedia encerrar/reativar e o `publicada: boolean` não representava isso. A carga horária é o dado que liga a solução ao problema (horas de extensão para formar). |
| D11 | Acompanhamento da candidatura **dentro da plataforma** (situação + histórico + mensagens) | Responsável responde por e-mail institucional | Decisão do grupo: o estudante não deve depender do e-mail para saber se avançou na seleção. Tudo fica registrado e visível nos dois lados; o e-mail vira só um aviso opcional. |
| D12 | Carga horária **semanal** e turnos combinados, no formato do Mural de Bolsas | Carga total e um único turno | É como as vagas da UFRGS já são anunciadas ("20h, manhã/tarde, R$ 700,00"); evita conversão mental para o estudante. |
| D10 | Protótipo usa `localStorage` atrás de um repositório com a mesma interface da API | Protótipo só com telas estáticas | Permite demonstrar regras reais (validação, encerramento automático, candidatura) sem servidor; trocar por `fetch` não muda as telas. |
| D13 | Dez áreas temáticas definidas pelo grupo, valor mínimo da bolsa e limite de horas semanais nos filtros | Áreas da Política Nacional de Extensão; filtro só "com bolsa / voluntária" | Ajuste após o retorno da professora: as áreas ficam próximas dos cursos, e o estudante filtra pela bolsa de que precisa e pelo tempo de que dispõe. |

Tecnologias sugeridas para a versão real (não implementadas nesta etapa): front-end em HTML/CSS/JS (ou React, se crescer), back-end em Java/Spring Boot ou Node/Express, PostgreSQL, deploy em contêiner na infraestrutura da universidade.

## 7.8 Qualidade e requisitos não funcionais

| RNF | Como a arquitetura atende | Como verificar |
| --- | --- | --- |
| Desempenho < 2 s | Índices GIN/B-tree, paginação de 20 cards, resposta só com campos do card | Teste de carga com 5.000 oportunidades; medir p95 de `GET /api/oportunidades` |
| Confiabilidade dos filtros | Consulta sem estado, parâmetros validados com lista de valores permitidos | Teste automatizado combinando filtros, trocando ordenação e limpando |
| Usabilidade | Flags em painel lateral; ordenação em controle separado; chips removíveis; estado vazio com ação | Teste com 5 estudantes (tarefa: achar vaga de Educação à noite) |
| Responsividade | Grade de cards fluida; filtros viram gaveta abaixo de 860 px; tabela vira cartões | Verificação em 375 px, 768 px e 1366 px |
| Segurança | HTTPS; autorização por dono; saída sempre escapada (evita XSS nas descrições); proteção CSRF | Testes de 403 ao editar oportunidade de outro professor |
| Acessibilidade | HTML semântico, rótulos em todos os campos, `aria-invalid`, resumo de erros com links, foco visível, contraste AA | Navegação só por teclado e leitor de tela |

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
