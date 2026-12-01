# Vitrine de Extensão — protótipo de alta fidelidade

Protótipo navegável do trabalho prático de **Engenharia de Software (INF01127 · UFRGS)**.
Escopo: tornar a extensão universitária mais visível e acessível.

Funcionalidades demonstradas (identificadores dos requisitos da versão final do relatório):

| Funcionalidade | Página | Requisitos |
| --- | --- | --- |
| Buscar e filtrar oportunidades | `index.html` | RF-B1 a RF-B5, RNF-1 (paginação de 20), RNF-2, RNF-3, RNF-4 |
| Ver detalhes da oportunidade | `oportunidade.html` | RF-B6; encerradas continuam visíveis, sem candidatura |
| Publicar / editar oportunidade | `publicar.html` | RF-P1 a RF-P4, User Story 1 |
| Encerrar e reativar inscrições | `painel.html` | RF-P5, RF-P6 |
| Situação calculada pelas datas | todas | RF-P7 (sem rotina agendada) |
| Candidatar-se (referência da aula) | `oportunidade.html` | situação-limite do prazo que termina com a página aberta |
| Acompanhar candidaturas (estudante) | `candidaturas.html` | etapas da seleção e mensagens do responsável, sem depender do e-mail |
| Analisar candidatos (professor) | `candidatos.html` | mudar a situação e deixar mensagem ao estudante; limite de vagas |
| Login simulado | `login.html` | pré-condição "usuário autenticado" |

Os exemplos seguem o formato do Mural de Bolsas da UFRGS (horas semanais, turnos como
"manhã/tarde", "R$ 700,00" ou "Voluntária"). As unidades são da UFRGS; projetos e pessoas são fictícios.

## Como executar

Não há build nem dependências. Abra `index.html` no navegador, ou sirva a pasta:

```bash
python -m http.server 8000
```

e acesse `http://localhost:8000`. Os dados ficam no `localStorage` do navegador.

## Testes

Os casos de teste do relatório (CT-P01 a CT-P11 e CT-B01 a CT-B11) estão em `testes/` e
rodam sobre as regras do protótipo (`js/shared/dominio.js` e `js/shared/repositorio.js`),
sem navegador e sem dependências, com o executor de testes do Node.js (versão 20 ou superior):

```bash
npm test
```

Os testes que dependem da tela (confirmação ao cancelar, aviso de busca sem resultados,
layout em telas estreitas) são verificados manualmente no protótipo.

## Organização do código

Regras seguidas: uma página por arquivo HTML, nenhum CSS ou JS inline,
um CSS e um JS por página, um CSS global e JS compartilhado para funções reutilizadas.

```
index.html, oportunidade.html, publicar.html, painel.html, candidatos.html,
candidaturas.html, login.html
css/
  global.css            tokens de design e componentes comuns
  <pagina>.css          estilos exclusivos de cada página
js/
  <pagina>.js           apresentação + controle de cada página
  shared/
    util.js             datas, texto, armazenamento, toasts, diálogo de confirmação
    dominio.js          regras de negócio (status, validação, filtro, ordenação)
    repositorio.js      persistência simulada (mesma interface de uma API REST)
    sessao.js           login simulado e proteção de páginas
    componentes.js      card de oportunidade, selos, etiquetas e histórico da candidatura
    layout.js           cabeçalho, rodapé e ferramentas de demonstração
```

As camadas espelham o diagrama de pacotes da etapa 1:
`apresentacao` (HTML/CSS + `js/<pagina>.js`) → `controle` (`js/<pagina>.js`) →
`dominio` (`dominio.js`) ← `persistencia` (`repositorio.js`).

Pessoas e projetos são fictícios; as unidades citadas são da UFRGS.

## Roteiro de demonstração

Execute o servidor local indicado acima, abra `http://localhost:8000` e percorra os três fluxos. O login é simulado; use o perfil indicado em cada etapa. Para dados limpos, remova os dados do site no navegador ou use um perfil novo. A simulação de data fica no rodapé das páginas.

### 1. Estudante — busca e filtragem (F2)

1. Em `index.html`, sem entrar, busque por um termo e combine-o com filtros laterais (por exemplo, área e turno). Escolha uma ordenação à parte.
2. Remova um chip e depois use **Limpar todos** para mostrar que os filtros podem ser revertidos; faça uma busca por um termo inexistente para exibir o estado vazio.
3. Abra uma oportunidade aberta e confira a ação de candidatura. Volte e abra uma oportunidade encerrada: os detalhes continuam disponíveis e a candidatura fica bloqueada.

### 2. Professor/pesquisador — publicação e gerenciamento (F1)

1. Acesse `login.html` e escolha o perfil de professor/pesquisador.
2. Em `publicar.html`, tente publicar com os campos obrigatórios vazios; mostre o resumo de erros. Depois informe uma data final anterior à data inicial e confira a validação.
3. Preencha os dados válidos e observe a pré-visualização do card mudar junto ao formulário. Publique e abra `painel.html`.
4. No painel, edite a oportunidade, encerre-a antecipadamente e use **Reativar** com uma nova data final.

### 3. Candidatura e acompanhamento — referência da aula + diferencial

1. Como estudante, abra uma oportunidade aberta e envie uma candidatura pelo modal.
2. Acesse `candidaturas.html` para acompanhar etapas, mensagens e histórico.
3. Entre como professor e abra `candidatos.html`. Atualize a situação de um inscrito e registre uma mensagem; retorne à visão do estudante para mostrar a atualização.
4. No rodapé, abra a ferramenta de simulação de data e escolha outra data de referência para demonstrar mudanças automáticas de prazo.

As capturas e a narrativa visual dessas jornadas estão em [Etapa 2, seção 7.10](Etapa2/07_Arquitetura_e_Design.md#710-jornada-do-usuário--fotos-do-protótipo).
