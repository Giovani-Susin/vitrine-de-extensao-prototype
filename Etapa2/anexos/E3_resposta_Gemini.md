\## 1. Análise Cruzada entre Artefatos (Contradições, Omissões e Ambiguidades)



\### Contradições



\*\*1.1. Visibilidade pública vs. acesso restrito a usuários cadastrados\*\*



\* \*\*Artefato:\*\* Critério de Aceitação 1 da User Story 1 vs. Requisito de Busca 1, Caso de Uso 2 e Diagrama de Atividades (Publicar).





\* \*\*Trecho:\*\* \*"então a oportunidade de extensão deve ser divulgada para todos os usuários cadastrados no sistema"\* (CA 1 da US 1) vs. \*"sem exigir autenticação prévia"\* (Req Busca 1 e UC 2) e \*"Disponibilizar a oportunidade para consulta pública"\* (Atividades – Publicar).





\* \*\*Tipo:\*\* Contradição.

\* \*\*Gravidade:\*\* Alta.

\* \*\*Sugestão concreta de correção:\*\* Alterar o CA 1 da US 1 para indicar que, após a publicação, a oportunidade fica disponível para consulta pública na listagem de oportunidades, sem exigir autenticação prévia.







\*\*1.2. Comportamento ao expirar o prazo: exibir como encerrada vs. proibir visualização\*\*



\* \*\*Artefato:\*\* Caso de Teste de Exceção (Busca e Filtro) vs. Requisito de Publicar 4, Caso de Uso 2, Atividades (Buscar) e Sequência (Buscar).





\* \*\*Trecho:\*\* \*"não deve mais ser permitido visualizar a bolsa e é informado que o prazo para inscrição expirou"\* (Teste de Exceção – Busca) vs. \*"o sistema exibe as oportunidades para consulta, identificando claramente que o prazo de inscrição já terminou e impedindo uma nova candidatura"\* (UC 2) e \*"Mostrar detalhes e indicar se as inscrições já encerraram"\* (Atividades – Buscar).





\* \*\*Tipo:\*\* Contradição.

\* \*\*Gravidade:\*\* Alta.

\* \*\*Sugestão concreta de correção:\*\* Ajustar o resultado esperado do Teste de Exceção de Busca para manter a visualização dos detalhes da oportunidade, exibindo o status "Encerrada" e bloqueando a ação de candidatura, alinhando-o ao Req Pub 4 e ao UC 2.







\*\*1.3. Filtro inexistente na especificação ("bolsas para PRAE")\*\*



\* \*\*Artefato:\*\* Caso de Teste de Sucesso (Busca e Filtro) vs. Requisito de Busca 2 e Diagrama de Classes (`FiltroOportunidade`).





\* \*\*Trecho:\*\* \*"escolhe filtro para apenas bolsas para PRAE. Resultado esperado: a filtragem é efetuada com sucesso e são exibidos somente bolsas PRAE"\* (Teste de Sucesso – Busca) vs. filtros especificados \*"área do conhecimento, turno, aberto/encerrado, remuneração"\* (Req Busca 2).





\* \*\*Tipo:\*\* Contradição.

\* \*\*Gravidade:\*\* Alta.

\* \*\*Sugestão concreta de correção:\*\* Substituir o critério do teste por uma combinação dos filtros efetivamente especificados no Req Busca 2 (por exemplo, área do conhecimento e/ou turno e/ou remuneração).







\*\*1.4. Campos da oportunidade divergentes entre Requisitos e Diagrama de Classes\*\*



\* \*\*Artefato:\*\* Requisito de Publicar 1 vs. Diagramas de Classes (`Oportunidade`).





\* \*\*Trecho:\*\* \*"título, descrição, requisitos, área de atuação, turno, modalidade, remuneração, carga horária estimada e datas de início e término das inscrições"\* (Req Pub 1) vs. atributos de `Oportunidade` (`id`, `titulo`, `descricao`, `restricoes`, `area`, `turno`, `remuneracao`, `inicioInscricoes`, `fimInscricoes`, `publicada`).





\* \*\*Tipo:\*\* Contradição (e omissão de atributos).

\* \*\*Gravidade:\*\* Alta.

\* \*\*Sugestão concreta de correção:\*\* Adicionar `modalidade` e `cargaHoraria` à classe `Oportunidade` (ou removê-los do Req Pub 1 caso não façam parte do escopo) e padronizar o nome `requisitos` ou `restricoes` em todos os artefatos.







\*\*1.5. Filtro `aberto/encerrado` ausente em `FiltroOportunidade\*\*`



\* \*\*Artefato:\*\* Requisito de Busca 2 vs. Diagrama de Classes (`FiltroOportunidade`).





\* \*\*Trecho:\*\* \*"múltiplos filtros (área do conhecimento, turno, aberto/encerrado, remuneração)"\* (Req Busca 2) vs. `FiltroOportunidade` contendo apenas `termo`, `area`, `turno` e `remuneracao`.





\* \*\*Tipo:\*\* Contradição (e omissão).

\* \*\*Gravidade:\*\* Alta.

\* \*\*Sugestão concreta de correção:\*\* Incluir o atributo de status (por exemplo, `status` ou `situacaoInscricao` representando abertas/encerradas/todas) na classe `FiltroOportunidade`.







\*\*1.6. Limpeza de filtros imediata vs. dependente do botão "Buscar"\*\*



\* \*\*Artefato:\*\* Requisito de Busca 3 vs. Diagrama de Atividades (Buscar).





\* \*\*Trecho:\*\* \*"limpar filtros aplicados individualmente ou todos de uma vez, retornando imediatamente à listagem padrão"\* (Req Busca 3) vs. fluxo \*"Informar ou limpar termo e filtros"\* seguido obrigatoriamente por \*"Clicar em 'Buscar'"\* (Atividades – Buscar).





\* \*\*Tipo:\*\* Contradição.

\* \*\*Gravidade:\*\* Média.

\* \*\*Sugestão concreta de correção:\*\* No Diagrama de Atividades de Buscar, separar a ação de "Limpar filtros" para que redirecione diretamente à consulta/exibição da listagem padrão sem exigir clique em "Buscar", ou revisar a palavra "imediatamente" no Req Busca 3.







\*\*1.7. Listagem padrão: apenas oportunidades abertas vs. todas as publicadas\*\*



\* \*\*Artefato:\*\* Requisito de Busca 1 vs. Caso de Uso 2, Atividades (Buscar) e Diagrama de Classes (`RepositorioOportunidade`).





\* \*\*Trecho:\*\* \*"exibir as oportunidades de extensão abertas em formato de 'cards' resumidos"\* (Req Busca 1) vs. \*"Consultar oportunidades publicadas"\* e `buscarPublicadas(filtro)` sem distinção explícita de filtro padrão para abertas.





\* \*\*Tipo:\*\* Contradição / Ambiguidade.

\* \*\*Gravidade:\*\* Média.

\* \*\*Sugestão concreta de correção:\*\* Explicitar no UC 2, nos diagramas de Busca e no comportamento de `buscarPublicadas(filtro)` que a listagem padrão exibe apenas oportunidades publicadas com inscrições abertas, exibindo encerradas apenas quando o filtro `aberto/encerrado` for ajustado.







\---



\### Omissões



\*\*1.8. Requisito de Publicar 3 (editar, encerrar antecipadamente e reativar) sem cobertura nos demais artefatos\*\*



\* \*\*Artefato:\*\* Requisitos (Publicar 3) vs. User Story 1, Critérios de Aceitação, UC 1, Diagramas UML e Testes.





\* \*\*Trecho:\*\* \*"O sistema deve permitir que o professor autor edite dados da oportunidade, encerre inscrições antecipadamente ou reative uma vaga já terminada."\*.





\* \*\*Tipo:\*\* Omissão.

\* \*\*Gravidade:\*\* Alta.

\* \*\*Sugestão concreta de correção:\*\* Decidir o escopo do requisito: (a) se ficar no escopo, estender a US 1 (ou criar critérios/fluxos/casos de uso/métodos em `Oportunidade` e `ControladorPublicacao` e testes correspondentes); ou (b) se o escopo da funcionalidade for estritamente publicar, remover o Req Pub 3 para manter a cadeia de artefatos coerente.







\*\*1.9. Requisito de Publicar 4 (encerramento automático por data) não refletido em User Stories, UC 1 e Testes de Publicação\*\*



\* \*\*Artefato:\*\* Requisitos (Publicar 4) vs. US 1, Critérios de Aceitação, UC 1 e Diagramas de Sequência.





\* \*\*Trecho:\*\* \*"O sistema deve alterar automaticamente o status de uma oportunidade para 'Encerrada' assim que a data de término de inscrição for ultrapassada, bloqueando novas candidaturas"\*.





\* \*\*Tipo:\*\* Omissão.

\* \*\*Gravidade:\*\* Média.

\* \*\*Sugestão concreta de correção:\*\* Incluir um critério de aceitação verificando o comportamento após ultrapassar `fimInscricoes` e refletir a invocação de `inscricoesEncerradas(hoje)` (já presente na classe `Oportunidade`) no Diagrama de Sequência de Busca.







\*\*1.10. Lacunas nos Critérios de Aceitação da User Story 2 frente aos Requisitos de Busca\*\*



\* \*\*Artefato:\*\* Critérios de Aceitação da User Story 2 vs. Requisitos de Busca 1, 2, 3 e 5.





\* \*\*Trecho:\*\* Os CAs da US 2 cobrem apenas busca textual com resultado, busca textual sem resultado e filtro sem texto.





\* \*\*Tipo:\*\* Omissão.

\* \*\*Gravidade:\*\* Média.

\* \*\*Sugestão concreta de correção:\*\* Adicionar critérios de aceitação em Gherkin para: (i) combinação de busca textual com múltiplos filtros (Req Busca 2); (ii) limpeza individual e total de filtros (Req Busca 3); e (iii) seleção de um card para visualizar todas as informações da vaga (Req Busca 5).







\*\*1.11. Busca textual omitida no Fluxo Principal do Caso de Uso 2\*\*



\* \*\*Artefato:\*\* Especificação do Caso de Uso 2 (Fluxo Principal) vs. Requisito de Busca 2, US 2 e Atividades (Buscar).





\* \*\*Trecho:\*\* \*"Depois, o aluno seleciona o filtro com as opções que ele quer, como turno ou área do conhecimento."\*.





\* \*\*Tipo:\*\* Omissão.

\* \*\*Gravidade:\*\* Média.

\* \*\*Sugestão concreta de correção:\*\* Inserir no fluxo principal do UC 2 que o aluno pode digitar palavras-chave no campo de busca (pesquisando em título e descrição) e/ou selecionar os filtros desejados.







\*\*1.12. "Filtros de ordenação" citados em Requisito Não Funcional sem existir nos Requisitos Funcionais\*\*



\* \*\*Artefato:\*\* Requisitos Não Funcionais (Usabilidade) vs. Requisitos Funcionais, UC 2 e Diagramas.





\* \*\*Trecho:\*\* \*"Os filtros de flags (Ex.: candidaturas abertas) devem ser diferentes visualmente separados dos filtros de ordenação."\*.





\* \*\*Tipo:\*\* Omissão / Inconsistência.

\* \*\*Gravidade:\*\* Média.

\* \*\*Sugestão concreta de correção:\*\* Caso o sistema tenha ordenação, especificar qual ordenação existe nos Requisitos Funcionais de Busca e em `FiltroOportunidade`; caso não tenha ordenação no escopo, reescrever o RNF de Usabilidade para indicar apenas que o filtro de status (aberto/encerrado) deve ser exibido explicitamente como controle de filtro independente.







\*\*1.13. Lista de campos obrigatórios não definida em nenhum artefato\*\*



\* \*\*Artefato:\*\* Requisito de Publicar 2, Critérios de Aceitação 1 e 2 da US 1, UC 1 e Diagramas de Publicar.





\* \*\*Trecho:\*\* \*"impedir a publicação de oportunidades com campos obrigatórios vazios"\* / \*"preenchi todos os campos obrigatórios"\*.





\* \*\*Tipo:\*\* Omissão.

\* \*\*Gravidade:\*\* Alta.

\* \*\*Sugestão concreta de correção:\*\* Indicar explicitamente no Req Pub 1 quais dos campos listados são obrigatórios e quais são opcionais (por exemplo, esclarecer se `remuneração` e `requisitos` podem ficar vazios em vagas voluntárias ou sem pré-requisitos).







\*\*1.14. Verificação de autenticação ausente nos fluxos de Publicação\*\*



\* \*\*Artefato:\*\* Especificação do UC 1, Diagrama de Atividades (Publicar) e Diagrama de Sequência (Publicar) vs. Requisito de Publicar 1.





\* \*\*Trecho:\*\* \*"professores e pesquisadores autenticados"\* (Req Pub 1) vs. pré-condição \*"o publicador precisa possuir uma conta no sistema"\* (UC 1), sem verificação de sessão nos diagramas.





\* \*\*Tipo:\*\* Omissão / Ambiguidade.

\* \*\*Gravidade:\*\* Média.

\* \*\*Sugestão concreta de correção:\*\* Ajustar a pré-condição do UC 1 para \*"o professor/pesquisador está autenticado no sistema"\* e, no Diagrama de Sequência, explicitar que `responsavel` provém da sessão autenticada (ou mantê-lo como pré-condição documentada no topo do diagrama).







\---



\### Ambiguidades



\*\*1.15. Inconsistência terminológica entre "oportunidade de extensão", "atividade" e "bolsa"\*\*



\* \*\*Artefato:\*\* Requisitos, User Stories, Casos de Uso e Casos de Teste.





\* \*\*Trecho:\*\* \*"oportunidade de extensão"\* (Requisitos e UC), \*"atividade de extensão"\* (US 2) e \*"bolsa"\* (em todos os 6 Casos de Teste).





\* \*\*Tipo:\*\* Ambiguidade.

\* \*\*Gravidade:\*\* Média.

\* \*\*Sugestão concreta de correção:\*\* Padronizar o termo \*\*"oportunidade de extensão"\*\* em todos os artefatos, especialmente nos Casos de Teste, já que atividades de extensão também podem ser voluntárias (como observado no próprio benchmarking do Mural de Bolsas).







\*\*1.16. Termo "rótulos" sem definição prévia\*\*



\* \*\*Artefato:\*\* Critério de Aceitação 3 da User Story 2.





\* \*\*Trecho:\*\* \*"então a interface do sistema deve me mostrar todas as atividades que possuem rótulos correspondentes ao meu filtro."\*.





\* \*\*Tipo:\*\* Ambiguidade.

\* \*\*Gravidade:\*\* Baixa.

\* \*\*Sugestão concreta de correção:\*\* Substituir \*"rótulos correspondentes ao meu filtro"\* por \*"atributos/critérios correspondentes aos filtros selecionados (área do conhecimento, turno, status e remuneração)"\*.







\*\*1.17. Regra de datas iguais (`inicio == fim`) e granularidade de `Date` vs. expiração "na hora"\*\*



\* \*\*Artefato:\*\* Requisito de Publicar 2, CA 3 da US 1, Diagrama de Classes (`Oportunidade`) e Casos de Teste de Exceção.





\* \*\*Trecho:\*\* \*"data de término das inscrições anterior à data de início"\* (Req Pub 2), `inicioInscricoes: Date` e `fimInscricoes: Date`, \*"data de início igual a de término"\* (Teste Exceção Publicar) e \*"o prazo de inscrição da bolsa acaba na hora"\* (Teste Exceção Busca).





\* \*\*Tipo:\*\* Ambiguidade.

\* \*\*Gravidade:\*\* Média.

\* \*\*Sugestão concreta de correção:\*\* Definir explicitamente no Req Pub 2 e Req Pub 4 se datas iguais são válidas (`fimInscricoes >= inicioInscricoes`) e qual o critério de virada do prazo para o tipo `Date` (por exemplo, inscrições encerram ao final do dia de `fimInscricoes` ou exigem `DateTime`).







\*\*1.18. Tipo `remuneracao: decimal` ambíguo para vagas voluntárias e para filtros\*\*



\* \*\*Artefato:\*\* Diagramas de Classes (`Oportunidade` e `FiltroOportunidade`).





\* \*\*Trecho:\*\* `- remuneracao: decimal` em `Oportunidade` e em `FiltroOportunidade`.





\* \*\*Tipo:\*\* Ambiguidade.

\* \*\*Gravidade:\*\* Média.

\* \*\*Sugestão concreta de correção:\*\* Especificar como vagas voluntárias são representadas (ex.: `0.00` ou campo booleano/enum) e como o filtro de remuneração opera (ex.: valor mínimo, faixa ou remunerada/voluntária).







\*\*1.19. Pós-condição vaga no Caso de Uso 1 ("conforme seu período de inscrição")\*\*



\* \*\*Artefato:\*\* Especificação do Caso de Uso 1 vs. Teste de Sucesso (Publicar).





\* \*\*Trecho:\*\* \*"fica disponível para consulta pelos alunos, conforme seu período de inscrição"\* (UC 1) vs. \*"ela logo aparece para os alunos se candidatarem"\* (Teste de Sucesso – Publicar).





\* \*\*Tipo:\*\* Ambiguidade.

\* \*\*Gravidade:\*\* Baixa.

\* \*\*Sugestão concreta de correção:\*\* Esclarecer se uma oportunidade publicada com `inicioInscricoes` em data futura aparece imediatamente na listagem com indicação da data de abertura ou apenas quando a data de início é atingida.







\---



\## 2. Avaliação dos Diagramas UML (Correção e Nível de Detalhe)



Os cinco tipos mínimos de diagramas exigidos pelo enunciado (Casos de Uso, Atividades, Sequência, Classes e Pacotes) foram entregues. Contudo, há desvios de abstração e erros sintáticos/semânticos a corrigir:



\*\*2.1. Decomposição funcional excessiva no Diagrama de Casos de Uso (Publicar)\*\*



\* \*\*Artefato:\*\* Diagrama de Casos de Uso – Publicar uma oportunidade.





\* \*\*Trecho:\*\* Elipses `Informar dados da oportunidade`, `Validar dados da oportunidade`, `Verificar período de inscrição`, `Verificar campos obrigatórios`, `Cancelar publicação` e `Corrigir dados da oportunidade` ligadas a `Publicar oportunidade de extensão`.





\* \*\*Tipo:\*\* Erro de modelagem.

\* \*\*Gravidade:\*\* Alta.

\* \*\*Sugestão concreta de correção:\*\* Remover essas etapas internas do Diagrama de Casos de Uso — elas são passos do fluxo (que pertencem à especificação textual e ao Diagrama de Atividades), não casos de uso autônomos com valor de negócio. Manter `Publicar oportunidade de extensão` (e, caso Req Pub 3 permaneça no escopo, representar casos de uso reais como `Editar oportunidade`, `Encerrar inscrições` e `Reativar oportunidade`).







\*\*2.2. Erro de conexão no nó de decisão e ausência de loop no Diagrama de Atividades (Buscar)\*\*



\* \*\*Artefato:\*\* Diagrama de Atividades – Buscar e filtrar oportunidades.





\* \*\*Trecho:\*\* Seta `Não` saindo da linha de entrada (na raia `Sistema`) antes de entrar no losango `Ver detalhes?` (na raia `Aluno`); ausência de retorno para refazer/limpar busca após `Encontrou resultados? = Sim` ou após ver detalhes.





\* \*\*Tipo:\*\* Erro de modelagem.

\* \*\*Gravidade:\*\* Alta.

\* \*\*Sugestão concreta de correção:\*\* Conectar o ramo `\[Não]` diretamente a uma aresta de saída do losango `Ver detalhes?`; adicionar um caminho permitindo que o aluno altere/limpe filtros mesmo quando há resultados e que possa selecionar uma oportunidade já na listagem padrão inicial.







\*\*2.3. Fragmento `opt` fora do bloco `\[lista não vazia]` no Diagrama de Sequência (Buscar)\*\*



\* \*\*Artefato:\*\* Diagrama de Sequência – Buscar e filtrar oportunidades.





\* \*\*Trecho:\*\* Bloco `opt \[aluno seleciona uma oportunidade da lista]` posicionado abaixo e fora do bloco `alt` (`\[lista não vazia]` / `\[lista vazia]`).





\* \*\*Tipo:\*\* Erro de modelagem.

\* \*\*Gravidade:\*\* Alta.

\* \*\*Sugestão concreta de correção:\*\* Aninhar o fragmento `opt \[aluno seleciona uma oportunidade da lista]` \*\*dentro\*\* do operando `\[lista não vazia]` do fragmento `alt`, impedindo semanticamente que uma oportunidade seja selecionada quando a lista estiver vazia. Além disso, incluir a verificação de `inscricoesEncerradas(hoje)` em `Oportunidade` (ou deixar explícito como `ControladorBusca` determina a "situação das inscrições").







\*\*2.4. Barras de ativação contínuas e responsabilidade mal atribuída nos Diagramas de Sequência\*\*



\* \*\*Artefato:\*\* Diagramas de Sequência (Publicar e Buscar).





\* \*\*Trecho:\*\* Barra de ativação única e contínua em `tela: TelaPublicacao` (entre `abrirFormulario()` e `preencher dados`), em `o:Oportunidade` (desde `<<create>>` atravessando `validar()` até `publicar()`) e em `tela: TelaBusca`; retorno `retornar erros e manter dados` saindo de `ControladorPublicacao`.





\* \*\*Tipo:\*\* Erro de modelagem.

\* \*\*Gravidade:\*\* Média.

\* \*\*Sugestão concreta de correção:\*\* Encerrar a barra de ativação após cada retorno ao ator e criar barras distintas para cada chamada síncrona em `o:Oportunidade` (`validar()` e `publicar()`). Alterar o retorno do controlador para apenas `erros` (ou `ListaDeErros`), deixando "manter dados e destacar campos com erro" como responsabilidade da `TelaPublicacao`.







\*\*2.5. Parâmetros sem tipos, tipos não modelados e `RepositorioOportunidade` fragmentada nos Diagramas de Classes\*\*



\* \*\*Artefato:\*\* Diagramas de Classes (Publicar e Buscar).





\* \*\*Trecho:\*\* `+ publicar(dados, responsavel): Resultado`, `+ Oportunidade(dados, responsavel)`, `+ validar(): ListaDeErros`, `+ inscricoesEncerradas(hoje): boolean`, `+ salvar(oportunidade): int` (Publicar); `+ buscar(filtro): Lista<Oportunidade>`, `+ detalhar(id): Oportunidade`, `+ buscarPublicadas(filtro)`, `+ obterPublicada(id)` (Buscar).





\* \*\*Tipo:\*\* Erro de modelagem.

\* \*\*Gravidade:\*\* Média.

\* \*\*Sugestão concreta de correção:\*\* Declarar explicitamente os tipos de todos os parâmetros (ex.: `hoje: Date`, `id: int`, `filtro: FiltroOportunidade`, `oportunidade: Oportunidade`, `responsavel: Responsavel`), tipar ou remover tipos indefinidos (`dados`, `Resultado`, `ListaDeErros`), adicionar a dependência de `ControladorPublicacao` para `Responsavel`, e consolidar um único Diagrama de Classes do domínio (ou manter os mesmos métodos completos em `RepositorioOportunidade` em ambas as visões).







\*\*2.6. Dependência omitida no Diagrama de Pacotes e ausência das classes de Tela\*\*



\* \*\*Artefato:\*\* Diagrama de Pacotes vs. Diagramas de Sequência e Classes.





\* \*\*Trecho:\*\* `apresentacao` depende apenas de `controle` no Diagrama de Pacotes, mas `TelaPublicacao` e `TelaBusca` manipulam `responsavel`, `filtro` (`FiltroOportunidade`) e `Oportunidade` nos Diagramas de Sequência e não constam nos Diagramas de Classes.





\* \*\*Tipo:\*\* Erro de modelagem / Omissão.

\* \*\*Gravidade:\*\* Baixa.

\* \*\*Sugestão concreta de correção:\*\* Adicionar a dependência `apresentacao ---> dominio` no Diagrama de Pacotes (ou introduzir DTOs na camada `controle` caso queiram isolar `apresentacao` de `dominio`) e manter consistência sobre representar ou omitir a camada de visão nos Diagramas de Classes.







\*\*2.7. Ausência de breve justificativa da finalidade de cada diagrama\*\*



\* \*\*Artefato:\*\* Seções de UML vs. Enunciado (Seção 6).





\* \*\*Trecho:\*\* \*"Cada diagrama deve ter uma finalidade explicável. Modelar não é apenas desenhar; é pensar, discutir e validar."\* (Enunciado). Os diagramas no documento possuem apenas o título, sem texto breve explicando o foco e as decisões de modelagem.





\* \*\*Tipo:\*\* Omissão.

\* \*\*Gravidade:\*\* Baixa.

\* \*\*Sugestão concreta de correção:\*\* Adicionar 2 a 3 linhas antes de cada diagrama explicando qual decisão ou fluxo crítico ele valida.







\---



\## 3. Verificação de Rastreabilidade dos Casos de Teste



| Funcionalidade | Cenário | Deriva de requisito/critério? | Origem mapeada | Status / Problema principal |

| --- | --- | --- | --- | --- |

| Publicar



&#x20;| Sucesso



&#x20;| \*\*Sim\*\* | Req Pub 1, CA 1.1, UC 1



&#x20;| Falta especificar dados de entrada concretos; usa termo "bolsa".



&#x20;|

| Publicar



&#x20;| Erro/rejeição



&#x20;| \*\*Sim (parcial)\*\* | Req Pub 2, CA 1.3, UC 1



&#x20;| Não valida a mensagem exata do CA 1.3 nem preservação dos dados.



&#x20;|

| Publicar



&#x20;| Exceção/limite



&#x20;| \*\*Parcial (implícito)\*\* | Req Pub 2, CA 1.3 (por interpretação de fronteira)



&#x20;| Regra `inicio == fim` não está explicitada nos requisitos/CAs.



&#x20;|

| Busca/Filtro



&#x20;| Sucesso



&#x20;| \*\*Não\*\* | Nenhum (filtro "PRAE" inexistente)



&#x20;| \*\*Contradição:\*\* testa critério fora dos requisitos.



&#x20;|

| Busca/Filtro



&#x20;| Erro/rejeição



&#x20;| \*\*Sim (parcial)\*\* | Req Busca 4, CA 2.2, UC 2



&#x20;| Não verifica sugestão de redefinição de termos (Req Busca 4).



&#x20;|

| Busca/Filtro



&#x20;| Exceção/limite



&#x20;| \*\*Não (contradiz)\*\* | Contradiz Req Pub 4, UC 2 e Atividades/Sequência



&#x20;| \*\*Contradição:\*\* proíbe visualização em vez de exibir como encerrada.



&#x20;|



\### Achados adicionais específicos de Testes



\*\*3.1. Ausência de caso de teste para campos obrigatórios vazios e falta de aderência à mensagem do CA 1.3\*\*



\* \*\*Artefato:\*\* Casos de Teste – Publicar (Cenário de erro/rejeição) vs. Requisito de Publicar 2 e CAs 1.2 e 1.3.





\* \*\*Trecho:\*\* \*"mostra uma mensagem informando a incongruências"\* (sem verificar a string exata do CA 1.3: \*"a data de início não pode ser após a data de término"\*) e nenhum teste cobre campos obrigatórios vazios (CA 1.2).





\* \*\*Tipo:\*\* Omissão.

\* \*\*Gravidade:\*\* Média.

\* \*\*Sugestão concreta de correção:\*\* Atualizar o resultado esperado do teste de datas inválidas para exigir a mensagem exata do CA 1.3 (e a manutenção dos dados preenchidos) e incluir um caso de teste de erro/rejeição para submissão com campo obrigatório vazio.







\*\*3.2. Ausência de entradas concretas e omissão da sugestão de redefinição de termos no teste de Busca\*\*



\* \*\*Artefato:\*\* Casos de Teste (todas as funcionalidades) vs. Requisito de Busca 4 e Enunciado (Seção 8).





\* \*\*Trecho:\*\* \*"insere os dados relativos à bolsa"\*; \*"a busca informa que não há nenhuma bolsa com os termos digitados"\* (omitindo \*"sugerindo a redefinição dos termos"\* do Req Busca 4).





\* \*\*Tipo:\*\* Omissão / Ambiguidade.

\* \*\*Gravidade:\*\* Média.

\* \*\*Sugestão concreta de correção:\*\* Estruturar os casos de teste com pré-condições, dados de entrada concretos (ex.: datas reais e termo de busca de exemplo) e resultados esperados verificáveis, incluindo a verificação da sugestão de redefinição dos termos no cenário sem resultados. Corrigir também o erro de grafia \*"o sistema válida"\* para \*"o sistema valida"\*.







\---



\## 4. Pontos Fortes (O que está bom e deve ser mantido)



\*\*4.1. Benchmarking bem fundamentado e conectado diretamente aos requisitos\*\*



\* \*\*Artefato:\*\* Estado da Arte (Mural de Bolsas UFRGS e PROEX UFMG) e Requisitos.





\* \*\*Trecho:\*\* Levantamento de sistema interno (UFRGS) e externo (UFMG) com prints, funcionalidades, defeitos e justificativa do que aproveitar/evitar, refletidos diretamente no Req Pub 4 (encerramento automático), Req Busca 3 (limpar filtros) e RNFs de Usabilidade e Confiabilidade.





\* \*\*Tipo:\*\* Boa prática.

\* \*\*Gravidade:\*\* N/A (manter).

\* \*\*Sugestão concreta de correção:\*\* Manter essa rastreabilidade explícita entre benchmarking e decisões de projeto na Etapa 2 e no relatório final.







\*\*4.2. Estrutura adequada das User Stories e critérios em formato Gherkin\*\*



\* \*\*Artefato:\*\* User Stories 1 e 2 e Critérios de Aceitação.





\* \*\*Trecho:\*\* Uso consistente de \*"Como \[papel], eu quero \[ação], para que \[benefício]"\* e critérios em \*"Dado que... quando... então..."\*.





\* \*\*Tipo:\*\* Boa prática.

\* \*\*Gravidade:\*\* N/A (manter).

\* \*\*Sugestão concreta de correção:\*\* Preservar esse padrão ao corrigir as contradições e adicionar os critérios faltantes da US 2.







\*\*4.3. Diagrama de Pacotes limpo e arquitetura em camadas coerente\*\*



\* \*\*Artefato:\*\* Diagrama de Pacotes.





\* \*\*Trecho:\*\* Separação lógica em `apresentacao`, `controle`, `dominio` e `persistencia`, com dependências unidirecionais e sem dependências circulares.





\* \*\*Tipo:\*\* Boa prática.

\* \*\*Gravidade:\*\* N/A (manter).

\* \*\*Sugestão concreta de correção:\*\* Manter esta estrutura como base da Seção de Arquitetura da Etapa 2, apenas ajustando a dependência entre `apresentacao` e `dominio` conforme a estratégia de DTOs adotada.







\*\*4.4. Nível de abstração correto no Diagrama de Casos de Uso (Buscar e Filtrar)\*\*



\* \*\*Artefato:\*\* Diagrama de Casos de Uso – Buscar e filtrar oportunidades.





\* \*\*Trecho:\*\* `Buscar oportunidades` como caso de uso base com extensões `Aplicar filtros` e `Ver detalhes da oportunidade`, usando setas `<<extend>>` na direção correta (extensão -> base).





\* \*\*Tipo:\*\* Boa prática.

\* \*\*Gravidade:\*\* N/A (manter).

\* \*\*Sugestão concreta de correção:\*\* Usar o nível de abstração deste diagrama como referência para simplificar o Diagrama de Casos de Uso de Publicar.







\*\*4.5. Qualidade estrutural do Diagrama de Atividades (Publicar)\*\*



\* \*\*Artefato:\*\* Diagrama de Atividades – Publicar uma oportunidade.





\* \*\*Trecho:\*\* Uso claro de raias (`Professor / Pesquisador` e `Sistema`), nó de junção (merge) para o laço de correção de erros, preservação dos dados preenchidos e tratamento do caminho de cancelamento.





\* \*\*Tipo:\*\* Boa prática.

\* \*\*Gravidade:\*\* N/A (manter).

\* \*\*Sugestão concreta de correção:\*\* Manter a estrutura do fluxo, fazendo apenas um ajuste mínimo de redação para evitar duplicidade entre \*"Ver os erros e corrigir os campos"\* e \*"Preencher os dados da oportunidade"\*.







\*\*4.6. Consistência de nomenclatura entre diagramas e iniciativa de teste de valor limite\*\*



\* \*\*Artefato:\*\* Diagramas de Pacotes, Classes, Sequência e Teste de Exceção (Publicar).





\* \*\*Trecho:\*\* Mesmos nomes de controladores, entidades e repositórios (`ControladorPublicacao`, `ControladorBusca`, `Oportunidade`, `RepositorioOportunidade`) nos diagramas estruturais e comportamentais; teste de fronteira `data de início igual à de término`.





\* \*\*Tipo:\*\* Boa prática.

\* \*\*Gravidade:\*\* N/A (manter).

\* \*\*Sugestão concreta de correção:\*\* Manter essa coerência nominal ao unificar o Diagrama de Classes e formalizar a regra de fronteira `inicio == fim` nos requisitos para apoiar a expansão de testes por classes de equivalência e análise de valor limite na Etapa 3.







Se quiser, posso gerar na sequência uma versão consolidada da matriz de rastreabilidade (Requisitos × Critérios × Casos de Uso × Testes) ou reescrever os trechos dos casos de teste e critérios de aceitação já corrigidos com base apenas nas decisões que o grupo confirmar. Qual parte você prefere priorizar primeiro?

