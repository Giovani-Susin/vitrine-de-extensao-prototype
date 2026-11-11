# Vitrine de Extensão — protótipo de alta fidelidade

Protótipo navegável do trabalho prático de **Engenharia de Software (INF01127 · UFRGS)**.
Escopo: tornar a extensão universitária mais visível e acessível.

Funcionalidades demonstradas:

| Funcionalidade | Página | Requisitos da etapa 1 |
| --- | --- | --- |
| Buscar e filtrar oportunidades | `index.html` | RF-B1 a RF-B4, RNFs de usabilidade, confiabilidade e responsividade |
| Ver detalhes da oportunidade | `oportunidade.html` | RF-B5, fluxo "inscrições encerradas" |
| Publicar / editar oportunidade | `publicar.html` | RF-P1, RF-P2, US1 |
| Encerrar e reativar inscrições | `painel.html` | RF-P3, RF-P4 |
| Candidatar-se (referência da aula) | `oportunidade.html` | situação-limite do prazo expirando |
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

### Roteiro rápido de demonstração

1. Na busca, digite "museu", depois filtre por área **Cultura** e remova os filtros pelos chips.
2. Busque um termo sem resultado ("xyz") para ver o estado vazio.
3. Clique em **Entrar** → escolha uma professora → **+ Publicar oportunidade**.
4. Envie o formulário vazio (resumo de erros) e depois com término antes do início
   ("A data de início não pode ser após a data de término.").
5. Publique com início = término (situação-limite: 1 dia de inscrições).
6. Em **Minhas oportunidades**, encerre e reative uma oportunidade. Entre como **Profa. Marina Costa**,
   abra **Candidatos** de "Oficinas de programação" e mude a situação de alguém, escrevendo uma mensagem.
7. Saia e entre como **Ana Souza** (estudante). O menu **Minhas candidaturas** mostra um contador de novidades;
   lá aparecem as etapas, a mensagem do responsável e o histórico. Candidate-se a outra oportunidade
   aberta e desista de uma candidatura.
8. No rodapé, em **Ferramentas de demonstração**, mude a data de referência para
   ver oportunidades encerrarem sozinhas. **Restaurar dados de exemplo** volta ao estado inicial.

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
