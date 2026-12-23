---
title: "YardPilot"
order: 12
featured: true
category: "Fullstack"
icon: "building"
description: "Um sistema full-stack de gestão de pátio inspirado na AutoNation: um app Flutter para os manobristas, um painel Angular para o escritório, cinco serviços Kotlin sobre PostgreSQL e PostGIS, um contrato OpenAPI e uma landing page desenhada."
year: 2026
type: "Projeto pessoal"
stack: ["Flutter","Dart","Bloc","Drift","Angular","TypeScript","Kotlin","Spring Boot","PostgreSQL","PostGIS","OpenAPI","Docker","GitHub Actions","FigCraft"]
previewScreens: ["/images/projects/yardpilot/screens/app-yard-map.webp","/images/projects/yardpilot/screens/app-my-tasks.webp","/images/projects/yardpilot/screens/app-check-in-home.webp"]
cover: "/images/covers/project-yardpilot-pt.webp"
banner: "/images/banners/yardpilot.webp"
linkGithub: "https://github.com/Anderson-Andre-P/YardPilot"
---

## Visão geral

O YardPilot gerencia **os veículos de um pátio**: um app de celular para os manobristas que dão entrada nos carros e os movimentam, e um painel web para o escritório, que distribui tarefas e acompanha o pátio ao vivo. Todo carro é sempre encontrável e toda movimentação fica registrada.

É um projeto grande, com todas as partes de um produto de verdade: um app mobile, um painel web, um backend, bancos de dados, um contrato de API, uma landing page e o design por trás de tudo isso. Foi inspirado na empresa AutoNation. É um projeto independente de portfólio, sem nenhuma ligação com essa empresa.

**Também fui responsável pelo design de UI e UX.** O design do app, do painel e da landing page, em claro e escuro, vem antes do contrato da API e do código: as telas dizem o que o produto precisa fazer, o contrato é escrito a partir delas e as três implementações são construídas em cima desse contrato.

**Em resumo**

- **Partes:** um app Flutter para Android e iOS, um painel Angular para o escritório, cinco serviços Kotlin sobre PostgreSQL com PostGIS, um contrato OpenAPI e uma landing page (desenhada, não construída).
- **O contrato:** 124 operações em 98 caminhos, em 19 tags, com 216 schemas. O app, o painel e o backend são construídos em cima desse mesmo arquivo.
- **O design:** um arquivo de design com o Design System, o app, o painel nas larguras desktop, tablet e celular e a landing page, tudo em claro e escuro.
- **Offline first:** o app salva toda mudança primeiro no celular, com a hora em que aconteceu, e envia depois em lotes.
- **Qualidade:** testes automatizados em todas as partes, incluindo testes de integração contra um banco de verdade, e pipelines que rodam a cada mudança.
- **Decisões:** toda decisão importante está escrita com os seus motivos, e as principais são contadas nesta página.

**Status, com honestidade.** Todas as partes existem e são testadas isoladamente, mas as partes **ainda não estão ligadas de ponta a ponta**. O app roda em repositórios falsos que leem dados mock embutidos, o painel roda em mocks por padrão e pode ser apontado para os serviços reais, e o backend implementa as 124 operações, com algumas respostas preenchidas por seed ou simplificadas, sem push, sem publicador ao vivo e sem armazenamento de objetos. Nenhum teste atravessa duas partes. O objetivo deste estudo de caso é mostrar como o sistema foi projetado e construído, e ser exato sobre o que roda hoje.

### O que o produto faz

O que o produto foi desenhado para fazer (o status acima diz quais partes rodam hoje):

- **Check-in:** o manobrista escaneia o VIN, confirma o veículo, tira as fotos da condição e o veículo é registrado. Cada veículo tem uma etiqueta de VIN no design (QR code e código de barras); o backend devolve um SVG simples com o código da etiqueta e o VIN em texto.
- **Tarefas:** o escritório cria tarefas de movimentação e as atribui aos manobristas, que as veem no celular e as cumprem passo a passo.
- **Pátio ao vivo:** um mapa de satélite com zonas, fileiras, vagas e ocupação, e os manobristas sobre ele (em mocks; o backend real não envia eventos ao vivo).
- **Offline first:** o app continua funcionando sem sinal, e nada se perde.
- **Alertas:** carro não encontrado, carro achado em outro lugar, vaga ocupada e VIN já no pátio (gerados pelas mudanças do celular), além de tarefas atrasadas, celulares offline e zonas cheias no design e nos dados de exemplo, decididos pelo escritório.

### Como ler este estudo de caso

- [Produto e decisões](#produto-e-decisões): o problema, as pessoas, a vida de um veículo e as decisões que tomei.
- [Requisitos](#requisitos): os requisitos funcionais e não funcionais, cada um com o seu status real.
- [Design de UI e UX](#design-de-ui-e-ux): o design de UI e UX, o Design System e a landing page.
- [O app do manobrista](#o-app-do-manobrista): o que o manobrista faz e como funciona sem sinal.
- [O painel do escritório](#o-painel-do-escritório): como o escritório vê o pátio e decide, em três larguras de tela.
- [Nos bastidores: backend, dados e status](#nos-bastidores-backend-dados-e-status): o backend, o contrato da API, os dados, o que é real hoje e o que vem a seguir.

## Produto e decisões

Esta parte explica para que serve o YardPilot, quem o usa, como um veículo e uma tarefa passam por ele e as decisões que tomei ao construí-lo. As afirmações de status seguem o código e o README da raiz de 2026-12-22: todas as partes existem, mas ainda não estão ligadas de ponta a ponta.

### O problema e as pessoas

Um pátio de veículos recebe centenas ou milhares de carros, estaciona cada um em zonas, fileiras e vagas, move os carros de lugar e despacha cada um por uma área de saída. A falha comum é simples: ninguém sabe exatamente onde um carro está, quem o está movendo ou por que ele não se moveu.

O objetivo da visão geral do produto é que **todo carro seja sempre encontrável e toda movimentação fique registrada**. O manobrista vai direto a qualquer carro, o escritório sabe onde cada carro está e quem trabalha nele, e o trabalho sai no prazo.

O YardPilot é um projeto full-stack de portfólio, **inspirado** na varejista de veículos AutoNation. Não tem relação com a empresa e não copia nada dela. A inspiração é só o tipo de operação: um grande pátio de carros com pessoas dirigindo-os de um lado para outro.

Há três tipos de pessoa, em dois produtos que compartilham os mesmos dados.

| Pessoa | Usa | O que pode fazer |
|---|---|---|
| **Manobrista** | O app de celular (Android e iOS) | Dar entrada em veículos, executar tarefas de Move (inclusive até uma área de saída), atualizar o status de um veículo, relatar problemas, encontrar qualquer carro, trabalhar sem sinal. Cada permissão pode ser ligada ou desligada por manobrista |
| **Despachante ou usuário do escritório** | O painel do escritório (navegador desktop primeiro) | Ver o pátio ao vivo, criar e atribuir tarefas, tratar alertas, gerenciar veículos, editar o mapa do pátio. O **gerente do pátio** também gerencia a equipe e a segurança e é o único papel que convida pessoas. O **visualizador** vê tudo e não altera nada |
| **Admin** | O painel do escritório | Cria e edita usuários do escritório e manobristas, redefine senhas e pode abrir qualquer pátio. Todos os outros pertencem a um único pátio |

Decidi que **o app de celular é só para manobristas** (ADR-0013). Os outros papéis planejam e acompanham, e o painel já tem todos os dados que o app mostra. Assim há um único usuário para quem desenhar o app. O custo é que um gerente no pátio nem consegue olhar o app.

Manobristas entram com o ID de funcionário e usuários do escritório com o e-mail de trabalho. Não há redefinição de senha por conta própria: o admin redefine as senhas pelo painel.

### A ideia

Em uma frase: **um registro vivo e compartilhado de onde cada veículo está, mantido por quem os move, com um celular que nunca para de funcionar.**

```mermaid
flowchart LR
  P["App do manobrista (Flutter)"] -->|"envia mudanças"| GW["Um endereço para a API"]
  O["Painel do escritório (Angular)"] -->|"requisições e atualizações ao vivo"| GW
  GW --> ID["Login e papéis"]
  GW --> YD["Mapa e configurações do pátio"]
  GW --> OP["Veículos, tarefas, alertas, sync"]
  GW --> NT["Notificações"]
  GW --> IN["Indicadores"]
  OP --> DB[("PostgreSQL + PostGIS")]
  OP -.-> MQ[("Mensageria (planejada)")]
  C["Contrato da API"] -. "define" .-> P
  C -. "define" .-> O
  C -. "define" .-> GW
```

Repare que o app e o painel falam com um só endereço, e o trabalho por trás é dividido em cinco serviços. As linhas pontilhadas são o contrato que todos seguem e a mensageria, que está planejada e ainda não é usada. Para facilitar a leitura o diagrama desenha um banco só; na prática cada serviço tem o seu.

O **contrato** fica ao lado do sistema de propósito: ele diz o que a API é, e o app, o painel e o backend o seguem. O backend são cinco serviços (identity, yard, operations, notify, insights), cada um com seu banco, atrás de um único endereço.

### A vida de um veículo

Um veículo tem um status por vez. As pessoas definem seis deles: Esperado, No pátio, Na área de saída, Pronto para sair, Não encontrado e Removido. Só o servidor define os demais, que pertencem às áreas de triagem, oficina e leilão que um pátio pode definir. Uma entrada nova termina na **área de triagem**, não direto numa vaga (ADR-0015).

```mermaid
stateDiagram-v2
  [*] --> Esperado: escritório cadastra
  Esperado --> EmTriagem: entrada no portão
  EmTriagem --> ProntoParaEstacionar: triagem termina
  ProntoParaEstacionar --> NoPatio: Move para uma vaga
  NoPatio --> NaAreaDeSaida: levado a uma área de saída
  NaAreaDeSaida --> ProntoParaSair: liberado para sair
  NoPatio --> ProntoParaSair: liberado para sair
  NoPatio --> NaoEncontrado: manobrista não acha
  NaoEncontrado --> NoPatio: escritório marca como achado
  ProntoParaSair --> Removido: escritório remove
  Removido --> [*]
```

A saída da triagem é uma simulação projetada: o servidor deveria encerrar a triagem após um temporizador. Nada roda esse temporizador hoje, então o carro fica na triagem até o escritório movê-lo. Selos como "tarefa aberta" ou "mais de 21 dias" são derivados, não armazenados.

### Um dia no pátio

Há um único tipo de tarefa, o **Move**: de uma vaga ou área para uma vaga ou área, com um **motivo** de uma lista fixa (rotação, para a oficina, para uma área de saída e assim por diante). Uma tarefa está pendente, atribuída, em andamento, concluída ou cancelada.

```mermaid
sequenceDiagram
  participant D as Despachante (painel)
  participant S as Servidor do pátio
  participant P as Manobrista (app)
  D->>S: Cria uma tarefa Move (veículo, destino, prazo)
  S-->>D: Tarefa atribuída a um manobrista
  S-)P: Nova tarefa chega (push, planejado)
  P->>P: Inicia, dirige, estaciona (salvo antes no celular)
  P->>S: Envia as mudanças quando há sinal
  S-->>D: Tarefa concluída, local do veículo atualizado
```

Algumas regras que o usuário vê:

- Um veículo pode ter só **uma tarefa aberta**, e um manobrista no máximo **5 tarefas abertas**.
- A sugestão de "manobrista mais próximo" é, na verdade, o manobrista online **com menos carga**. Manobristas offline e os que estão no limite são recusados.
- Se o manobrista não acha o carro, ele passa a Não encontrado, um alerta grave. A tarefa continua em andamento, bloqueada, e retoma com o mesmo manobrista quando o escritório marca o carro como achado.
- O mesmo VIN não pode estar duas vezes no pátio. Um conflito assim vira alerta para o escritório. O manobrista nunca vê uma tela de conflito, só "ainda não sincronizado" ou "falha na sincronização".

Hoje, as partes reais desse dia são o quadro de tarefas no painel, as telas de Move e as mudanças salvas no celular, e o tratamento no servidor dos passos de iniciar e estacionar. Faltam as ligações entre elas: não há push e o envio pela rede do celular é um stub, então uma tarefa criada no painel ainda não chega a um celular.

### O que o produto deliberadamente não faz

- **Não é um sistema de leilão.** Não há dias de venda, listas de corrida, pistas, compradores nem resultados de venda, não há app de comprador nem acesso para visitantes externos. Um carro sai quando o escritório o remove ou um manobrista o leva a uma área de saída. Por que ele sai está fora do produto (decisão de 2026-12-12).
- **Sem feed de estoque externo.** Os veículos são criados no YardPilot, cada um com um VIN real de 17 caracteres. No design, cada veículo também ganha uma etiqueta de VIN com QR code e código de barras para colar no para-brisa. No backend a etiqueta é só o VIN em texto, então ler um código está no design, não construído.
- **Áreas como triagem, oficina e leilão existem, o trabalho nelas não.** O YardPilot só sabe que um carro está numa dessas áreas. O trabalho ali deve ser simulado pelo servidor, o que é uma decisão no papel (os ADRs ainda estão propostos).
- **Só desenhado, não construído:** a landing page, as notificações push, o armazenamento de fotos e os alertas de tarefa atrasada, celular offline e zona cheia. Esses alertas existem apenas como linhas de dados de exemplo.

### Decisões que tomei

Cada item traz a decisão, o porquê e o que ela custou.

#### 1. Design antes do código

Desenhei o app, o painel e a landing page em um único arquivo FigCraft antes de escrever o contrato ou qualquer código, e declarei esse arquivo a verdade para a interface (ADR-0038). Toda mudança de interface entra primeiro no arquivo (ADR-0008). Cada dúvida que surgiu ao desenhar fica registrada com as opções e a resposta.

*Custo:* começo mais lento, e as auditorias acharam divergências reais (dados de exemplo diferentes entre app e painel, estados de componente faltando) que em sua maioria apenas relatei, sem corrigir.

![Style Guide: a paleta compartilhada. Onde o app e o painel usam valores diferentes, a amostra é dividida.](/images/projects/yardpilot/design/design-system-colors.webp)
![Página de conceitos: o editor da planta do pátio, um bloco de vagas anguladas desenhado sobre imagem de satélite, o design que o editor do painel segue.](/images/projects/yardpilot/design/concept-plan-editor.webp)

#### 2. Contrato primeiro, com mocks

Escrevi o contrato da API antes do código (ADR-0077), com respostas de exemplo ao lado. O painel e o app foram construídos sobre esses mocks, então nenhum esperou o backend, e o backend depois implementou o mesmo contrato.

*Custo:* os mocks precisam acompanhar o contrato, e alguns dados de mock divergiram do design pelo caminho. Quando divergiram, o mock venceu.

```mermaid
flowchart LR
  DS["Design (FigCraft)"] --> DOC["Docs de produto e da API"]
  DOC --> C["Contrato da API"]
  C --> M["Respostas de exemplo (mocks)"]
  M --> A["App do manobrista"]
  M --> W["Painel do escritório"]
  C --> B["Backend"]
```

Repare que o app e o painel partem dos mocks, em paralelo com o backend, não depois dele.

#### 3. O celular é a verdade até o servidor receber a mudança

O app é **offline first**. Cada ação é salva no celular com a hora em que aconteceu e enviada depois. Uma mudança nunca é descartada antes de subir, por mais antiga que seja, e enviar a mesma mudança duas vezes a aplica uma vez. Quando o celular e o escritório mexeram no mesmo registro, decidi que o celular vence (ADR-0078).

*Custo:* a complexidade vai para o servidor. Essa regra de conflito está decidida, mas não implementada lá: hoje uma mudança sobrescreve os campos que cita. As mudanças salvas no celular são reais e testadas. A parte que as envia é a que falta.

```mermaid
flowchart LR
  A["Manobrista age, com ou sem sinal"] --> B["Salvo no celular com a hora"]
  B --> C["Enviado quando há sinal"]
  C --> D["Servidor aplica cada mudança"]
  D --> E["Escritório vê o resultado"]
```

Repare que a ação do manobrista nunca espera pela rede: o segundo passo sempre acontece, o terceiro acontece quando dá.

#### 4. Um lugar para cada fato

Os veículos, seus lugares, as tarefas e a sincronização vivem em um único serviço, o **operations**, para que o lote de mudanças de um manobrista possa ser aplicado em conjunto (ADR-0058).

*Custo:* o lote ainda não é aplicado de forma atômica. Cada mudança tem sucesso ou falha sozinha, com seu próprio resultado, então uma mudança ruim não trava as boas que vêm depois (ADR-0063).

#### 5. Um banco por serviço

Cada um dos cinco serviços tem seu banco e seu usuário num mesmo servidor PostgreSQL, então um serviço não lê as tabelas de outro (ADR-0080). Escolhi PostgreSQL com PostGIS porque zonas são polígonos e manobristas enviam pontos de GPS, então "em que zona está" e "qual vaga livre é a mais próxima" são perguntas para o banco.

*Custo:* uma imagem de banco mais pesada, e os serviços precisam conversar por eventos em vez de atalhos. O repasse de eventos está planejado, não construído.

#### 6. Um mapa desenhado em versões que são publicadas

O mapa do pátio é desenhado como uma planta, primeiro as zonas, sobre imagem de satélite, e editado como **rascunho**. O painel o valida, mostra a diferença para a versão publicada e só então publica (ADR-0019, ADR-0040).

*Custo:* é preciso uma chave do Google Maps, com um fundo simples como alternativa. A publicação funciona no painel, mas nenhum celular recebe o novo mapa ainda.

#### 7. Claro e escuro desde o início

Os dois temas estão no design do app, do painel e da landing page. As cores são papéis nomeados, então a versão escura é a mesma tela com outro conjunto de valores, não um segundo desenho (registro de decisões, 2026-12-19).

*Custo:* toda tela é revisada duas vezes. A auditoria do escuro achou problemas, por exemplo no controle segmentado do mapa.

#### 8. O painel é desktop primeiro, com layouts de tablet e celular

O escritório trabalha numa mesa, então o painel é desenhado primeiro para desktop e cada tela completa tem versão de tablet e de celular. Tabelas viram cartões e o quadro vira abas. O editor de mapa é só para desktop e tablet na horizontal.

*Custo:* os quadros de tablet e celular das telas de lista são rascunhos curtos com três linhas de exemplo. Eles fixam as regras de layout, não o conteúdo completo.

#### 9. Autenticação e papéis

Uma pessoa pertence a um pátio, tirado do login dela, e toda requisição é limitada a ele (ADR-0079). O painel esconde o que um papel não pode fazer, e o servidor também recusa. O admin é o único que atravessa pátios, e o primeiro admin é criado à mão com uma senha inicial que precisa ser trocada no primeiro login.

*Custo:* um fluxo de renovação de token está proposto mas não aplicado, e algumas operações ainda não são recusadas para papéis que o contrato esqueceu de nomear.

#### 10. O que deixei de fora de propósito

O projeto decidiu deixar de fora leilões, feeds de estoque externos, app de comprador, redefinição de senha por conta própria, rastreio de posição fora do turno e push para qualquer coisa além de tarefas novas. O resto, como uma tarefa cancelada, aparece no app na próxima sincronização.

*Custo:* um produto menor, mas com as lacunas escritas.

#### 11. Um repositório, todas as partes mudam juntas

Mantive design, documentação, app, painel, backend e banco em um único repositório (ADR-0076). Uma correção num cliente altera o backend no mesmo commit, então as partes não se afastam. Cada parte tem seu próprio pipeline automatizado.

*Custo:* nenhum teste cruza duas partes ainda, então uma mudança do celular aparecendo no painel não pode ser demonstrada.

### O que eu revisitaria

- **Ligar as partes.** A primeira prova é uma tarefa criada no painel aparecendo num celular, e uma mudança do celular aparecendo no painel.
- **Aplicar um lote de mudanças em conjunto** e implementar no servidor a regra "o celular vence".
- **Tornar os alertas reais.** Tarefas atrasadas, celulares offline e zonas cheias precisam de um temporizador e de uma regra, não de linhas de exemplo.
- **Rodar o trabalho simulado** na triagem, na oficina e no leilão, ou eliminar esses status.
- **Decidir como ir para a nuvem** e se há um limite de custo mensal. Hoje roda localmente.
- **Fechar uma regra pequena:** uma tarefa bloqueada, esperando um carro perdido, conta no limite de tarefas abertas do manobrista? Ainda está em aberto.

## Requisitos

Cada requisito abaixo tem um status tirado do código: **Working** (o código faz e um teste ou uma chamada real comprova), **Mocked** (roda com dados de mock embutidos ou interceptados, ou com linhas de seed), **Planned** (escrito nos docs ou nos ADRs, ainda não construído) ou **Design only** (desenhado no arquivo de design, sem código). Onde os docs e o código divergem, a tabela segue o código.

### Requisitos funcionais

#### App do manobrista

| ID | Requisito | Como se comporta | Status |
|---|---|---|---|
| FR-APP-01 | O manobrista pode entrar com o Employee ID e uma senha. | A tela e a regra de acesso (`resolveRedirect`) existem, mas o login está desligado (`signInRequired` é false) e o repositório aceita qualquer ID. O endpoint do backend é real. | Mocked |
| FR-APP-02 | O manobrista vê o mapa do pátio com as zonas coloridas pela ocupação. | Imagem de satélite com a planta do pátio desenhada por cima. Os dados vêm de mocks embutidos. | Mocked |
| FR-APP-03 | O manobrista pode achar um veículo no mapa pelo VIN ou pelo número de estoque. | A busca foca o mapa no carro, com zona, fila e vaga. | Mocked |
| FR-APP-04 | O manobrista pode escanear o VIN com a câmera ou digitá-lo. | O VIN precisa ter 17 caracteres válidos. O dígito verificador é calculado, mas não é usado para rejeitar um VIN. | Working |
| FR-APP-05 | O manobrista vê os dados do veículo decodificados a partir do VIN. | Só os VINs dos mocks embutidos são decodificados. Qualquer outro VIN é aceito sem marca e modelo. | Mocked |
| FR-APP-06 | O manobrista é avisado quando o VIN já está no pátio. | Um estado "VIN duplicado" pergunta o que fazer. Nenhum segundo registro é criado. | Mocked |
| FR-APP-07 | O manobrista deve tirar quatro fotos de ângulo e pode registrar avarias. | Frente, traseira, lado do motorista e lado do passageiro são obrigatórios. Cada avaria tem suas próprias fotos. | Working |
| FR-APP-08 | O check-in termina na área de triagem, não em uma vaga. | A vaga é escolhida depois, em uma tarefa Move (ADR-0015). | Working |
| FR-APP-09 | O manobrista vê as tarefas atribuídas a ele, ordenadas pelo prazo. | Tarefas atrasadas são sinalizadas. Filtros: To do, Moves, To exit area, Done. As tarefas vêm de mocks, porque nenhuma tarefa chega ao celular vinda de um servidor. | Mocked |
| FR-APP-10 | O manobrista pode executar um Move: ir até o carro, pegá-lo, dirigir e estacionar. | Cada passo tem sua tela e grava sua própria mudança. Ao dirigir, a rota segue as ruas e as mãos únicas. A pé, mostra só distância e direção. | Working |
| FR-APP-11 | O manobrista pode confirmar que está com o carro certo escaneando por perto. | Reaproveita o escaneamento do VIN. Se o carro estiver em outra vaga, o app grava `vehicle_found_elsewhere`. | Working |
| FR-APP-12 | O manobrista pode reportar que um carro não foi encontrado. | Primeiro um diálogo de confirmação, depois `vehicle_reported_missing`. | Working |
| FR-APP-13 | O manobrista é levado à próxima vaga livre quando a vaga de destino está ocupada. | O app grava `spot_taken` e continua a condução. | Working |
| FR-APP-14 | O manobrista pode listar veículos com filtros e abrir um detalhe. | Filtros: all, in yard, in exit area, ready. O detalhe mostra localização, chaves e histórico. | Mocked |
| FR-APP-15 | O manobrista pode atualizar o status de um veículo. | O app grava `vehicle_status_changed`. Os status a partir de `in_triage` só o servidor define. | Working |
| FR-APP-16 | O manobrista vê o que espera envio, o que falhou e o que foi enviado. | A aba Sync mostra o estado, a fila e a versão do mapa guardada no celular. | Working |
| FR-APP-17 | Toda mudança deve ser salva no celular antes de a tela confirmá-la. | A linha do outbox é gravada com a hora em que a mudança aconteceu. A tela só diz "Saved on this phone" depois que a linha está em disco. | Working |
| FR-APP-18 | O app deve continuar funcionando sem sinal. | As leituras usam dados embutidos e as escritas vão para o outbox. Nada se perde offline. | Working |
| FR-APP-19 | Mudanças não enviadas devem ficar no celular até o servidor confirmá-las. | O syncer remove só o que o servidor confirmou. A regra dos docs de guardar 7 dias após o envio ainda não tem código. | Working |
| FR-APP-20 | O app deve enviar o outbox quando a conexão voltar. | Um temporizador em primeiro plano dispara a cada 10 segundos e ao reconectar. O remetente é um substituto que aceita tudo. | Mocked |
| FR-APP-21 | O manobrista pode abrir perfil, configurações, ajuda e páginas legais. | Configurações: notificações, idioma, unidades de distância, visão do mapa, modo de tema. Ajuda e páginas legais abrem sem sessão. | Mocked |
| FR-APP-22 | O manobrista pode sair e é avisado sobre mudanças pendentes. | O aviso aparece quando o outbox não está vazio. | Working |
| FR-APP-23 | O manobrista recebe uma notificação push de nova tarefa. | Não há push no celular nem no servidor. | Planned |
| FR-APP-24 | O celular envia sua posição em lotes. | Decidido nos docs (amostra a cada segundo, envio a cada 5 minutos, retenção de 30 dias). O servidor tem um endpoint de heartbeat, o celular não envia. | Planned |

#### Painel do escritório

| ID | Requisito | Como se comporta | Status |
|---|---|---|---|
| FR-WEB-01 | Um usuário do escritório pode entrar com e-mail e senha. | Cinco erros bloqueiam a conta por 15 minutos (configuração do pátio). Os estados bloqueado, offline e sessão expirada têm telas próprias. Chamada real ao `identity`, mock por padrão. | Working |
| FR-WEB-02 | Um usuário do escritório pode entrar com SSO da empresa. | O fluxo existe, mas o servidor aceita qualquer e-mail em base64 como asserção. | Mocked |
| FR-WEB-03 | O painel deve mostrar só o que o papel permite. | Papéis: yard manager, dispatcher, viewer, admin. O viewer só lê. As páginas de equipe e segurança são do manager e do admin. O painel esconde por mapa de capacidades. O servidor faz valer a regra. | Working |
| FR-WEB-04 | O admin pode abrir qualquer pátio pelo seletor de pátio. | O seletor existe. O backend funciona para um pátio (`yrd_0412`). | Mocked |
| FR-WEB-05 | O usuário vê o mapa ao vivo do pátio com ocupação, manobristas e tarefas. | Imagem de satélite sob a planta. Sem chave do Google, a planta é desenhada em um fundo liso. Camadas, visões do mapa, painel de zona e de vaga a partir do zoom 20. | Working |
| FR-WEB-06 | O dispatcher pode criar uma tarefa Move para uma vaga, uma área de saída, a oficina ou o leilão. | Um veículo com tarefa aberta não recebe uma segunda (409). Um veículo removido é recusado. | Working |
| FR-WEB-07 | O dispatcher pode atribuir uma tarefa arrastando, em lote ou ao manobrista mais próximo. | "Nearest" é o manobrista online com menos carga. Manobristas offline ou com 5 tarefas abertas são recusados (422). | Working |
| FR-WEB-08 | O dispatcher pode reatribuir, editar, cancelar e ver uma tarefa. | Uma tarefa fechada ou em andamento não pode ser atribuída. Cancelar pede um motivo. | Working |
| FR-WEB-09 | O usuário vê as tarefas em quadro, tabela ou por etapa do veículo. | O quadro tem Pending, Assigned, In progress, Done e uma coluna de manobristas. | Working |
| FR-WEB-10 | O usuário pode buscar e filtrar veículos no inventário. | Um AG Grid com chips de status, filtros, seletor de colunas e colunas salvas. | Working |
| FR-WEB-11 | O usuário pode adicionar, editar e remover um veículo. | O VIN é decodificado para preencher o formulário (o servidor preenche só o ano). Remover cancela a tarefa aberta. | Working |
| FR-WEB-12 | O usuário pode mudar o status de vários veículos de uma vez. | A mudança de status em lote é o único caminho para mudar status no painel. | Working |
| FR-WEB-13 | O usuário pode exportar o inventário em CSV. | As abas de Insights também exportam CSV. | Working |
| FR-WEB-14 | O usuário pode imprimir uma etiqueta de VIN. | O backend devolve um SVG com o código da etiqueta e o VIN em texto. | Mocked |
| FR-WEB-15 | O usuário vê os alertas e decide sobre eles. | Marcar como encontrado, resolver, resolver VIN duplicado, "Ask porter to check" (monta a mensagem, não envia nada). | Working |
| FR-WEB-16 | O usuário vê insights por aba e período. | Abas Yard, Tasks, Porters. Períodos Today, 7 days, 30 days. Filtro de zona e gráficos. O servidor devolve valores de seed. | Mocked |
| FR-WEB-17 | O usuário do editor de mapa pode editar um rascunho do mapa do pátio. | Zonas, fileiras, vagas, ruas, portões, obstáculos, no-parking, áreas e áreas de saída. Desfazer, refazer e autosave. Só desktop e tablet na horizontal. | Working |
| FR-WEB-18 | O usuário pode validar um rascunho, ver o diff contra o mapa publicado e publicar. | A validação confere sobreposições e fileiras dentro das zonas. Publicar grava uma linha de outbox que ninguém lê ainda, então nenhum celular recebe o mapa. | Working |
| FR-WEB-19 | Presets, tipos de área próprios e parâmetros de bloco podem ser compartilhados pela equipe. | Vivem no navegador (`localStorage`). Não há endpoint. | Planned |
| FR-WEB-20 | O usuário pode listar manobristas, ver o status e gerenciá-los. | Adicionar, editar, remover (devolve as tarefas dele para Pending) e redefinir senha (senha temporária de 12 caracteres). | Working |
| FR-WEB-21 | O usuário vê os dispositivos e a versão do mapa em cada celular. | O endpoint existe e devolve dados de seed. | Mocked |
| FR-WEB-22 | O usuário lê as notificações e os contadores da barra lateral. | O sino lê linhas de seed. O servidor não cria nenhuma. | Mocked |
| FR-WEB-23 | O painel deve se atualizar ao vivo por WebSocket. | Reconecta com backoff e recarrega o snapshot após uma lacuna. Em desenvolvimento, um arquivo reproduzido faz o papel do servidor. O hub do servidor não tem publicador. | Mocked |
| FR-WEB-24 | O yard manager pode alterar as configurações de pátio, tarefas e alertas, notificações, equipe e segurança. | Uma barra de rascunho salva ou descarta. Equipe e segurança são do manager e do admin. | Working |
| FR-WEB-25 | O usuário pode abrir Meu perfil, Ajuda e Atalhos de teclado, e trocar entre tema claro e escuro. | A escolha de tema fica no armazenamento local. | Working |
| FR-WEB-26 | Uma pessoa sem sessão pode pedir ajuda pela tela de login. | O pedido é guardado em `support_request`. Nenhum e-mail é enviado e não há caixa de entrada. | Working |
| FR-WEB-27 | O painel deve mostrar páginas claras para 403, 500, manutenção, offline e 404. | O 404 mantém a navegação quando há sessão. | Working |

#### Backend e contrato

| ID | Requisito | Como se comporta | Status |
|---|---|---|---|
| FR-API-01 | O sistema deve expor todas as operações do contrato. | 124 operações, divididas entre `identity`, `yard`, `operations`, `notify` e `insights` atrás do NGINX. | Working |
| FR-API-02 | O sistema deve autenticar usuários e emitir tokens. | Os tokens de acesso duram 15 minutos. Os refresh tokens rotacionam e valem uma vez. Sair revoga a sessão. Toda tentativa é registrada. | Working |
| FR-API-03 | Um token de manobrista deve ser recusado em toda operação do escritório. | Os papéis vêm do contrato. Um viewer só lê. Um caminho com `{yardId}` precisa ser o pátio de quem chama. | Working |
| FR-API-04 | Um manobrista pode entrar com Employee ID e PIN. | O endpoint é real. O celular ainda não o chama. | Working |
| FR-API-05 | O sistema deve aplicar de uma vez um lote de mudanças do celular. | Até 100 mudanças. Cada uma tem seu resultado, então uma mudança ruim não derruba o lote. | Working |
| FR-API-06 | Aplicar a mesma mudança duas vezes não deve ter efeito extra. | Um `clientChangeId` repetido devolve o primeiro resultado. | Working |
| FR-API-07 | O sistema deve aceitar mudanças atrasadas. | A mudança é aplicada com o `occurredAt` original. | Working |
| FR-API-08 | O sistema deve tratar 12 tipos de mudança. | `check_in` cria o veículo em triagem com o código de etiqueta `YP-<vin>` e sem vaga. `vehicle_parked` define `parked` ou `staged`, fecha a tarefa e grava o histórico. | Working |
| FR-API-09 | Um relato de campo deve abrir um alerta. | Só `vehicle_reported_missing`, `vehicle_found_elsewhere` e `spot_taken` abrem. | Working |
| FR-API-10 | O sistema deve gerar alertas de tarefa atrasada, celular offline e zona cheia. | Existem só como linhas de seed. Não há temporizador nem regra. | Planned |
| FR-API-11 | Um lote deve ser aplicado em uma única transação de banco. | Cada escrita é sua própria transação. | Planned |
| FR-API-12 | Quando o manobrista tocou em um registro, os dados do celular devem prevalecer. | Não implementado. Uma mudança sobrescreve os campos que cita. | Planned |
| FR-API-13 | Um celular pode puxar suas tarefas abertas. | `GET /v1/sync/pull` devolve todas as tarefas abertas e seus veículos. Não há delta. | Working |
| FR-API-14 | O sistema deve sugerir a vaga livre mais próxima de uma área de saída. | O PostGIS acha as vagas livres mais próximas, em metros. A lista de vagas livres é um snapshot de seed. | Working |
| FR-API-15 | O sistema deve dizer em que zona um manobrista está. | A posição do heartbeat é comparada com as zonas pelo PostGIS. Fora de todas as zonas, é null. | Working |
| FR-API-16 | A ocupação deve acompanhar estacionamentos e movimentos. | Os números são um snapshot de seed e não mudam quando um carro é estacionado. | Mocked |
| FR-API-17 | O sistema deve manter uma tarefa aberta por veículo e um limite por manobrista. | O limite é 5. A configuração `maxOpenTasksPerPorter` não é lida. | Working |
| FR-API-18 | O sistema deve decodificar um VIN com a NHTSA. | Não é chamada. O ano vem do décimo caractere. | Planned |
| FR-API-19 | O sistema deve guardar fotos. | A URL de envio é inventada e nenhum armazenamento roda. | Planned |
| FR-API-20 | O sistema deve enviar eventos entre serviços e push aos celulares. | Não há cliente de broker, relay do outbox nem push. | Planned |
| FR-API-21 | O sistema deve publicar eventos ao vivo para o painel. | O hub é real e testado. Nada publica nele. | Planned |
| FR-API-22 | O sistema deve suportar vários pátios. | `yrd_0412` está escrito em vários lugares do `operations`. | Planned |
| FR-API-23 | Os erros devem ter um único formato. | `application/problem+json` com os códigos do contrato. | Working |

#### Landing page

| ID | Requisito | Como se comporta | Status |
|---|---|---|---|
| FR-LND-01 | O visitante pode ler o que o YardPilot faz. | A home: hero, três perguntas do pátio, um tour pelo produto, um dia no pátio, offline, comparação com rádios e pranchetas, papéis, FAQ. | Design only |
| FR-LND-02 | O visitante pode ver os planos, as soluções e as páginas de funcionalidades. | Pricing tem três planos e nenhum preço ("Talk to us"). Páginas de funcionalidades: mapa ao vivo, app do manobrista, quadro de despacho. | Design only |
| FR-LND-03 | O visitante pode pedir uma demo. | O formulário pede nome, e-mail de trabalho, nome do pátio e veículos por dia, e depois mostra uma confirmação. Precisa de `POST /v1/public/demo-requests`, que não está no contrato. | Design only |
| FR-LND-04 | A página deve funcionar em desktop, tablet e celular. | Desktop a partir de 1024, uma coluna abaixo disso. As páginas mobile e um rascunho de tablet estão desenhados. | Design only |

### Requisitos não funcionais

| ID | Qualidade | Requisito | Como é atendido | Status |
|---|---|---|---|---|
| NFR-REL-01 | Confiabilidade e offline | Uma mudança deve sobreviver ao fechamento do app, a uma queda ou à falta de sinal. | Toda escrita vai primeiro para um outbox em banco local. | Working |
| NFR-REL-02 | Confiabilidade e offline | Um envio que falha deve ser repetido sem inundar o servidor. | Backoff exponencial de 5 segundos até 5 minutos, mais até 1 segundo de jitter, guardado por entrada. | Working |
| NFR-REL-03 | Confiabilidade e offline | Só mudanças que o servidor confirmou podem sair do outbox. | Resultados: tudo aceito, aceito em parte, repetível, permanente. | Working |
| NFR-REL-04 | Confiabilidade e offline | Uma repetição deve ser segura. | O id da mudança é criado no celular e serve de chave de idempotência no servidor. | Working |
| NFR-REL-05 | Confiabilidade e offline | O painel deve se recuperar de uma conexão ao vivo perdida. | Reconecta com backoff e recarrega o snapshot REST. | Working |
| NFR-REL-06 | Confiabilidade e offline | O outbox deve manter a ordem das mudanças. | O syncer esvazia um tipo por vez, então tipos misturados podem sair fora de ordem. | Planned |
| NFR-SEC-01 | Segurança | Senhas nunca devem ser guardadas em texto puro. | Hashes BCrypt. | Working |
| NFR-SEC-02 | Segurança | O login deve resistir a tentativas de adivinhação. | Bloqueio por tentativas e minutos das configurações de segurança do pátio, com `attemptsLeft` e `lockedUntil` na resposta. | Working |
| NFR-SEC-03 | Segurança | Os tokens devem ser curtos e revogáveis. | Tokens de acesso assinados de 15 minutos. Refresh tokens guardados como hash, com rotação. | Working |
| NFR-SEC-04 | Segurança | O acesso deve seguir o papel e o pátio. | Um interceptador lê os papéis do texto do contrato. Nenhuma checagem de papel em controller. | Working |
| NFR-SEC-05 | Segurança | Cada serviço deve verificar o token por conta própria. | O NGINX não checa tokens. Os serviços buscam as chaves públicas no `identity`. | Working |
| NFR-SEC-06 | Segurança | Um serviço não deve ler os dados de outro. | Um banco e um usuário por serviço. | Working |
| NFR-SEC-07 | Segurança | Nenhum segredo pode estar no repositório. | As senhas de desenvolvimento são padrões locais. Segredos reais vêm de variáveis de ambiente. | Working |
| NFR-SEC-08 | Segurança | O SSO deve verificar a asserção do provedor de identidade. | A asserção não é verificada hoje. | Planned |
| NFR-SEC-09 | Segurança | A sessão do painel não deve ser legível por scripts. | Os tokens ficam no session storage hoje. Um cookie que scripts não leem está planejado (ADR 0048). | Planned |
| NFR-PERF-01 | Desempenho | O build do painel deve continuar pequeno. | Budgets de build: o bundle inicial avisa em 900 kB e falha em 1,5 MB. O estilo de um componente falha em 16 kB. | Working |
| NFR-PERF-02 | Desempenho | Listas grandes devem continuar utilizáveis. | AG Grid no inventário e nas tarefas. Gráficos carregam sob demanda. Cada área é uma rota lazy. | Working |
| NFR-PERF-03 | Desempenho | Consultas de vaga e zona devem usar índices espaciais. | Índices GiST nas zonas e nos centros das vagas. | Working |
| NFR-PERF-04 | Desempenho | O celular deve enviar lotes pequenos. | No máximo 100 mudanças por requisição. O tamanho por tipo de rede não está definido. | Working |
| NFR-UX-01 | Usabilidade e acessibilidade | Os apps devem ter tema claro e escuro. | Os dois estão no design. O app segue o celular e o painel guarda uma escolha. As cores vêm de tokens de design. | Working |
| NFR-UX-02 | Usabilidade e acessibilidade | O painel deve se adaptar às larguras de desktop, tablet e celular. | Layouts responsivos. O editor de mapa é só desktop e tablet na horizontal. | Working |
| NFR-UX-03 | Usabilidade e acessibilidade | O painel deve ser utilizável pelo teclado. | Uma página de atalhos de teclado, uma busca global e menus em overlay com scrim. | Working |
| NFR-UX-04 | Usabilidade e acessibilidade | Cada estado de veículo deve mostrar um ícone e um rótulo. | Um ícone de status para cada estado (ADR-0026). | Working |
| NFR-UX-05 | Usabilidade e acessibilidade | O mapa do pátio deve mostrar o detalhe conforme o zoom. | O nível de zoom decide o que o mapa mostra (ADR-0020). | Working |
| NFR-MNT-01 | Manutenibilidade e testabilidade | O código deve ter camadas com dependências em um só sentido. | O app usa Clean Architecture com Bloc. O painel é organizado por área. Um script de verificação de camadas roda antes de cada commit e no CI. | Working |
| NFR-MNT-02 | Manutenibilidade e testabilidade | O teste vem antes do código. | ADR-0001. Cerca de 1.630 casos no app, cerca de 1.910 no painel, 77 testes de integração em um PostGIS real. | Working |
| NFR-MNT-03 | Manutenibilidade e testabilidade | Os testes do backend devem rodar no banco real. | Testcontainers com uma imagem PostGIS. | Working |
| NFR-MNT-04 | Manutenibilidade e testabilidade | Uma migração que já rodou nunca pode mudar. | Checksums do Flyway mais um verificador que compara com a branch principal. | Working |
| NFR-MNT-05 | Manutenibilidade e testabilidade | Toda tabela deve ter chave e suas relações. | O verificador aplica todas as migrações em bancos descartáveis. | Working |
| NFR-MNT-06 | Manutenibilidade e testabilidade | Toda decisão deve ficar registrada. | Architecture decision records. | Working |
| NFR-MNT-07 | Manutenibilidade e testabilidade | O arquivo de design deve mudar a cada mudança de UI. | ADR-0008 e ADR-0038. | Working |
| NFR-MNT-08 | Manutenibilidade e testabilidade | O estado de tela deve ser pequeno e testável. | Signals e stores pequenos no painel. Um Bloc por tela no app. | Working |
| NFR-CMP-01 | Compatibilidade com o contrato | Um só contrato deve guiar todos os clientes e serviços. | O contrato é escrito primeiro. O cliente do painel é gerado dele. As interfaces do backend são geradas dele. | Working |
| NFR-CMP-02 | Compatibilidade com o contrato | Os mocks devem bater com o contrato. | Um script valida cada resposta de mock contra o contrato. Uma checagem de quebra de contrato nos pull requests está planejada. | Working |
| NFR-CMP-03 | Compatibilidade com o contrato | Os payloads do app devem bater com o contrato. | O app grava payloads planos e `photos` em vez de `photos_added`. Nunca grava `task_started`. | Planned |
| NFR-CMP-04 | Compatibilidade com o contrato | Os clientes devem rodar antes de o backend existir. | O app lê mocks embutidos. O painel serve mocks por um interceptador HTTP. | Working |
| NFR-OBS-01 | Observabilidade | O sistema deve registrar logs e rastrear requisições. | O app tem um logger e um gancho de monitoramento. Traces, logs em JSON e métricas estão planejados para os serviços. | Planned |
| NFR-DEP-01 | Portabilidade e implantação | A stack completa deve rodar localmente com um comando. | O Docker Compose sobe os bancos e o NGINX. Um script sobe os serviços. | Working |
| NFR-DEP-02 | Portabilidade e implantação | Um pull request deve ser compilado e testado por parte. | Workflows para backend, banco, painel e testes ponta a ponta, mais um workflow de release. | Working |
| NFR-DEP-03 | Portabilidade e implantação | O app deve rodar em Android e iOS. | Uma base de código Flutter, com ícones de launcher e splash. | Working |
| NFR-DEP-04 | Portabilidade e implantação | Os serviços devem ser entregues como imagens e rodar em produção. | Sem Dockerfile, sem TLS, sem backups. Kubernetes e nuvem são os próximos passos. | Planned |

Ainda não especificado: internacionalização (as configurações do app oferecem um idioma, mas não foram encontrados arquivos de tradução no código), metas numéricas de desempenho para o backend e o app (só o build do painel tem budgets), um padrão formal de acessibilidade e de contraste, e metas de disponibilidade ou backup.

## Design de UI e UX

Fui o responsável pelo design de UI e UX de todo o produto e desenhei cada tela antes do contrato e antes do código.

Foi uma escolha deliberada. Desenhar primeiro significa que uma mudança custa minutos numa tela, e não dias de código. Isso aumenta as chances de sucesso, porque o contrato e o código partem de telas que já concordam entre si. Também agrega valor à solução: o produto desenhado pode ser avaliado, até por quem nunca roda o código.

O arquivo de design é a fonte da verdade da interface, e toda mudança de UI é feita nele primeiro. Ele tem 13 páginas: um guia de estilo, uma biblioteca de componentes, o app do manobrista em claro e escuro, o painel do escritório em largura desktop, tablet e celular (cada uma em claro e escuro), as páginas da landing em claro e escuro, e uma página de conceitos e rascunhos descartados. Todo frame tem um número único, então uma tela pode ser citada sem ambiguidade (o detalhe da tarefa no quadro de despacho é `W02.07`, a tela "Concluído" do check-in é `13.03`).

### Princípios de design

Os princípios vêm de como cada pessoa trabalha, não de uma preferência de estilo.

| Quem | Como trabalha | O que o design faz a respeito |
|---|---|---|
| **Manobrista** | Ao ar livre, andando e dirigindo, em geral com uma mão livre, muitas vezes sem sinal | Só quatro abas (Mapa do pátio, Check-in, Tarefas, Veículos); cada fluxo é uma sequência curta de passos em tela cheia ("passo 2 de 3"); uma ação principal por tela; todo estado está desenhado, inclusive offline e GPS fraco |
| **Despachante e gerente do pátio** | Numa mesa, querendo o pátio inteiro de relance e o trabalho atrasado primeiro | Mapa ao vivo e quadro de despacho nas primeiras telas; contagem em cada chip; tabelas densas no desktop |
| **Visualizador** | Lê, não altera | As mesmas telas sem as ações de edição, e uma página "Sem permissão" que diz o papel e quem pode mudá-lo |

As decisões por trás desses princípios:

- **Uma paleta e uma família tipográfica para o app e a web.** Um azul-marinho para texto e superfícies, um rosa para a ação principal, cores de status e Inter em tudo. A web usa uma escala de texto um pouco menor e mais densa que a do app. Escolhi isso para que o manobrista e o escritório leiam o mesmo produto, e para que uma mudança no sistema seja feita uma vez.
- **As telas do manobrista são as simples.** O texto é curto e na voz do pátio ("Incline o celular, ligue a lanterna ou digite o VIN" quando o reflexo impede a leitura). Todo escaneamento tem uma saída por digitação, então um para-brisa sujo nunca bloqueia um check-in.
- **Toda lista e todo fluxo têm os estados vazio, carregando, erro e offline desenhados.** O design não para no caminho feliz; o app e o painel têm esses estados no arquivo.
- **Offline é um estado de design, não um erro.** Todo fluxo do manobrista termina em uma de duas telas "Concluído": sincronizado com o sistema do pátio, ou salvo no celular e enviado quando houver sinal. O manobrista é avisado qual, e nunca precisa se perguntar se o trabalho se perdeu.
- **Para onde o carro vai é sempre mostrado do mesmo jeito.** Todo mapa de tarefa mostra três coisas: o ponto do manobrista, o pino do carro e uma bandeira verde de destino, com uma folha de rota dizendo De e Para.
- **Chips de status levam um texto e uma contagem**, então um status nunca é só uma cor. Os chips mantêm fundo com tom suave e texto legível nos dois temas.
- **Alvos de toque de 44 por 44 em tablet e celular** na web. É o único número de acessibilidade que o design documenta.
- **O vocabulário é fixo.** "Área de saída" é o destino; leilão é só um status de veículo, então as telas nunca falam de dia de venda.

O registro de decisões guarda cada pergunta de design com as opções e a resposta. Dois exemplos: o manobrista pode definir só três status (No pátio, Na área de saída, Pronto para sair), porque triagem, oficina e leilão vêm do check-in e do escritório; e a tabela de veículos mostra o VIN inteiro de 17 caracteres em vez de truncado, depois que o dono viu que a coluna tinha espaço.

### Design System

O design system é a parte que eu mais gostaria que um programador lesse. É ele que faz o app e o painel parecerem um só produto, e que permite fazer uma mudança uma única vez. Ele vive no mesmo arquivo de design das telas, nas páginas Style Guide e Components, e o código lê seus valores. Os boards dessas duas páginas mostram um único tema; os valores escuros ficam no modo Escuro das variáveis de cor, que as telas escuras usam.

#### Fundamentos

**Papéis de cor.** As cores são estilos nomeados por papel, não por matiz, e app e web compartilham uma paleta (onde um valor difere, a amostra no arquivo é dividida). Os valores abaixo são os claros do Style Guide.

| Grupo | Papel (estilo) | Valor | Usado para |
|---|---|---|---|
| Marca | Destaque | `#E41665` (rosa) | Botões, links, estados selecionados |
| Marca | Tom de seleção | `#E6ECF2` | Linhas selecionadas, caixas de informação |
| Marca | Pressionado | `#B10F4D` | Botões pressionados na web |
| Texto | Primário (tinta) | `#093352` (azul-marinho) | Títulos e texto principal |
| Texto | Secundário | `#4E4E56` | Subtítulos e metadados |
| Texto | Suave e desabilitado | `#959595` | Dicas e texto desabilitado |
| Superfície | Superfície | `#FFFFFF` | Cartões, folhas, painéis |
| Superfície | Fundo | `#F5F5F5` | A página atrás dos cartões |
| Superfície | Tom cinza | `#F2F2F2` | Chips, controles segmentados, skeletons |
| Linhas | Borda | `#CECECF` | Linhas finas |
| Linhas | Borda forte | `#737373` | Campos e botões com contorno |
| Só web | Barra lateral | `#093352` | Navegação do painel |

O rosa é a única cor saturada da interface e marca a ação a tomar. O azul-marinho carrega o texto e a barra lateral.

**Cores de status.** Sucesso, alerta e perigo têm cada um uma cor forte, uma cor de texto e um tom. Sucesso é `#12855B` (estacionado, concluído, online), alerta `#E0A008` (a caminho, quase cheio) e perigo `#C2410C` (perdido, atrasado, erros), com cores de texto de cerca de `#0B6646`, `#8A6200` e `#B13A08` e tons de cerca de `#E4F4EC`, `#FEF4DA` e `#FFF1E8`. Chips e mapas também usam um azul (informação, atribuído), um roxo (andamento, oficina, leilão) e um laranja (triagem). Um status é sempre uma pílula com uma palavra, nunca só uma cor.

**Tipografia.** Uma família, Inter, em duas escalas. O app tem 14 estilos, de um overline em caixa alta de 11 px e legendas de 11,5 px, passando por corpo de 13,5 px, títulos de linha de 14 px e subtítulos de 16 px, até um título de 20 px e um display de 26 px. A escala web é um pouco menor para tabelas densas: título de página de 22 px, título de painel de 18 px, seção de 16 px, título de cartão de 15 px, corpo de 13 px e rótulos de 12 px, com um overline de 11 px.

**Espaçamento e layout.** O espaçamento é múltiplo de 4 (4, 8, 12, 16, 24, 32, 40): 12 a 16 dentro dos cartões, 16 a 24 entre cartões, margens de página de 16 no app e 24 na web. O frame do app é 390 por 844 com as ações no rodapé ao alcance do polegar. O frame da web é 1440 por 900: barra lateral de 240, barra superior de 64 e 1200 de conteúdo.

**Raio e elevação.** A escala de raio é 6 (campos, chips pequenos), 8 (botões, blocos, menus), 10 (cartões em listas), 12 (cartões e painéis), 16 (folhas e modais) e total (pílulas e avatares). A elevação tem três níveis: plano (cartões na página, com borda de 1 px), cartão (um segmento selecionado, chips flutuantes) e pop (menus, painéis laterais, modais e toasts).

**Ícones e marca.** Um conjunto de ícones preenchidos e arredondados numa grade de 24 px, nos tamanhos 16 (tabelas, chips), 20 (botões, listas), 24 (barras do app, navegação) e 32 ou mais (estados vazios); a cor segue o texto ao lado. O ícone do app é um pino branco com um carro sobre um degradê azul com três listras rosa, desenhado para iOS, Android (adaptativo, máscaras redonda e squircle), Play Store, favicon e notificações.

#### Inventário de componentes

Toda peça repetida da interface é um componente, desenhado uma vez e usado como instância em todo lugar. Estados e tamanhos são variantes de um só componente, então um botão não são quarenta desenhos separados.

| Família | Componentes | Variantes e estados |
|---|---|---|
| Ações | Botão; botão de ícone | Tipos primário, contorno, fantasma, discreto e perigo em quatro tamanhos (30 a 40), com ícone opcional; um conjunto novo de quatro tipos por seis estados (padrão, hover, pressionado, foco, desabilitado, carregando). Botão de ícone com contorno, fantasma ou preenchido, 28 a 40 |
| Entradas | Campo de texto, busca, dropdown de filtro | Altura 40; placeholder, preenchido, erro, e os novos padrão, hover, foco, desabilitado, somente leitura, preenchido; ícones opcionais no início e no fim; sobre fundo Tela ou Superfície |
| Seleção | Checkbox, radio, toggle, controle segmentado, aba, chip | Marcado, parcial, desmarcado; ligado e desligado; selecionado e não; chips com contagem |
| Status | Pílula de status, chip de status de veículo, status ao vivo, pílula de sync, tag de área, chip de motivo, badge | Pílulas ok, ruim, alerta, info, andamento, rosa e cinza; 15 status de veículo de Expected a Not found; ao vivo, conectando, pausado e rascunho; Synced, Syncing, Offline, Sync failed; tags de área Triage, Workshop, Auction, Parking; origem do motivo Office ou YardPilot |
| Retorno | Toast, banners, skeleton, estado vazio, folha de permissão | Toasts de sucesso, info, alerta, erro, neutro e sincronizando, com ação e contagem regressiva; banners de consulta de VIN (decodificado, já no pátio, não consultado, falhou) |
| Navegação | Barra lateral (painel), navegação inferior (app), barras do app, trilho | Barra lateral com uma variante por item ativo e seletor de pátio; cinco abas inferiores (Mapa, Tarefas, Check-in, Veículos, Sync com contador), a ativa numa pílula rosa |
| Conteúdo | Cartão de veículo, cartão de tarefa, bloco de localização, linhas de lista, avatar, cartão de estatística do perfil | Cartões de tarefa "pegar em" e "depois levar a"; bloco de localização com zona, fileira e vaga; avatares de 24 a 44 |

A planta do pátio tem componentes próprios, porque o produto trata de vagas. Uma **célula de vaga** tem cinco estados (livre, ocupada, bloqueada, reservada, selecionada) em tamanho de app e de web, ao lado de uma faixa de vagas. Um **carro visto de cima** vem em quatro tamanhos (célula, dois níveis de zoom e legenda). O editor de planta acrescenta uma barra de ferramentas com 12 ferramentas (selecionar, mover, zona de estacionamento, rua, fileira, preenchimento em bloco, vaga única, portão, área de serviço, obstáculo, proibido estacionar, medir), uma barra do editor para a visão (planta, planta com satélite, ocupação), unidades, grade, ímã e zoom, um painel de camadas, campos de dimensão, ângulos predefinidos (90, 60, 45 e personalizado), itens de validação, alças de redimensionar e girar, uma escala com seta do norte e uma bolha de contagem. O app tem 32 estados de mapa, do pátio inteiro a uma rota até uma vaga.

![Página Style Guide: a paleta compartilhada. Onde um valor do app e da web difere, a amostra é dividida.](/images/projects/yardpilot/design/design-system-colors.webp)
![Página Style Guide: Inter em tudo, os estilos do app à esquerda e a escala web mais densa à direita.](/images/projects/yardpilot/design/design-system-typography.webp)
![Página de conceitos: os componentes da planta do pátio (estado da vaga por ângulo, carro visto de cima, corredores, portões, tags de fileira). Os títulos ainda estão em português no arquivo.](/images/projects/yardpilot/design/design-system-plan-components.webp)
![Página de conceitos, frame B8: o editor de planta, um bloco de vagas em ângulo desenhado sobre imagem de satélite. É um frame de conceito, o design que o editor do painel segue.](/images/projects/yardpilot/design/concept-plan-editor.webp)
![Fundamentos: Fundamentos: cores, tipografia, espaçamento e raios](/images/projects/yardpilot/design/ds-foundations.webp)
![Fundamentos: Regras de iconografia](/images/projects/yardpilot/design/ds-iconography.webp)
![Fundamentos: Conjunto de ícones](/images/projects/yardpilot/design/ds-icon-set.webp)
![Fundamentos: Ícones do app e marca](/images/projects/yardpilot/design/ds-launcher-icons.webp)
![Componentes: Botões](/images/projects/yardpilot/design/ds-buttons.webp)
![Componentes: Campos de texto](/images/projects/yardpilot/design/ds-inputs.webp)
![Componentes: Chips de status](/images/projects/yardpilot/design/ds-status-chips.webp)
![Componentes: Status ao vivo](/images/projects/yardpilot/design/ds-live-status.webp)
![Componentes: Etiquetas de área](/images/projects/yardpilot/design/ds-area-tags.webp)
![Componentes: Barra lateral do painel web](/images/projects/yardpilot/design/ds-web-sidebar.webp)
![Componentes: Controles e navegação do app](/images/projects/yardpilot/design/ds-controls-navigation.webp)
![Componentes: Pátio de leilão: ícones, status, snackbars e navegação inferior](/images/projects/yardpilot/design/ds-auction-yard-status-snackbars-nav.webp)
![Componentes: Pátio de leilão: linha de veículo, mapa, permissão de localização e cartões de tarefa](/images/projects/yardpilot/design/ds-auction-yard-vehicle-map-permission.webp)
![Componentes: Pátio de leilão: retorno do VIN, ícones de status e mapas de vagas](/images/projects/yardpilot/design/ds-auction-yard-feedback-icons-maps.webp)
![Plano do pátio: Visões de mapa do app](/images/projects/yardpilot/design/ds-app-maps.webp)
![Plano do pátio: Barra de ferramentas do editor de plano](/images/projects/yardpilot/design/ds-plan-toolbar.webp)
![Plano do pátio: Barra, painéis e validação do editor de plano](/images/projects/yardpilot/design/ds-plan-editor-panels.webp)
![Plano do pátio: Menu lateral e tela do editor de plano](/images/projects/yardpilot/design/ds-plan-nav-canvas.webp)
![Plano do pátio: Zonas do plano do pátio e seletor de visão](/images/projects/yardpilot/design/ds-plan-yard-map.webp)

#### Nomes e organização do arquivo

Um arquivo de design com milhares de frames só é útil se duas pessoas acham a mesma tela pelo nome. O arquivo tem 13 páginas: Style Guide (fundamentos, ícones, ícones de lançamento), Components, o app em claro e escuro, o painel em desktop, tablet e celular (cada um claro e escuro), as páginas da landing (claro e escuro) e uma página de conceitos e rascunhos descartados.

Toda tela tem um número no nome. O formato é `W02.07 · Dispatch board · Task detail` na web (módulo, tela, estado) e `13.03 · Check-in · Done` no app. As páginas da landing são `L07 · Landing · Live yard map`. O módulo é o mesmo no design, nos documentos e na tabela de paridade, então "W02.07" significa uma tela para o designer, o desenvolvedor e o revisor. Uma cópia corrigida assume o número da tela que substitui, e uma pequena legenda acima de cada tela a nomeia.

Cores, tipografia e espaçamento são estilos e variáveis, não valores literais. Os estilos de cor têm nome por papel (`color/accent`, `color/text-secondary`, `color/error-tint`), os ícones do app são componentes nomeados pelo ícone, e as instâncias mantêm o vínculo com o componente principal. Ao lado do arquivo há uma memória escrita: um registro de decisões, um guia de nomes, o layout das páginas, um guia responsivo, um guia da landing e os documentos de auditoria e paridade descritos adiante nesta seção.

#### Claro e escuro: um conjunto de papéis, dois conjuntos de valores

Não desenhei o tema escuro como um segundo design. Há um conjunto de papéis e dois conjuntos de valores. Uma tela escura é a tela clara com a coleção de cores trocada para o modo Escuro, então layout, componentes e espaçamento são idênticos e só os valores mudam. Um componente nunca guarda uma cor literal, então não pode estar certo num tema e errado no outro.

Alguns papéis mudam de significado, não só de valor. O rosa usado como texto vira branco nas superfícies escuras para passar no contraste, e os preenchimentos sólidos de ação são carmim no modo escuro, onde são azul-marinho no claro. Os chips de status mantêm fundo com tom suave e texto legível nos dois modos. Os boards do sistema em si são desenhados uma vez, no tema claro.

#### Do design ao código

O arquivo de design é a fonte da verdade da interface. Os mesmos valores chegam a duas implementações.

```mermaid
flowchart LR
  F["Arquivo de design (fonte da verdade)"] --> V["Variáveis: cor, tipo, espaço, raio"]
  V --> T["Design tokens (Claro e Escuro)"]
  T --> A["Tema Flutter (app do manobrista)"]
  T --> P["Variáveis CSS (painel Angular)"]
  F --> C["Componentes e telas"]
  C --> A
  C --> P
  A --> R["Revisão contra o design"]
  P --> R
  R -->|"design errado: corrigir o arquivo primeiro"| F
```

No app do manobrista os tokens viram o tema Flutter: papéis de cor com um conjunto claro e um escuro, estilos de texto, uma escala de espaçamento e uma escala de raio. Os widgets leem um papel e nunca um número ou cor literal, e os tamanhos escalam a partir do frame de design de 390 por 844. No painel, a mesma coleção de cores vira variáveis CSS, e a troca de tema troca seus valores. Os gráficos do painel leem as mesmas variáveis.

| Papel no design | App do manobrista | Painel do escritório |
|---|---|---|
| Estilos e variáveis de cor, modos Claro e Escuro | Papéis de cor do tema do app, um conjunto claro e um escuro | Variáveis CSS sob um tema claro e um escuro |
| Destaque, tom de seleção, pressionado | Cores da ação principal e de links | As variáveis de destaque |
| Sucesso, alerta, perigo: forte, texto, tom | Um visual por status de veículo | Famílias de sucesso, alerta, erro e informação (forte, tom, borda) |
| Faixas de ocupação | Cores das faixas de zona no mapa | Variáveis de faixa usadas pelo mapa e pelos gráficos |
| Escala de texto (Inter, 14 estilos no app, escala web menor) | Estilos de texto no tema | Fonte base e um tamanho menor por componente |
| Espaçamento em múltiplos de 4 | Escala de espaçamento, nomeada por tamanho | Os mesmos passos nas folhas de estilo |
| Escala de raio (6 a 16 e total) | Escala de raio, 4 a 24 e total | Três raios (6, 10, 14) e uma pílula |
| Elevação (plano, cartão, pop) | Sem sombras: bordas e tons | Uma sombra suave para painéis flutuantes e menus |
| Alvo de toque mínimo de 44 px | Não escala com a tela | Aplicado em tablet e celular |

O mapeamento tem limites. As escalas do arquivo de design e do código são próximas, mas não idênticas: o tema do app usa uma escala de raio de 4 a 24 e o painel três raios, e alguns valores do código (o verde de sucesso, por exemplo) diferem um pouco das amostras do Style Guide. O valor escuro do rosa de texto foi clareado no design system depois de uma auditoria, e a landing, que não foi construída, ainda tem rótulos rosa sobre azul-marinho registrados como fracos. Quando o código e o design divergiram, a decisão foi escrita e um dos dois mudou.

### Os fluxos que desenhei

O app tem 36 módulos numerados (00 a 35), e o painel tem os módulos W00 a W13 mais o conjunto responsivo. Os fluxos abaixo são os que uma pessoa completa do início ao fim.

| Fluxo | Telas | O que o usuário consegue |
|---|---|---|
| **Entrar** | ID de funcionário e senha; estados bloqueado e offline; telas de permissão de localização, câmera e notificações; sessão expirada sobre a tela atual | O manobrista entra e sabe que as mudanças não sincronizadas ficam no celular se a sessão acabar. O painel acrescenta login único e esqueci a senha |
| **Estacionar um veículo (check-in)** | Escanear o VIN, confirmar o veículo decodificado, quatro fotos obrigatórias e avarias, levar à triagem, dirigir com a bandeira de destino, concluído | Um carro novo é registrado com dados completos e deixado na triagem, com aviso se o VIN já estiver no pátio |
| **Mover um veículo** | Nova vaga (melhor opção ou escolher no mapa), ir até o veículo, dirigir até a vaga, concluído | Um carro estacionado troca de vaga, e a vaga antiga fica livre no mapa de todos. Se o carro não está na vaga, o manobrista pode escanear por perto ou reportar |
| **Levar à área de saída** | Ir até o veículo, dirigir até a área de saída, deixar as chaves, concluído | Um carro é posicionado para sair do pátio |
| **Buscar e encontrar** | Busca por VIN, número de estoque ou veículo; veículo encontrado com distância e direção; local das chaves | Qualquer carro é encontrado no pátio, e o manobrista sabe onde estão as chaves |
| **Despacho (escritório)** | Quadro e tabela de despacho, nova tarefa, detalhe da tarefa, notificações | Uma tarefa é criada, atribuída e acompanhada até o fim |
| **Estoque (escritório)** | Tabela e painel de veículos, adicionar e editar veículo, troca de status em lote, fotos | O escritório registra carros esperados e lê o que os manobristas registraram |
| **Mapa do pátio (escritório)** | Visão geral ao vivo, detalhe da zona, editor de mapa com predefinições, rascunho e publicação | O gerente desenha zonas e fileiras e publica uma nova versão do mapa |
| **Alertas, análises, equipe, configurações** | Alertas, análises, manobristas e seu estado de sincronização, configurações por área, conta e ajuda | O escritório acompanha o pátio, a equipe e as regras |

### Claro e escuro, e três larguras do painel

**Claro e escuro** são um só design, não dois. Toda tela do app e toda tela do painel desktop tem um gêmeo escuro, e o tema escuro vem do modo Escuro das variáveis de cor. O layout não muda entre os temas. Os dois temas foram desenhados desde o início, não acrescentados no fim, então todo componente tem seus valores escuros no sistema.

O painel tem **três layouts** em vez de uma página encolhida:

| | Desktop (1280 ou mais) | Tablet (768 a 1279) | Celular (até 767) |
|---|---|---|---|
| Navegação | Barra lateral sempre aberta | Trilho de ícones | Barra superior com folha de menu |
| Painéis de detalhe | Painéis laterais ao lado do conteúdo | Abrem sobre o conteúdo com um véu | Páginas em tela cheia com botão de voltar |
| Tabelas | Tabela completa | Menos colunas, o resto num menu | Cartões: título, chip de status, dois ou três campos |
| Quadro de despacho | Quatro colunas mais os manobristas | Duas colunas, rolagem lateral | Abas com uma contagem cada |
| Formulários | Modal | Modal | Página em tela cheia com rodapé fixo |
| Editor de mapa | Editor completo | Só na horizontal | Mapa somente leitura e aviso para usar uma tela maior |

O editor de mapa é a única tela que não é responsiva de propósito: desenhar fileiras exige tela grande, então o celular mostra um mapa somente leitura e avisa. Desenhei o desktop em 1440, o tablet em 768 e o celular em 390. Uma nota honesta: os frames de tablet e celular das telas de lista são rascunhos curtos com três linhas de exemplo, desenhados para fixar as regras de layout, não o conteúdo completo do desktop.

O que eu revisitaria: os frames de tablet e celular das telas de conteúdo ainda são rascunhos claros em alguns pontos, e o tema escuro nessas larguras está completo só para conta, configurações e páginas de sistema. Uma passada completa em toda tela de lista nas duas larguras é a próxima tarefa de design.

### Verificações pelas quais o design passou

Não confiei só no meu olho. O design passou por revisões, registradas em `design/`:

- **Paridade de telas.** Todo módulo do celular é mapeado a um equivalente web, ou a uma razão escrita de não ter um (a câmera do celular não tem gêmeo web). Nenhum módulo fica sem uma das duas.
- **Auditorias frame a frame** do painel (128 frames claros), do app, do design system e do tema escuro da web. Encontraram problemas reais: dados de exemplo que divergiam entre app e web (um VIN, contagens de zona), estados de componente faltando, um diálogo desenhado fora do frame, um chip verde "Ao vivo" numa tela de erro. Os achados altos nos frames desenhados na revisão foram corrigidos no arquivo. A maior parte dos achados médios e baixos foi reportada, não corrigida.
- **Comparação claro e escuro.** Os nomes dos frames dos dois temas foram comparados por módulo, e as contagens batem exceto por duas pequenas lacunas, depois fechadas. A checagem prova que os dois frames existem, não que o conteúdo é idêntico.
- **Contraste.** A auditoria achou o rosa usado como texto em superfícies escuras fraco demais (2,9 a 4,3 para 1, onde 4,5 é o limite AA). O valor escuro do texto de destaque foi trocado por um rosa mais claro no design system.
- **Regra quando design e implementação divergem:** quando um mock e o design diferiam, o mock vencia; quando uma falha de design era achada na revisão de código, ela era corrigida primeiro no arquivo.

### A landing page

**Ela está desenhada e documentada, não construída.** As duas páginas de landing do arquivo de design e as notas escritas existem. Não há site de marketing, rota nem componente para ela no repositório, e o endpoint do formulário de demo está descrito mas não existe. O que segue descreve um design.

O **propósito** é explicar em uma tela o que é o YardPilot e levar o visitante a **Book a demo**. O **público** é quem comanda um pátio de veículos (grupos de concessionárias, pátios de recondicionamento, pátios de locação e de frota, pátios de apreensão e de sucata), que julga uma ferramenta por ela substituir rádios, pranchetas e planilhas. A página fala ao gerente que compra e ao manobrista que vai usar.

Parti da estrutura de dois produtos reais de frota (uma navegação com botão de demo, um hero, linhas de recursos, uma chamada final). A primeira versão copiou só essa estrutura e ficou sem graça, então a segunda ganhou um ponto de vista.

A ordem da home é o seu argumento:

| # | Seção | Por que está ali |
|---|---|---|
| 1 | Cabeçalho com **Book a demo** | O botão rosa é a única ação do site; Sign in é o único link para dentro do produto |
| 2 | Hero: "Know where every car is. Before anyone asks." | Uma promessa, dois botões e a visão geral real de Operações com cartões flutuantes |
| 3 | As três perguntas que todo pátio faz | Começa pela dor diária do visitante: onde está o carro, quem move o quê, o celular sincronizou |
| 4 | Uma plataforma, três jeitos de trabalhar o pátio | O tour do app, do quadro, do mapa e dos alertas, feito com telas reais |
| 5 | Um dia no pátio | Seis passos do check-in das 7h ao resumo da noite: o produto como história |
| 6 | Offline primeiro | A promessa mais forte: um pátio sem sinal continua sendo um pátio sem carros perdidos |
| 7 | Rádios, pranchetas e planilhas, ou YardPilot | Nomeia o concorrente que o visitante realmente tem, em sete linhas |
| 8 | Feito para quem encosta num carro | Um bloco por papel |
| 9 | Perguntas que ouvimos | Tira objeções antes da chamada final |
| 10 | Faixa final e rodapé | Um último Book a demo: "See your yard live in 30 minutes" |

O **tom do texto** é curto, simples e concreto, na voz do pátio ("Three taps from the gate to the spot"). Ele cuida do que não afirma: os três planos dizem "Talk to us" porque nenhum preço foi dado, nenhum número de clientes é alegado, e blocos cinza marcam as imagens e o caso de cliente que ainda virão.

Visualmente, o site usa o rosa como cor primária, para se distinguir do azul-marinho do produto, com Inter e telas reais do produto como imagem. Toda página desktop tem um gêmeo escuro. Abaixo de 1024 px as páginas são de uma coluna, com o menu numa gaveta e a home reduzida ao hero, às três perguntas, ao tour e à faixa final. A versão tablet é um rascunho: a página mobile alargada. São 23 frames de landing ao todo: home, preços, soluções, contato, demo, três páginas de produto, sobre e recursos, mais as versões mobile.

Lacunas conhecidas: alguns rótulos em pílula rosa sobre azul-marinho têm contraste fraco, as imagens de segmento, fotos da equipe e logos não foram desenhadas, e alguns cartões de detalhe usam emoji como ícone.

![Página inicial: Início](/images/projects/yardpilot/landing/desktop-home.webp)
![Início (tablet)](/images/projects/yardpilot/landing/tablet-home.webp)
![Início (largura de celular)](/images/projects/yardpilot/landing/mobile-home.webp)
![Preços](/images/projects/yardpilot/landing/desktop-pricing.webp)
![Preços (largura de celular)](/images/projects/yardpilot/landing/mobile-pricing.webp)
![Soluções](/images/projects/yardpilot/landing/desktop-solutions.webp)
![Soluções (largura de celular)](/images/projects/yardpilot/landing/mobile-solutions.webp)
![Contato](/images/projects/yardpilot/landing/desktop-contact.webp)
![Contato (largura de celular)](/images/projects/yardpilot/landing/mobile-contact.webp)
![Agendar demonstração](/images/projects/yardpilot/landing/desktop-book-a-demo.webp)
![Agendar demonstração (largura de celular)](/images/projects/yardpilot/landing/mobile-book-a-demo.webp)
![Agendar demonstração: Demonstração solicitada](/images/projects/yardpilot/landing/desktop-demo-requested.webp)
![Demonstração solicitada (largura de celular)](/images/projects/yardpilot/landing/mobile-demo-requested.webp)
![Páginas do produto: Mapa do pátio ao vivo](/images/projects/yardpilot/landing/desktop-live-yard-map.webp)
![Mapa do pátio ao vivo (largura de celular)](/images/projects/yardpilot/landing/mobile-live-yard-map.webp)
![Páginas do produto: App do manobrista](/images/projects/yardpilot/landing/desktop-porter-app.webp)
![App do manobrista (largura de celular)](/images/projects/yardpilot/landing/mobile-porter-app.webp)
![Páginas do produto: Quadro de despacho](/images/projects/yardpilot/landing/desktop-dispatch-board.webp)
![Quadro de despacho (largura de celular)](/images/projects/yardpilot/landing/mobile-dispatch-board.webp)
![Empresa: Sobre](/images/projects/yardpilot/landing/desktop-about.webp)
![Sobre (largura de celular)](/images/projects/yardpilot/landing/mobile-about.webp)
![Empresa: Recursos](/images/projects/yardpilot/landing/desktop-resources.webp)
![Recursos (largura de celular)](/images/projects/yardpilot/landing/mobile-resources.webp)

![Hero](/images/projects/yardpilot/landing/section-hero.webp)
![Tour do produto](/images/projects/yardpilot/landing/section-tour.webp)
![Um dia no pátio](/images/projects/yardpilot/landing/section-day-in-the-yard.webp)
![Offline](/images/projects/yardpilot/landing/section-offline.webp)
![Comparação](/images/projects/yardpilot/landing/section-comparison.webp)

## O app do manobrista

O app do manobrista é a parte do YardPilot que fica no bolso de quem trabalha no pátio, para Android e iOS.

Com ele, o manobrista faz o check-in de um carro na portaria, leva o carro à triagem, move o carro para onde o escritório pedir e encontra qualquer veículo do pátio.

É um app de celular porque o trabalho acontece ao ar livre, a pé ou ao volante, com uma mão livre e um pátio feito de metal e concreto, onde o sinal vai e volta.

Por isso o app é **offline first**: toda mudança é salva primeiro no celular, com a hora em que aconteceu, e enviada depois.

O app é só para manobristas. Gerentes, despachantes e administradores usam o painel do escritório, que tem todos os dados do app e mais.

### Um passeio pelo app, pelo que o manobrista faz

A área logada tem cinco abas, nesta ordem: **Mapa**, **Tarefas**, **Check-in**, **Veículos** e **Sync**.

Todo o resto (um passo do check-in, um passo de uma movimentação, o perfil, as configurações e a ajuda) abre como tela cheia sobre as abas.

Toda tela existe em claro e escuro, e o app segue a configuração do celular.

#### Entrar e o mapa do pátio

O manobrista entra com o Employee ID que o escritório deu e uma senha, com a opção "manter conectado" e um jeito de pedir nova senha.

Entrar exige conexão; depois disso o app abre direto no mapa.

As páginas de ajuda abrem sem sessão, então quem ficou travado ainda alcança o suporte.

O mapa é a primeira coisa que o manobrista vê: o pátio em imagem de satélite, cada zona colorida pela ocupação (por exemplo `A 82%` ou `C 97%`), uma busca por VIN ou número de estoque e uma linha que diz "5 tarefas atribuídas a você".

Buscar um VIN encontra o carro e centraliza o mapa nele, com zona, fileira e vaga.

O mapa mostra mais detalhes conforme o zoom: primeiro o contorno do pátio, depois zonas, ruas, cada vaga, os carros e, por fim, o número de cada vaga.

A planta do pátio é desenhada pelo escritório no painel, e o celular guarda uma cópia da versão mais recente, então o mapa abre mesmo sem sinal.

![Sign in with the Employee ID](/images/projects/yardpilot/screens/app-sign-in.webp)
![The yard map with zones and occupancy](/images/projects/yardpilot/screens/app-yard-map.webp)
![A searched vehicle found on the map](/images/projects/yardpilot/screens/app-vehicle-found.webp)

#### Check-in

Um carro chega à portaria.

A aba Check-in lista os check-ins do dia e começa um novo em quatro passos, com uma barra de progresso em cada tela:

1. **Escanear o VIN.** A câmera lê o código de barras do para-brisa ou da coluna da porta do motorista. Se não conseguir (reflexo, ângulo ruim), o app avisa depois de alguns segundos e o manobrista digita os 17 caracteres.
2. **Confirmar o veículo.** Ano, marca, modelo, cor, número de estoque e onde ficaram as chaves.
3. **Fotos de condição.** Quatro ângulos são obrigatórios (frente, traseira, lado do motorista, lado do passageiro), mais quantas avarias houver, cada uma com suas fotos.
4. **Levar à triagem.** O carro vai para a área de triagem e recebe a vaga depois.

As regras que o manobrista encontra: um **VIN não pode estar duas vezes no pátio**, então um VIN que já está lá interrompe o check-in e pergunta o que fazer, em vez de criar um segundo registro.

O VIN é decodificado no próprio celular, então os primeiros passos funcionam sem sinal.

A checagem contra o resto do pátio acontece quando o check-in é enviado, e uma duplicidade achada nessa hora vira alerta para o escritório, nunca uma tela de conflito para o manobrista.

Sem sinal, a última tela diz que o check-in foi **salvo no celular** e será sincronizado quando o sinal voltar.

![Check-in home with today's check-ins](/images/projects/yardpilot/screens/app-check-in-home.webp)
![Scan VIN: barcode detected](/images/projects/yardpilot/screens/app-scan-vin.webp)
![Confirm the decoded vehicle](/images/projects/yardpilot/screens/app-confirm-vehicle.webp)
![Condition photos and damages](/images/projects/yardpilot/screens/app-damage-photos.webp)
![Take the car to the triage area](/images/projects/yardpilot/screens/app-take-to-triage.webp)
![Check-in done, saved on the phone while offline](/images/projects/yardpilot/screens/app-check-in-saved-offline.webp)

#### Tarefas e movimentação de um carro

O escritório envia tarefas ao manobrista e, nesta versão, toda tarefa é uma **movimentação**: levar o veículo V do lugar A ao lugar B, por um motivo escolhido de uma lista fixa.

Um lugar é uma vaga (como `C · R4 · S17`) ou uma área (triagem, oficina, área de saída).

A aba Tarefas ordena pelo horário limite, destaca o que está atrasado e filtra por A fazer, Movimentações, Para área de saída e Concluídas.

Um manobrista tem **no máximo 5 tarefas abertas** por vez (o design deixa o escritório mudar esse número, mas hoje o backend usa um 5 fixo), e tarefas não são enviadas a um manobrista com o celular offline, a menos que o escritório permita.

Tocar em Iniciar leva o manobrista pela movimentação:

1. **Uma nova vaga, se a tarefa não tem.** O seletor de vaga abre na melhor opção, com o motivo do escritório, e o manobrista pode escolher outra vaga na planta.
2. **Ir até o carro.** A pé, o app mostra distância e direção, sem linha no mapa, porque o caminho mais curto a pé costuma passar entre os carros estacionados.
3. **"Estou com o carro."** O manobrista pode escanear o carro por perto para confirmar que é o certo.
4. **Dirigir até a vaga.** A rota segue as ruas do pátio e respeita as ruas de mão única.
5. **"Estacionei aqui."** A tarefa termina e a vaga do carro é atualizada para todos.

Três coisas podem sair diferente, e cada uma tem uma regra.

Se o carro **não está na vaga**, o manobrista escaneia por perto: quando o VIN confere, a vaga do carro é corrigida e a movimentação segue dali.

Se o carro **não é encontrado**, "Não encontro" pede confirmação antes, porque o relato chega ao escritório e à equipe toda; confirmado, o carro fica como **Não encontrado**, a tarefa é bloqueada e o manobrista volta à lista para pegar a próxima.

Se a **vaga de destino já está ocupada**, "Vaga ocupada" leva o manobrista à próxima vaga livre.

```mermaid
flowchart TD
  D["Detalhe da tarefa"] -->|"Iniciar"| Q{"A tarefa já tem vaga?"}
  Q -->|"não"| N["Escolher nova vaga na planta"]
  Q -->|"sim"| G["Ir até o carro"]
  N --> G
  G -->|"Não encontro"| NF["Relatar não encontrado"]
  G -->|"Escanear por perto: VIN confere"| G2["Carro achado, talvez em outra vaga"]
  G -->|"Estou com o carro"| Dr["Dirigir até a vaga"]
  G2 --> Dr
  Dr -->|"Vaga ocupada"| Dr
  Dr -->|"Estacionei aqui"| Done["Concluída"]
```

Repare no laço do passo de dirigir: uma vaga ocupada leva o manobrista à próxima livre sem sair da movimentação, e as únicas saídas são Concluída e Não encontrado.

Cada passo é salvo no celular na hora, então o escritório fica sabendo do que aconteceu mesmo quando o manobrista está sem sinal.

![My tasks sorted by due time](/images/projects/yardpilot/screens/app-my-tasks.webp)
![Task detail with the route](/images/projects/yardpilot/screens/app-task-detail.webp)
![Move: walk to the car, pick up spot and destination](/images/projects/yardpilot/screens/app-move-go-to-vehicle.webp)
![Move: drive along the streets to the destination spot](/images/projects/yardpilot/screens/app-move-drive.webp)

#### Encontrar veículos

A aba Veículos lista os carros do pátio com filtros (todos, no pátio, na área de saída, prontos).

Um carro abre com zona, fileira e vaga, onde estão as chaves (na caixa de chaves, num gancho, ou com o veículo), o histórico de movimentações, **Atualizar status** e **Ver no mapa**.

O manobrista só define os status que descrevem o que ele fez, como estacionado.

Os posteriores (em triagem, na oficina, em leilão, vendido) são definidos pelo servidor ao fim da triagem, de um reparo ou de um leilão.

Atualizar status também funciona sem sinal.

![The vehicles list](/images/projects/yardpilot/screens/app-vehicles-list.webp)
![Vehicle detail with keys and history](/images/projects/yardpilot/screens/app-vehicle-detail.webp)

#### Sync, perfil e ajuda

A aba Sync é onde o desenho offline fica visível: um cartão de status (tudo sincronizado, mudanças esperando, falhou ou um mapa mais novo baixando), a versão do mapa do pátio guardada no celular e a lista do que está esperando ou foi enviado hoje.

Uma mudança recusada pelo servidor aparece como falha, com o botão Tentar de novo.

O perfil tem os dados do manobrista e o sair, que avisa quando ainda há mudanças esperando envio.

As configurações cobrem notificações, idioma, unidades de distância, a visão padrão do mapa e o tema.

A área de ajuda tem central de ajuda com artigos, contato com o suporte, feedback, relatar um problema, sobre e os documentos legais.

![Sync tab while offline, with four changes queued](/images/projects/yardpilot/screens/app-sync-offline.webp)
![Sync tab with everything sent](/images/projects/yardpilot/screens/app-sync.webp)
![Profile and account](/images/projects/yardpilot/screens/app-profile.webp)
![Settings](/images/projects/yardpilot/screens/app-settings.webp)
![Help center](/images/projects/yardpilot/screens/app-help-center.webp)

### Funciona sem sinal

O manobrista deve poder tocar em "Estacionei aqui" e seguir em frente, com ou sem sinal.

Por isso a mudança é escrita primeiro no celular, marcada com a hora em que o manobrista a fez, e a tela confirma "Salvo neste celular, sincroniza quando o sinal voltar".

Um **chip de status** ao lado do avatar, em todas as abas, mostra como as coisas estão: verde **Sincronizado**, amarelo **Aguardando** (com o número de mudanças), vermelho quando uma mudança foi recusada, violeta enquanto algo está saindo.

Quando o sinal volta, o celular envia sozinho o que estava esperando.

```mermaid
flowchart LR
  A["Manobrista toca<br/>'Estacionei aqui'"] --> B["Salvo no celular<br/>com a hora em que ocorreu"]
  B --> C["Chip mostra Aguardando"]
  C -->|"sinal volta"| D["Enviado ao servidor"]
  D --> E["Chip mostra Sincronizado"]
```

O chip de status passa por estes estados.

```mermaid
stateDiagram-v2
  [*] --> Sincronizado
  Sincronizado --> Aguardando: uma mudança é salva no celular
  Aguardando --> Aguardando: sem sinal, nada a enviar ainda
  Aguardando --> Sincronizado: o servidor confirma as mudanças
  Aguardando --> Reenviando: o envio falha (erro do servidor, tempo esgotado)
  Reenviando --> Aguardando: o app espera e tenta de novo
  Reenviando --> Falhou: o servidor recusa, com um motivo
  Falhou --> Sincronizado: o manobrista toca em Tentar de novo e passa
```

Esses são os estados por trás do chip de status e da aba Sync.

Um envio que falha é repetido sozinho, com pausas crescentes; só uma recusa com motivo vira Falhou e espera pelo manobrista.

Aqui está um check-in feito sem sinal e enviado depois.

```mermaid
sequenceDiagram
  participant P as Manobrista
  participant App as O app
  participant Ph as Armazenamento do celular
  participant S as Servidor
  P->>App: Concluir check-in (sem sinal)
  App->>Ph: Salvar check-in e fotos, com a hora
  Ph-->>App: Salvo
  App-->>P: "Salvo neste celular"
  Note over P: Aba Sync: 2 mudanças aguardando
  Note over App: O sinal volta
  App->>Ph: Ler o que está aguardando, da mais antiga
  App->>S: Enviar as mudanças
  S-->>App: Aceitas
  App->>Ph: Remover o que foi aceito
  Note over P: Aba Sync: movidas para "enviadas hoje"
```

O manobrista recebe a resposta assim que o celular tem a mudança; o servidor só entra depois.

O celular guarda duas coisas, com funções diferentes.

```mermaid
flowchart LR
  A["Uma ação do manobrista<br/>(check-in, estacionado, status)"] --> B["Lista de espera<br/>o que ainda precisa ser enviado"]
  A --> C["Registro local<br/>o que o celular fez e mostra de novo"]
  B -->|"servidor confirma"| D["Removida da lista"]
  C --> E["As listas mostram a mudança<br/>antes de o servidor saber"]
```

A lista de espera esvazia conforme o servidor confirma.

Os registros locais ficam, então uma tarefa que o manobrista acabou de estacionar já aparece estacionada em todas as listas.

Duas promessas vêm junto.

**Nada se perde**: a mudança fica no celular até o servidor confirmar, não importa quanto demore, e mantém a hora original.

**Nada é pedido duas vezes**: se uma resposta se perde no caminho, enviar a mesma mudança de novo não causa dano, e o manobrista nunca vê uma tela de conflito.

O app só envia enquanto está aberto; um app fechado envia na próxima vez que abrir.

### Como é construído, em resumo

O app é dividido por funcionalidade (mapa, check-in, tarefas, veículos, sync e assim por diante), e cada funcionalidade tem as mesmas camadas.

As telas nunca chegam direto aos dados, e as regras de negócio não dependem dos plugins do celular, então uma fonte de dados falsa troca pelo servidor real em um só lugar.

Verificações automáticas quebram o build se uma funcionalidade viola essa regra.

```mermaid
flowchart LR
  P["Telas"] --> A["Lógica da tela<br/>(um Bloc por tela)"]
  A --> D["Regras e casos de uso<br/>(sem plugins do celular)"]
  DA["Fontes de dados<br/>(dados de exemplo hoje, servidor depois)"] --> D
  W["Ligações na partida"] -.->|"conecta"| DA
  W -.->|"conecta"| A
```

Quando algo dá errado, o app transforma o erro técnico numa mensagem clara para o manobrista.

```mermaid
flowchart LR
  R["Rede ou armazenamento<br/>do celular falha"] --> U["O caso de uso captura"]
  U --> RES["Resultado: sucesso ou falha<br/>com uma mensagem"]
  RES --> B["A tela mostra o estado<br/>ou a mensagem"]
```

Mensagens típicas: "Sem conexão. Tente de novo em instantes.", "Sua sessão expirou. Entre de novo.", "Employee ID ou senha incorretos.", "Tentativas demais. A conta foi bloqueada.".

### Decisões que moldaram o app

**Offline first, com o celular vencendo os conflitos.**

Decidi que o manobrista nunca vê um conflito e que uma mudança nunca é descartada antes de ser enviada.

Se o manobrista tocou num registro, a versão do celular vence uma edição feita no web nesse meio tempo; uma mudança atrasada ainda é aplicada com a hora original.

O custo: um celular que fica dias offline pode desfazer uma correção do escritório sem alerta, e a metade da regra que cabe ao servidor ainda não foi construída.

**Escanear para confirmar o carro.**

Escolhi reaproveitar o escaneamento de VIN do check-in para o "Escanear por perto" de uma movimentação, em vez de uma segunda tela de scan: uma tela de câmera, um fluxo de permissão, e uma leitura que confere vale como "Estou com o carro".

O custo é que a tela de scan agora tem dois modos para manter.

**O check-in termina na triagem, não numa vaga.**

O desenho anterior terminava o check-in com o manobrista escolhendo uma vaga.

Mudei porque todo carro que chega é inspecionado antes de estacionar, então a ordem no app agora segue a ordem real: chegar, inspecionar, estacionar.

O custo são duas viagens e duas tarefas por carro que chega, e as telas antigas de "escolher vaga" ficaram no arquivo de design como substituídas.

**O seletor de vaga vive na movimentação.**

A sugestão de vaga saiu do check-in e foi para a movimentação que vem depois da triagem: o seletor abre na melhor opção com o motivo do escritório, e o manobrista pode escolher outra vaga na planta.

Escolher a vaga de destino com o motivo do escritório à vista funciona melhor do que adivinhar na portaria.

**"Não encontrado" pergunta antes.**

Como o relato chega à equipe toda, escolhi uma janela de confirmação antes de salvar.

Custa um toque a mais em cada relato real, e poupa o tempo dos outros num toque por engano.

**O app é só para manobristas.**

Decidi que os outros perfis ganham seus próprios apps depois, se precisarem, em vez de um app com telas por perfil.

Um gerente no pátio não consegue usar o app, nem para olhar, e uma conta que não é de manobrista é recusada com uma mensagem clara.

Em troca, há um único usuário para desenhar.

### Status

O app está construído e roda, mas **ainda não conversa com o backend**.

Toda tela lê dados de exemplo embutidos no app (um dia feliz, fixado em 10 de dezembro de 2026, 10:52), e a parte que envia as mudanças é um substituto que aceita tudo.

Nenhuma tarefa chega de um servidor, e nenhuma foto, posição ou mudança chega a um.

| | Estado |
| --- | --- |
| As telas e os fluxos descritos acima | Real |
| Salvar mudanças no celular, com a hora, e o chip aguardando ou sincronizado | Real |
| A fila de envio, as novas tentativas e a aba Sync | Real, testados contra o envio substituto |
| Mapa, escaneamento e câmera | Real no celular |
| Enviar ao servidor, receber tarefas, alertas push | Não construído |
| Upload de fotos, envio de posições GPS | Não construído (as fotos ainda não são guardadas em disco, só a contagem) |
| Entrar com contas reais | Não construído; em desenvolvimento o app abre direto no mapa |
| Leitura sem sinal | Funciona só porque os dados de exemplo são embutidos; o app não guarda cópia de dados do servidor |

A passagem dos dados de exemplo para o servidor real está planejada como um caminho curto:

```mermaid
flowchart LR
  A["Ligar os dados de cada tela<br/>ao servidor real"] --> B["Usar o relógio real<br/>no lugar do dia fixo de exemplo"]
  B --> C["Enviar as mudanças ao servidor<br/>na ordem em que aconteceram"]
  C --> D["Tratar erros do servidor<br/>e renovar a sessão"]
  D --> E["Ligar o login"]
```

Os primeiros passos trocam uma peça por trás de cada tela e não mudam nenhuma tela.

O envio e o tratamento de erros são onde está o trabalho de verdade.

O offline está provado para **escrita**, não para **leitura**.

A decodificação de VIN aceita qualquer VIN com cara de válido, mas só os poucos dos dados de exemplo voltam com marca e modelo.

A notificação de nova tarefa é local, disparada por uma chave de depuração.

Sobre qualidade, o app tem cerca de 1.600 testes automatizados e um pipeline que checa formatação, análise e testes a cada pull request (contei os testes; não rodei a suíte para esta página).

Ligar o app ao backend real é o próximo marco, e a primeira correção é enviar as mudanças na ordem em que aconteceram, entre todos os tipos.

<details>
<summary>Todas as telas do app (132)</summary>

**Entrar**

![Ícone do aplicativo](/images/projects/yardpilot/screens/app-launcher.webp)
![Abertura](/images/projects/yardpilot/screens/app-splash.webp)
![Entrar](/images/projects/yardpilot/screens/app-sign-in.webp)
![Entrar, com erro](/images/projects/yardpilot/screens/app-sign-in-error.webp)
![Entrar, conta bloqueada](/images/projects/yardpilot/screens/app-sign-in-locked.webp)
![Entrar, sem conexão](/images/projects/yardpilot/screens/app-sign-in-offline.webp)
![Esqueci a senha](/images/projects/yardpilot/screens/app-sign-in-forgot-password-sheet.webp)
![Esqueci a senha, sem número](/images/projects/yardpilot/screens/app-sign-in-forgot-password-no-number-sheet.webp)
![Sessão expirada](/images/projects/yardpilot/screens/app-session-expired.webp)

**Mapa do pátio**

![Visão geral](/images/projects/yardpilot/screens/app-yard-map.webp)
![Visão geral, carregando](/images/projects/yardpilot/screens/app-yard-map-overview-loading.webp)
![Permissão de localização](/images/projects/yardpilot/screens/app-yard-map-permission-location.webp)
![Permissão de localização, negada](/images/projects/yardpilot/screens/app-yard-map-permission-location-denied.webp)
![Permissão de notificações](/images/projects/yardpilot/screens/app-yard-map-permission-notifications.webp)
![Visão geral, painel recolhido](/images/projects/yardpilot/screens/app-yard-map-overview-sheet-minimized.webp)
![Estacionamento inteiro](/images/projects/yardpilot/screens/app-yard-map-overview-whole-parking-area.webp)
![Zoom 18](/images/projects/yardpilot/screens/app-yard-map-overview-zoom-18.webp)
![Zoom 19](/images/projects/yardpilot/screens/app-yard-map-overview-zoom-19.webp)
![Zoom 21](/images/projects/yardpilot/screens/app-yard-map-overview-zoom-21.webp)
![Visão em planta](/images/projects/yardpilot/screens/app-yard-map-overview-plan.webp)
![Somente satélite](/images/projects/yardpilot/screens/app-yard-map-overview-satellite-only.webp)
![Visão geral, sem conexão](/images/projects/yardpilot/screens/app-yard-map-overview-offline.webp)
![Sem conexão, zoom 19](/images/projects/yardpilot/screens/app-yard-map-overview-offline-zoom-19.webp)
![Busca em foco](/images/projects/yardpilot/screens/app-yard-map-search-focused.webp)
![Busca, digitando](/images/projects/yardpilot/screens/app-yard-map-search-typing.webp)
![Resultados da busca](/images/projects/yardpilot/screens/app-yard-map-search-results.webp)
![Resultados da busca, carregando](/images/projects/yardpilot/screens/app-yard-map-search-results-loading.webp)
![Resultados da busca, vazio](/images/projects/yardpilot/screens/app-yard-map-search-results-no-results.webp)
![Veículo encontrado](/images/projects/yardpilot/screens/app-vehicle-found.webp)
![Veículo encontrado, na triagem](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-in-triage.webp)
![Veículo encontrado, na oficina](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-in-workshop.webp)
![Veículo encontrado, painel recolhido](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-sheet-minimized.webp)
![Veículo encontrado, sem posição](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-no-position.webp)
![Veículo encontrado, longe do pátio](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-far-from-the-yard.webp)
![Trocar de pátio](/images/projects/yardpilot/screens/app-yard-map-switch-yard-sheet.webp)
![Camadas do mapa](/images/projects/yardpilot/screens/app-yard-map-layers-sheet.webp)
![Detalhe da zona](/images/projects/yardpilot/screens/app-yard-map-zone-detail-sheet.webp)

**Check-in**

![Início do check-in](/images/projects/yardpilot/screens/app-check-in-home.webp)
![Início, carregando](/images/projects/yardpilot/screens/app-check-in-home-loading.webp)
![Início, sem conexão](/images/projects/yardpilot/screens/app-check-in-home-offline.webp)
![Ler o chassi](/images/projects/yardpilot/screens/app-scan-vin.webp)
![Permissão da câmera](/images/projects/yardpilot/screens/app-check-in-scan-vin-permission-camera.webp)
![Ler o chassi, câmera desligada](/images/projects/yardpilot/screens/app-check-in-scan-vin-camera-off.webp)
![Ler o chassi, sem leitura](/images/projects/yardpilot/screens/app-check-in-scan-vin-cant-read.webp)
![Confirmar o veículo](/images/projects/yardpilot/screens/app-confirm-vehicle.webp)
![Confirmar, sem consulta](/images/projects/yardpilot/screens/app-check-in-confirm-not-looked-up.webp)
![Confirmar, já está no pátio](/images/projects/yardpilot/screens/app-check-in-confirm-already-in-yard.webp)
![Fotos de avarias](/images/projects/yardpilot/screens/app-damage-photos.webp)
![Adicionar avaria](/images/projects/yardpilot/screens/app-check-in-add-damage-sheet.webp)
![Editar avaria](/images/projects/yardpilot/screens/app-check-in-edit-damage-sheet.webp)
![Levar à triagem](/images/projects/yardpilot/screens/app-take-to-triage.webp)
![Escolher a vaga no mapa](/images/projects/yardpilot/screens/app-check-in-choose-spot-on-map.webp)
![Dirigir até a triagem](/images/projects/yardpilot/screens/app-check-in-drive-to-triage.webp)
![Dirigir até a triagem, chegou](/images/projects/yardpilot/screens/app-check-in-drive-to-triage-arrived.webp)
![Dirigir até a vaga, vaga ocupada](/images/projects/yardpilot/screens/app-check-in-drive-to-spot-spot-taken.webp)
![Check-in concluído](/images/projects/yardpilot/screens/app-check-in-done.webp)
![Check-in concluído, salvo offline](/images/projects/yardpilot/screens/app-check-in-saved-offline.webp)

**Tarefas**

![Minhas tarefas](/images/projects/yardpilot/screens/app-my-tasks.webp)
![Minhas tarefas, carregando](/images/projects/yardpilot/screens/app-tasks-my-tasks-loading.webp)
![Minhas tarefas, vazio](/images/projects/yardpilot/screens/app-tasks-my-tasks-empty.webp)
![Minhas tarefas, sem conexão](/images/projects/yardpilot/screens/app-tasks-my-tasks-offline.webp)
![Nova tarefa, no aplicativo](/images/projects/yardpilot/screens/app-tasks-new-task-arrives-in-app.webp)
![Nova tarefa, tela bloqueada](/images/projects/yardpilot/screens/app-tasks-new-task-lock-screen.webp)
![Detalhe da tarefa](/images/projects/yardpilot/screens/app-task-detail.webp)
![Detalhe da tarefa, mover para uma área](/images/projects/yardpilot/screens/app-tasks-task-detail-move-to-an-area.webp)
![Detalhe da tarefa, criada pelo YardPilot](/images/projects/yardpilot/screens/app-tasks-task-detail-created-by-yardpilot.webp)

**Mover**

![Nova vaga](/images/projects/yardpilot/screens/app-move-new-spot.webp)
![Escolher a vaga no mapa](/images/projects/yardpilot/screens/app-move-choose-spot-on-map.webp)
![Escolher a vaga, escolher a fileira](/images/projects/yardpilot/screens/app-move-choose-spot-on-map-pick-a-row.webp)
![Ir até o veículo](/images/projects/yardpilot/screens/app-move-go-to-vehicle.webp)
![Ir até o veículo, em uma área](/images/projects/yardpilot/screens/app-move-go-to-vehicle-in-an-area.webp)
![Ir até o veículo, fora da vaga](/images/projects/yardpilot/screens/app-move-go-to-vehicle-not-at-spot.webp)
![Procurar por perto](/images/projects/yardpilot/screens/app-move-scan-nearby.webp)
![Ir até o veículo, outro carro](/images/projects/yardpilot/screens/app-move-go-to-vehicle-not-this-car.webp)
![Dirigir até a nova vaga](/images/projects/yardpilot/screens/app-move-drive.webp)
![Dirigir, chegou](/images/projects/yardpilot/screens/app-move-drive-arrived.webp)
![Dirigir, vaga ocupada](/images/projects/yardpilot/screens/app-move-drive-spot-taken.webp)
![Dirigir, sem rua para seguir](/images/projects/yardpilot/screens/app-move-drive-to-new-spot-no-street-to-follow.webp)
![Dirigir, GPS fraco](/images/projects/yardpilot/screens/app-move-drive-weak-gps.webp)
![Dirigir, sem conexão](/images/projects/yardpilot/screens/app-move-drive-offline.webp)
![Dirigir até uma área](/images/projects/yardpilot/screens/app-move-drive-to-an-area.webp)
![Dirigir até uma área, chegou](/images/projects/yardpilot/screens/app-move-drive-to-an-area-arrived.webp)
![Movimentação concluída](/images/projects/yardpilot/screens/app-move-done.webp)
![Movimentação concluída, salva offline](/images/projects/yardpilot/screens/app-move-done-saved-offline.webp)

**Saída**

![Ir até o veículo](/images/projects/yardpilot/screens/app-exit-go-to-vehicle.webp)
![Fora da vaga](/images/projects/yardpilot/screens/app-exit-not-at-spot.webp)
![Procurar por perto, encontrado](/images/projects/yardpilot/screens/app-exit-scan-nearby-found.webp)
![Informar não encontrado](/images/projects/yardpilot/screens/app-exit-report-not-found-confirm.webp)
![Dirigir até a área de saída](/images/projects/yardpilot/screens/app-exit-drive-to-exit-area.webp)
![Dirigir até a área de saída, chegou](/images/projects/yardpilot/screens/app-exit-drive-to-exit-area-arrived.webp)
![Saída concluída](/images/projects/yardpilot/screens/app-exit-done.webp)
![Saída concluída, salva offline](/images/projects/yardpilot/screens/app-exit-done-saved-offline.webp)

**Veículos**

![Lista de veículos](/images/projects/yardpilot/screens/app-vehicles-list.webp)
![Lista de veículos, carregando](/images/projects/yardpilot/screens/app-vehicles-list-loading.webp)
![Lista de veículos, sem resultados](/images/projects/yardpilot/screens/app-vehicles-list-no-results.webp)
![Lista de veículos, sem conexão](/images/projects/yardpilot/screens/app-vehicles-list-offline.webp)
![Detalhe do veículo](/images/projects/yardpilot/screens/app-vehicle-detail.webp)
![Detalhe do veículo, carregando](/images/projects/yardpilot/screens/app-vehicles-detail-loading.webp)
![Detalhe do veículo, sem conexão](/images/projects/yardpilot/screens/app-vehicles-detail-offline.webp)
![Atualizar o status](/images/projects/yardpilot/screens/app-vehicles-update-status.webp)

**Sincronização**

![Sincronização](/images/projects/yardpilot/screens/app-sync.webp)
![Sincronização, carregando](/images/projects/yardpilot/screens/app-sync-loading.webp)
![Sincronização, atualizando o mapa](/images/projects/yardpilot/screens/app-sync-updating-map.webp)
![Sincronização, sem conexão](/images/projects/yardpilot/screens/app-sync-offline.webp)
![Sincronização, falhou](/images/projects/yardpilot/screens/app-sync-failed.webp)

**Perfil e ajustes**

![Perfil](/images/projects/yardpilot/screens/app-profile.webp)
![Perfil, carregando](/images/projects/yardpilot/screens/app-profile-loading.webp)
![Sair, confirmar](/images/projects/yardpilot/screens/app-profile-sign-out-confirm.webp)
![Sair, alterações pendentes](/images/projects/yardpilot/screens/app-profile-sign-out-pending-changes.webp)
![Aviso, longe do carro](/images/projects/yardpilot/screens/app-profile-dialog-far-from-the-car.webp)
![Ajustes](/images/projects/yardpilot/screens/app-settings.webp)
![Notificações](/images/projects/yardpilot/screens/app-settings-notifications.webp)
![Notificações, desligadas no celular](/images/projects/yardpilot/screens/app-settings-notifications-off-on-the-phone.webp)
![Idioma](/images/projects/yardpilot/screens/app-settings-language-sheet.webp)
![Mapa do pátio offline](/images/projects/yardpilot/screens/app-settings-offline-yard-map-sheet.webp)
![Atualizações do mapa](/images/projects/yardpilot/screens/app-settings-map-updates-sheet.webp)
![Unidades de distância](/images/projects/yardpilot/screens/app-settings-distance-units-sheet.webp)
![Visão padrão do mapa](/images/projects/yardpilot/screens/app-settings-default-map-view-sheet.webp)

**Ajuda**

![Central de ajuda](/images/projects/yardpilot/screens/app-help-center.webp)
![Central de ajuda, resposta aberta](/images/projects/yardpilot/screens/app-help-center-answer-open.webp)
![Falar com o suporte](/images/projects/yardpilot/screens/app-contact-support.webp)
![Enviar feedback](/images/projects/yardpilot/screens/app-send-feedback.webp)
![Enviar feedback, sem login](/images/projects/yardpilot/screens/app-send-feedback-signed-out.webp)
![Feedback enviado](/images/projects/yardpilot/screens/app-feedback-sent.webp)
![Informar um problema](/images/projects/yardpilot/screens/app-report-a-problem.webp)
![Informar um problema, com erro](/images/projects/yardpilot/screens/app-report-a-problem-error.webp)
![Informar um problema, sem login](/images/projects/yardpilot/screens/app-report-a-problem-signed-out.webp)
![Problema informado](/images/projects/yardpilot/screens/app-report-sent.webp)
![Sobre](/images/projects/yardpilot/screens/app-about.webp)
![Termos de uso](/images/projects/yardpilot/screens/app-terms-of-use.webp)
![Política de privacidade](/images/projects/yardpilot/screens/app-privacy-policy.webp)
![Licenças de código aberto](/images/projects/yardpilot/screens/app-open-source-licenses.webp)

</details>

## O painel do escritório

### Para que serve

O painel do escritório é onde quem trabalha na administração do pátio vê o pátio inteiro de uma vez e decide.

Os manobristas trabalham no celular, uma tarefa por vez.

O escritório vê todas as zonas, todos os manobristas e todos os veículos em uma tela e transforma o que vê em tarefas.

É um **painel web em Angular**, pensado primeiro para o navegador no desktop, com layouts de tablet e celular e tema claro e escuro.

Quatro papéis usam o painel:

| Papel | O que pode fazer no painel |
|---|---|
| **Viewer** (visualizador) | Vê tudo, não altera nada. |
| **Dispatcher** (despachante) | Cria, atribui e cancela tarefas, gerencia veículos, resolve alertas, edita e publica o mapa do pátio, gerencia manobristas. As configurações de segurança são só leitura. |
| **Yard manager** (gerente de pátio) | Tudo o que o despachante faz, mais a equipe (convidar pessoas, mudar papéis) e as configurações de segurança e de login. |
| **Admin** | Tudo o que o gerente faz, e abre qualquer pátio pelo seletor de pátio. O admin também cria usuários do escritório e redefine senhas, porque não existe redefinição por conta própria. |

Manobristas, gerentes, despachantes e visualizadores pertencem a um só pátio.

Só o admin trabalha entre pátios.

O painel esconde o que um papel não pode usar, e o servidor aplica as mesmas regras.

Manobristas não entram aqui: eles usam o app do celular.

### Um tour por área

A barra lateral tem sete áreas, mais Settings e Account.

Cada área tem um só trabalho: a visão geral só mostra o mapa ao vivo, os números ficam em Insights e as decisões ficam em Alerts.

As telas abaixo seguem essa ordem.

No carrossel, use as abas **Desktop**, **Tablet** e **Phone** para ver as mesmas telas nas três larguras.

![Entrar](/images/projects/yardpilot/web/sign-in.webp)
![Entrar (tablet)](/images/projects/yardpilot/web/tablet-sign-in.webp)
![Entrar (largura de celular)](/images/projects/yardpilot/web/mobile-sign-in.webp)
![Entrar: Erro ao entrar](/images/projects/yardpilot/web/sign-in-error.webp)
![Entrar: Entrar sem conexão](/images/projects/yardpilot/web/sign-in-offline.webp)
![Entrar: Entrar, conta bloqueada](/images/projects/yardpilot/web/sign-in-locked.webp)
![Entrar: Entrar, SSO não vinculado](/images/projects/yardpilot/web/sign-in-sso-not-linked.webp)
![Entrar: Entrar, redirecionamento SSO](/images/projects/yardpilot/web/sign-in-sso-redirect.webp)
![Entrar: Esqueci a senha](/images/projects/yardpilot/web/sign-in-forgot-password.webp)
![Entrar: Esqueci a senha, ajustado](/images/projects/yardpilot/web/sign-in-forgot-password-fixed.webp)
![Entrar: Falar com o suporte](/images/projects/yardpilot/web/sign-in-contact-support.webp)
![Entrar: Política de privacidade](/images/projects/yardpilot/web/sign-in-privacy-policy.webp)
![Entrar: Sessão expirada](/images/projects/yardpilot/web/session-expired.webp)
![Visão geral: Visão geral da operação](/images/projects/yardpilot/web/overview.webp)
![Visão geral das operações (tablet)](/images/projects/yardpilot/web/tablet-overview.webp)
![Visão geral das operações (largura de celular)](/images/projects/yardpilot/web/mobile-overview.webp)
![Visão geral: Aproximado, vista de planta](/images/projects/yardpilot/web/overview-zoomed-in-plan-view.webp)
![Visão geral: Aproximado](/images/projects/yardpilot/web/overview-zoomed-in.webp)
![Visão geral: Detalhe da zona](/images/projects/yardpilot/web/zone-detail.webp)
![Detalhe da zona (tablet)](/images/projects/yardpilot/web/tablet-zone-detail.webp)
![Detalhe da zona (largura de celular)](/images/projects/yardpilot/web/mobile-zone-detail.webp)
![Visão geral: Detalhe da vaga, carro estacionado](/images/projects/yardpilot/web/overview-spot-detail-car-parked.webp)
![Visão geral: Detalhe da vaga, vaga livre](/images/projects/yardpilot/web/overview-spot-detail-free-spot.webp)
![Visão geral: Detalhe da vaga, bloqueada](/images/projects/yardpilot/web/overview-spot-detail-blocked.webp)
![Visão geral: Erro no mapa](/images/projects/yardpilot/web/overview-map-error.webp)
![Visão geral: Aviso no mapa](/images/projects/yardpilot/web/overview-map-notice.webp)
![Visão geral: Ao vivo pausado](/images/projects/yardpilot/web/overview-live-paused.webp)
![Visão geral: Vazio, pátio novo](/images/projects/yardpilot/web/overview-empty-new-yard.webp)
![Visão geral: Carregando](/images/projects/yardpilot/web/overview-loading.webp)
![Despacho: Quadro de despacho](/images/projects/yardpilot/web/dispatch-board.webp)
![Quadro de despacho (tablet)](/images/projects/yardpilot/web/tablet-dispatch-board.webp)
![Quadro de despacho (largura de celular)](/images/projects/yardpilot/web/mobile-dispatch-board.webp)
![Despacho: Visão em tabela](/images/projects/yardpilot/web/dispatch-table.webp)
![Tabela de despacho (tablet)](/images/projects/yardpilot/web/tablet-dispatch-table.webp)
![Tabela de despacho (largura de celular)](/images/projects/yardpilot/web/mobile-dispatch-table.webp)
![Despacho: Veículos por etapa](/images/projects/yardpilot/web/dispatch-board-vehicles-by-stage.webp)
![Despacho: Atribuição em lote](/images/projects/yardpilot/web/dispatch-board-bulk-assign.webp)
![Despacho: Arrastar para atribuir](/images/projects/yardpilot/web/dispatch-board-drag-to-assign.webp)
![Despacho: Nova tarefa](/images/projects/yardpilot/web/new-task.webp)
![Nova tarefa (tablet)](/images/projects/yardpilot/web/tablet-new-task.webp)
![Nova tarefa (largura de celular)](/images/projects/yardpilot/web/mobile-new-task.webp)
![Despacho: Nova tarefa, para uma vaga](/images/projects/yardpilot/web/desktop-new-task-to-a-spot.webp)
![Despacho: Nova tarefa, para a oficina](/images/projects/yardpilot/web/desktop-new-task-to-workshop.webp)
![Despacho: Nova tarefa, para a oficina, forma no mapa](/images/projects/yardpilot/web/desktop-new-task-to-workshop-map-shape.webp)
![Despacho: Nova tarefa, erro no formulário](/images/projects/yardpilot/web/desktop-new-task-form-error.webp)
![Despacho: Detalhe da tarefa](/images/projects/yardpilot/web/desktop-dispatch-board-task-detail.webp)
![Despacho: Detalhe da tarefa, para uma área](/images/projects/yardpilot/web/desktop-dispatch-board-task-detail-to-an-area.webp)
![Despacho: Detalhe da tarefa, criada pelo YardPilot](/images/projects/yardpilot/web/desktop-dispatch-board-task-detail-created-by-yardpilot.webp)
![Despacho: Vazio](/images/projects/yardpilot/web/desktop-dispatch-board-empty.webp)
![Despacho: Carregando](/images/projects/yardpilot/web/desktop-dispatch-board-loading.webp)
![Despacho: Erro](/images/projects/yardpilot/web/desktop-dispatch-board-error.webp)
![Inventário: Inventário de veículos](/images/projects/yardpilot/web/inventory.webp)
![Inventário de veículos (tablet)](/images/projects/yardpilot/web/tablet-inventory.webp)
![Inventário de veículos (largura de celular)](/images/projects/yardpilot/web/mobile-inventory.webp)
![Inventário: Filtrado](/images/projects/yardpilot/web/desktop-inventory-filtered.webp)
![Inventário: Ações em lote e colunas](/images/projects/yardpilot/web/desktop-inventory-bulk-and-columns.webp)
![Inventário: Sem resultados](/images/projects/yardpilot/web/desktop-inventory-no-results.webp)
![Inventário: Vazio, pátio novo](/images/projects/yardpilot/web/desktop-inventory-empty-new-yard.webp)
![Inventário: Carregando](/images/projects/yardpilot/web/desktop-inventory-loading.webp)
![Inventário: Erro](/images/projects/yardpilot/web/desktop-inventory-error.webp)
![Inventário: Painel do veículo](/images/projects/yardpilot/web/vehicle-panel.webp)
![Painel do veículo (tablet)](/images/projects/yardpilot/web/tablet-vehicle-panel.webp)
![Painel do veículo (largura de celular)](/images/projects/yardpilot/web/mobile-vehicle-panel.webp)
![Inventário: Painel do veículo, carregando](/images/projects/yardpilot/web/desktop-vehicle-panel-loading.webp)
![Inventário: Painel do veículo, fotos](/images/projects/yardpilot/web/desktop-vehicle-panel-photos.webp)
![Inventário: Visualizador de fotos](/images/projects/yardpilot/web/desktop-inventory-photo-viewer.webp)
![Inventário: Painel do veículo, na oficina](/images/projects/yardpilot/web/desktop-vehicle-panel-in-workshop.webp)
![Inventário: Painel do veículo, vendido](/images/projects/yardpilot/web/desktop-vehicle-panel-sold.webp)
![Inventário: Adicionar veículo](/images/projects/yardpilot/web/desktop-inventory-add-vehicle.webp)
![Inventário: Adicionar veículo, chassi não consultado](/images/projects/yardpilot/web/desktop-inventory-add-vehicle-vin-not-looked-up.webp)
![Inventário: Adicionar veículo, chassi já no pátio](/images/projects/yardpilot/web/desktop-inventory-add-vehicle-vin-in-yard.webp)
![Inventário: Adicionar veículo, erro no formulário](/images/projects/yardpilot/web/desktop-inventory-add-vehicle-form-error.webp)
![Inventário: Veículo adicionado](/images/projects/yardpilot/web/desktop-inventory-vehicle-added.webp)
![Inventário: Veículo adicionado, ajustado](/images/projects/yardpilot/web/desktop-inventory-vehicle-added-fixed.webp)
![Inventário: Editar veículo](/images/projects/yardpilot/web/desktop-inventory-edit-vehicle.webp)
![Inventário: Editar veículo, erro no formulário](/images/projects/yardpilot/web/desktop-inventory-edit-vehicle-form-error.webp)
![Inventário: Remover veículo](/images/projects/yardpilot/web/desktop-inventory-remove-vehicle.webp)
![Alertas](/images/projects/yardpilot/web/alerts.webp)
![Alertas (tablet)](/images/projects/yardpilot/web/tablet-alerts.webp)
![Alertas (largura de celular)](/images/projects/yardpilot/web/mobile-alerts.webp)
![Alertas: Alertas, sincronização](/images/projects/yardpilot/web/desktop-alerts-sync.webp)
![Alertas: Alertas, falha na sincronização](/images/projects/yardpilot/web/desktop-alerts-sync-failed.webp)
![Alertas: Tarefa atrasada](/images/projects/yardpilot/web/desktop-alerts-overdue-task.webp)
![Alertas: Chassi já no pátio](/images/projects/yardpilot/web/desktop-alerts-vin-already-in-yard.webp)
![Alertas: Marcar como encontrado](/images/projects/yardpilot/web/desktop-alerts-mark-as-found.webp)
![Alertas: Vazio](/images/projects/yardpilot/web/desktop-alerts-empty.webp)
![Alertas: Carregando](/images/projects/yardpilot/web/desktop-alerts-loading.webp)
![Alertas: Erro](/images/projects/yardpilot/web/desktop-alerts-error.webp)
![Análises](/images/projects/yardpilot/web/insights.webp)
![Indicadores (tablet)](/images/projects/yardpilot/web/tablet-insights.webp)
![Indicadores (largura de celular)](/images/projects/yardpilot/web/mobile-insights.webp)
![Análises: Manobristas](/images/projects/yardpilot/web/desktop-insights-porters.webp)
![Análises: Tarefas](/images/projects/yardpilot/web/desktop-insights-tasks.webp)
![Análises: Vazio](/images/projects/yardpilot/web/desktop-insights-empty.webp)
![Análises: Carregando](/images/projects/yardpilot/web/desktop-insights-loading.webp)
![Análises: Erro](/images/projects/yardpilot/web/desktop-insights-error.webp)
![Editor de mapa: Editor do mapa do pátio](/images/projects/yardpilot/web/map-editor.webp)
![Editor do mapa do pátio (tablet)](/images/projects/yardpilot/web/tablet-map-editor.webp)
![Editor do mapa do pátio (largura de celular)](/images/projects/yardpilot/web/mobile-map-editor.webp)
![Editor de mapa: Pátio vazio](/images/projects/yardpilot/web/desktop-map-editor-empty-yard.webp)
![Editor de mapa: Carregando](/images/projects/yardpilot/web/desktop-map-editor-loading.webp)
![Editor de mapa: Níveis de zoom](/images/projects/yardpilot/web/desktop-map-editor-zoom-levels.webp)
![Editor de mapa: Ocupação](/images/projects/yardpilot/web/desktop-map-editor-occupancy.webp)
![Editor de mapa: Predefinições e camadas](/images/projects/yardpilot/web/desktop-map-editor-presets-and-layers.webp)
![Editor de mapa: Busca de camadas](/images/projects/yardpilot/web/desktop-map-editor-layers-search.webp)
![Editor de mapa: Vista de planta, mapa oculto](/images/projects/yardpilot/web/desktop-map-editor-plan-view.webp)
![Editor de mapa: Zona ou área?](/images/projects/yardpilot/web/desktop-map-editor-zone-or-area-popover.webp)
![Editor de mapa: Desenhando uma zona](/images/projects/yardpilot/web/desktop-map-editor-drawing-a-zone.webp)
![Editor de mapa: Desenhando uma zona, fileiras](/images/projects/yardpilot/web/desktop-map-editor-drawing-a-zone-rows.webp)
![Editor de mapa: Grade da zona](/images/projects/yardpilot/web/desktop-map-editor-zone-grid.webp)
![Editor de mapa: Zona desenhada](/images/projects/yardpilot/web/desktop-map-editor-zone-drawn.webp)
![Editor de mapa: Fileiras e colunas](/images/projects/yardpilot/web/desktop-map-editor-rows-and-columns.webp)
![Editor de mapa: Preencher esta zona](/images/projects/yardpilot/web/desktop-map-editor-fill-this-zone.webp)
![Editor de mapa: Preenchimento em bloco](/images/projects/yardpilot/web/desktop-map-editor-block-fill.webp)
![Editor de mapa: Preenchimento em bloco, usar predefinição](/images/projects/yardpilot/web/desktop-map-editor-block-fill-use-preset.webp)
![Editor de mapa: Preenchimento em bloco, vagas no caminho](/images/projects/yardpilot/web/desktop-map-editor-block-fill-spots-in-the-way.webp)
![Editor de mapa: Preenchimento em bloco, alça de rotação](/images/projects/yardpilot/web/desktop-map-editor-block-fill-rotate-handle.webp)
![Editor de mapa: Painel da zona, aba de fileiras](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-rows-tab.webp)
![Editor de mapa: Precisão](/images/projects/yardpilot/web/desktop-map-editor-precision.webp)
![Editor de mapa: Mudar o ângulo](/images/projects/yardpilot/web/desktop-map-editor-change-the-angle.webp)
![Editor de mapa: Rua curva](/images/projects/yardpilot/web/desktop-map-editor-curved-street.webp)
![Editor de mapa: Fileira espelhada](/images/projects/yardpilot/web/desktop-map-editor-row-mirrored.webp)
![Editor de mapa: Arrastando uma fileira](/images/projects/yardpilot/web/desktop-map-editor-dragging-a-row.webp)
![Editor de mapa: Desenhando uma rua](/images/projects/yardpilot/web/desktop-map-editor-drawing-a-street.webp)
![Editor de mapa: Rua posicionada](/images/projects/yardpilot/web/desktop-map-editor-street-placed.webp)
![Editor de mapa: Desenhando uma área](/images/projects/yardpilot/web/desktop-map-editor-drawing-an-area.webp)
![Editor de mapa: Área de serviço, escolher o tipo](/images/projects/yardpilot/web/desktop-map-editor-service-area-pick-a-kind.webp)
![Editor de mapa: Área de serviço, novo tipo](/images/projects/yardpilot/web/desktop-map-editor-service-area-new-kind.webp)
![Editor de mapa: Área de serviço, editar tipo](/images/projects/yardpilot/web/desktop-map-editor-service-area-edit-kind.webp)
![Editor de mapa: Área de serviço, excluir um tipo](/images/projects/yardpilot/web/desktop-map-editor-service-area-delete-kind.webp)
![Editor de mapa: Área de serviço, tipo personalizado no mapa](/images/projects/yardpilot/web/desktop-map-editor-service-area-custom-kind.webp)
![Editor de mapa: Obstáculos e proibido estacionar](/images/projects/yardpilot/web/desktop-map-editor-obstacles-and-no-parking.webp)
![Editor de mapa: Adicionar obstáculo, tipo e forma](/images/projects/yardpilot/web/desktop-map-editor-add-obstacle.webp)
![Editor de mapa: Obstáculo posicionado](/images/projects/yardpilot/web/desktop-map-editor-obstacle-placed.webp)
![Editor de mapa: Adicionar portão](/images/projects/yardpilot/web/desktop-map-editor-add-gate.webp)
![Editor de mapa: Adicionar proibido estacionar](/images/projects/yardpilot/web/desktop-map-editor-add-no-parking.webp)
![Editor de mapa: Painel da zona, código](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code.webp)
![Editor de mapa: Painel da zona, código em uso](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code-in-use.webp)
![Editor de mapa: Painel da zona, código ocupado, outro usado](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code-taken.webp)
![Editor de mapa: Painel da zona, código rejeitado](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code-rejected.webp)
![Editor de mapa: Renomear a zona?](/images/projects/yardpilot/web/desktop-map-editor-rename-the-zone.webp)
![Editor de mapa: Seleção por caixa](/images/projects/yardpilot/web/desktop-map-editor-box-select.webp)
![Editor de mapa: Vários selecionados](/images/projects/yardpilot/web/desktop-map-editor-several-selected.webp)
![Editor de mapa: Seletor de sobreposição](/images/projects/yardpilot/web/desktop-map-editor-overlap-chooser.webp)
![Editor de mapa: Ferramenta bloqueada](/images/projects/yardpilot/web/desktop-map-editor-tool-blocked.webp)
![Editor de mapa: Atalhos de teclado](/images/projects/yardpilot/web/desktop-map-editor-keyboard-shortcuts.webp)
![Editor de mapa: Erro de validação](/images/projects/yardpilot/web/desktop-map-editor-validation-error.webp)
![Editor de mapa: Erro de validação, números e códigos das vagas](/images/projects/yardpilot/web/desktop-map-editor-validation-error-spot-numbers.webp)
![Editor de mapa: Publicar](/images/projects/yardpilot/web/desktop-map-editor-publish.webp)
![Editor de mapa: Publicado](/images/projects/yardpilot/web/desktop-map-editor-published.webp)
![Editor de mapa: Descartar o rascunho?](/images/projects/yardpilot/web/desktop-map-editor-discard-the-draft.webp)
![Manobristas](/images/projects/yardpilot/web/porters.webp)
![Manobristas (tablet)](/images/projects/yardpilot/web/tablet-porters.webp)
![Manobristas (largura de celular)](/images/projects/yardpilot/web/mobile-porters.webp)
![Manobristas: Detalhe do manobrista](/images/projects/yardpilot/web/desktop-porters-porter-detail.webp)
![Manobristas: Adicionar manobrista](/images/projects/yardpilot/web/desktop-porters-add-porter.webp)
![Manobristas: Adicionar manobrista, erro](/images/projects/yardpilot/web/desktop-porters-add-porter-error.webp)
![Manobristas: Manobrista adicionado](/images/projects/yardpilot/web/desktop-porters-porter-added.webp)
![Manobristas: Editar manobrista](/images/projects/yardpilot/web/desktop-porters-edit-porter.webp)
![Manobristas: Remover manobrista](/images/projects/yardpilot/web/desktop-porters-remove-porter.webp)
![Manobristas: Manobrista removido](/images/projects/yardpilot/web/desktop-porters-porter-removed.webp)
![Manobristas: Vazio](/images/projects/yardpilot/web/desktop-porters-empty.webp)
![Manobristas: Carregando](/images/projects/yardpilot/web/desktop-porters-loading.webp)
![Manobristas: Erro](/images/projects/yardpilot/web/desktop-porters-error.webp)
![Configurações: Configurações, pátio](/images/projects/yardpilot/web/settings-yard.webp)
![Configurações do pátio (tablet)](/images/projects/yardpilot/web/tablet-settings-yard.webp)
![Configurações do pátio (largura de celular)](/images/projects/yardpilot/web/mobile-settings-yard.webp)
![Configurações: Configurações, pátio salvo](/images/projects/yardpilot/web/desktop-settings-yard-saved.webp)
![Configurações: Configurações, erro no formulário do pátio](/images/projects/yardpilot/web/desktop-settings-yard-form-error.webp)
![Configurações: Configurações, tarefas e alertas](/images/projects/yardpilot/web/desktop-settings-tasks-and-alerts.webp)
![Configurações: Configurações, notificações](/images/projects/yardpilot/web/desktop-settings-notifications.webp)
![Configurações: Configurações, segurança e acesso](/images/projects/yardpilot/web/desktop-settings-security-and-sign-in.webp)
![Configurações: Configurações, equipe](/images/projects/yardpilot/web/desktop-settings-team.webp)
![Configurações: Equipe, editar pessoa](/images/projects/yardpilot/web/desktop-settings-team-edit-person.webp)
![Configurações: Equipe, remover pessoa](/images/projects/yardpilot/web/desktop-settings-team-remove-person.webp)
![Configurações: Equipe, pessoa removida](/images/projects/yardpilot/web/desktop-settings-team-person-removed.webp)
![Configurações: Equipe, sem permissão](/images/projects/yardpilot/web/desktop-settings-team-no-permission.webp)
![Configurações: Configurações, carregando](/images/projects/yardpilot/web/desktop-settings-loading.webp)
![Notificações e menus: Seletor de pátio](/images/projects/yardpilot/web/desktop-yard-switcher.webp)
![Notificações e menus: Menu do perfil](/images/projects/yardpilot/web/desktop-profile-menu.webp)
![Notificações e menus: Painel de notificações](/images/projects/yardpilot/web/desktop-notifications-panel.webp)
![Notificações e menus: Painel de notificações, vazio](/images/projects/yardpilot/web/desktop-notifications-panel-empty.webp)
![Notificações e menus: Painel de notificações, carregando](/images/projects/yardpilot/web/desktop-notifications-panel-loading.webp)
![Notificações e menus: Painel de notificações, erro](/images/projects/yardpilot/web/desktop-notifications-panel-error.webp)
![Estados do sistema: Página 404 não encontrada](/images/projects/yardpilot/web/desktop-system-404.webp)
![Estados do sistema: 404, sem navegação](/images/projects/yardpilot/web/desktop-system-404-no-navigation.webp)
![Estados do sistema: 403 sem permissão](/images/projects/yardpilot/web/desktop-system-403.webp)
![Estados do sistema: Erro 500 do servidor](/images/projects/yardpilot/web/desktop-system-500.webp)
![Estados do sistema: Manutenção](/images/projects/yardpilot/web/desktop-system-maintenance.webp)
![Estados do sistema: Sem conexão](/images/projects/yardpilot/web/desktop-system-offline.webp)
![Conta e busca: Meu perfil](/images/projects/yardpilot/web/desktop-account-my-profile.webp)
![Conta e busca: Ajuda e suporte](/images/projects/yardpilot/web/desktop-account-help-and-support.webp)
![Conta e busca: Sair](/images/projects/yardpilot/web/desktop-account-sign-out.webp)
![Conta e busca: Busca](/images/projects/yardpilot/web/desktop-search.webp)
![Conta e busca: Busca, vários resultados](/images/projects/yardpilot/web/desktop-search-several-results.webp)
![Conta e busca: Busca, carregando](/images/projects/yardpilot/web/desktop-search-loading.webp)
![Conta e busca: Busca, sem resultados](/images/projects/yardpilot/web/desktop-search-no-results.webp)
![Conta e busca: Atalhos de teclado](/images/projects/yardpilot/web/desktop-account-keyboard-shortcuts.webp)

#### Operations overview

A tela inicial é um **mapa ao vivo do pátio**: imagem de satélite com a planta do pátio desenhada por cima.

As zonas são coloridas pela lotação, os manobristas aparecem como marcadores em movimento, e destinos de tarefas e áreas de saída são marcados.

Clicar em uma zona abre um painel lateral com suas fileiras, vagas livres e veículos mais recentes; com zoom próximo, um painel mostra a vaga individual.

Um menu de camadas alterna entre satélite com planta, só satélite e só planta.

Aqui o escritório não decide clicando; ele lê o pátio.

As posições dos manobristas chegam em lotes, então cada marcador mostra a última posição conhecida com a hora.

Um chip "Live" na barra superior diz se as atualizações estão chegando.

#### Dispatch board

É onde o trabalho é distribuído.

As tarefas aparecem em três visões: um **quadro** (Pending, Assigned, In progress, Done), uma **tabela** com motivo, rota, manobrista e horário limite, e uma visão de **veículos por etapa**.

O quadro tem uma coluna extra, "Porters on shift": soltar um cartão de tarefa sobre um manobrista atribui a tarefa.

O escritório pode criar uma tarefa para uma vaga, uma área de saída, a oficina ou o leilão, atribuir uma ou várias tarefas de uma vez, reatribuir, cancelar e abrir uma gaveta de detalhe.

Regras visíveis: um manobrista tem no máximo cinco tarefas abertas (o design o torna configurável, hoje o backend usa um cinco fixo), e tarefas não são enviadas a manobristas offline, a menos que uma configuração permita.

A sugestão "mais próximo" no backend real escolhe o manobrista online com menos tarefas, não o mais próximo geograficamente.

#### Vehicle inventory

Todos os veículos do pátio, com chip de status, filtros, seletor de colunas, exportação em CSV e mudança de status em lote.

O escritório adiciona, edita e remove veículos.

Um veículo é cadastrado digitando o VIN de 17 caracteres, que é decodificado para preencher o formulário; um VIN não pode estar duas vezes no pátio.

Não existe feed externo de estoque.

Abrir um veículo mostra a localização em um mapa pequeno, chaves, fotos do check-in, histórico de movimentos e tarefas, com as ações "Create move task" e "Send to exit area".

Uma **etiqueta de VIN** imprimível está desenhada com QR code e código de barras; hoje o backend real devolve a etiqueta como texto simples.

#### Alerts

As decisões que o escritório precisa tomar: carro não encontrado, VIN já no pátio, tarefa atrasada, celular offline com mudanças esperando, zona quase cheia.

Cada alerta tem um mapa pequeno e uma linha do tempo.

O despachante pode pedir a um manobrista que confira, marcar o carro como encontrado ou resolver o alerta.

Só os relatos de campo (um manobrista informando carro não encontrado) geram alertas de verdade; alertas de atraso, celular offline e zona cheia existem apenas como linhas de exemplo.

#### Insights

Os números, separados do mapa.

Três abas (Yard, Tasks, Porters), três períodos (hoje, 7 dias, 30 dias) e um filtro de zona.

Cartões e gráficos mostram check-ins por hora, tarefas concluídas por hora no prazo contra atrasadas, ocupação por zona e dias no pátio.

#### Yard map editor

O pátio é desenhado em **versões**.

O editor trabalha sobre um rascunho: zonas, fileiras, vagas, ruas, portões, obstáculos, áreas proibidas para estacionar, áreas de serviço e áreas de saída, com encaixe, preenchimento em bloco, desfazer e refazer.

O rascunho é salvo automaticamente e comparado com a versão publicada; nada muda para os celulares até alguém apertar **Publish**, que fica bloqueado enquanto a planta tiver erros, como zonas sobrepostas.

Uma versão publicada nunca muda, então uma tarefa iniciada em uma versão pode terminar nela.

O editor é só para desktop e tablet na horizontal.

O fluxo de rascunho e publicação do editor de mapa, visto do escritório:

```mermaid
flowchart LR
  E["Editar um rascunho"] --> A["Salvamento automático"]
  A --> D["Comparar com a versão publicada"]
  D --> V{"Planta válida?"}
  V -->|"não: corrigir erros"| E
  V -->|"sim"| P["Publicar nova versão"]
  P --> F["Celulares baixam"]
```

Repare que os celulares mantêm a versão antiga até a nova ser publicada.

#### Porters

A lista de manobristas com status, tarefa atual, última sincronização e o número de mudanças que o celular ainda não enviou.

Uma gaveta mostra um manobrista.

O escritório pode adicionar, editar e remover manobristas e redefinir a senha.

#### Settings e account

Settings tem cinco páginas: pátio, tarefas e alertas (prazos padrão, tarefas abertas por manobrista, limites), notificações, equipe e segurança, cada uma com uma barra para salvar ou descartar.

Equipe e segurança são limitadas ao gerente de pátio e ao admin.

Account reúne o perfil (com a escolha de tema), ajuda e atalhos de teclado.

Busca, painel de notificações e menu do perfil abrem a partir da barra superior, e o login tem estados para conta bloqueada, offline e sessão expirada.

### Três larguras, dois temas

| | Desktop (a partir de 1280 px) | Tablet (768 a 1279) | Celular (até 767) |
|---|---|---|---|
| Navegação | Barra lateral sempre aberta | Rail de ícones | Barra superior com menu, busca e sino |
| Painéis de detalhe | Painel lateral ao lado do conteúdo | Abre sobre o conteúdo com scrim | Página em tela cheia com botão voltar |
| Tabelas | Grade completa | Menos colunas | Cartões |
| Dispatch board | Quatro colunas mais manobristas | Duas colunas, rolagem lateral | Uma coluna por vez, em abas |
| Editor de mapa | Editor completo | Só na horizontal | Mapa só leitura e um aviso |

Tudo foi desenhado em **tema claro e escuro** com o mesmo layout; o carrossel mostra a versão escura quando o blog está no modo escuro.

### Decisões que moldaram o painel

- **Desktop primeiro.** Desenhei o painel em 1440 px e só depois os layouts de tablet e celular. O custo é que os layouts de celular são simplificados, e o editor de mapa não existe no celular: desenhar com precisão ali é uma experiência ruim, então o celular recebe um mapa só leitura.
- **Atribuir arrastando a tarefa para um manobrista.** O quadro tem uma coluna de manobristas para que atribuir seja um gesto só. Também dá para atribuir em lote e pela gaveta de detalhe.
- **O mapa é a tela inicial, e só o mapa.** Cada área tem um só trabalho: números vão para Insights, decisões para Alerts. O preço é um clique a mais para chegar aos números.
- **O mapa do pátio em versões que são publicadas.** As edições ficam em rascunho até a publicação, e versões publicadas são imutáveis, então os manobristas nunca veem um pátio pela metade. Os celulares mantêm a versão anterior até a nova estar disponível.
- **O admin é mais que um visualizador.** O projeto primeiro fez do admin um papel só de leitura entre pátios e depois o ampliou: o admin cria usuários do escritório e redefine senhas, porque não existe redefinição por conta própria.
- **Zonas de estacionamento e áreas de serviço são ferramentas separadas no editor.** O projeto fez isso porque usuários desenhavam um pátio de triagem como zona de estacionamento e recebiam vagas numeradas que não queriam.

### Status

O painel está **construído**: cada área tem uma página, em três larguras e dois temas.

Por padrão roda com **dados de exemplo**, em que qualquer senha entra e as mudanças são esquecidas ao recarregar.

Pode ser apontado para o backend real, mas **não foi executado contra esse backend como um todo**, e alguns serviços respondem com dados de exemplo ou simplificados (ocupação, insights, notificações).

O painel é construído contra um único contrato escrito da API, que também é a origem dos dados de exemplo e do código que fala com o servidor.

Repare que as mesmas telas rodam com dados de exemplo ou com o backend real, e que o build falha se o cliente divergir do contrato.

```mermaid
flowchart LR
  C["Contrato da API (um arquivo)"] --> G["Cliente gerado para o painel"]
  C --> M["Dados de exemplo"]
  C --> B["Interfaces do backend"]
  G --> P["Telas do painel"]
  M -->|"modo padrão"| P
  P -->|"modo backend"| R["Backend real"]
  CI["Verificação automática"] -->|"falha se o cliente diferir"| G
```

As atualizações ao vivo são um cliente completo, demonstrado no modo de exemplo com a reprodução de 14 eventos gravados; o backend real **ainda não tem um publicador ao vivo**, então nenhum evento chega no modo real.

Só relatos de campo criam alertas reais; os alertas de atraso, celular offline e zona cheia são de exemplo.

As fotos não são enviadas a um armazenamento, o login único (SSO) é simulado e o painel ainda não renova sessões.

Sem uma chave do Google Maps, a planta é desenhada sobre um fundo liso.

O painel é coberto por cerca de 1.900 testes unitários automatizados, além de testes em navegador que abrem cada área em três larguras e verificam que nada se sobrepõe nem é cortado.

## Nos bastidores: backend, dados e status

Esta parte é para quem quer saber o que está por trás das telas: o que o servidor faz, o que ele guarda e quanto disso é real hoje.

A versão curta: o servidor e seus bancos existem e respondem tudo o que o contrato descreve, mas o app do celular e o painel do escritório ainda não estão ligados a eles de ponta a ponta.

### O backend em palavras simples

O backend são **cinco serviços pequenos atrás de um único endereço**.

O app e o painel só falam com essa porta de entrada, que encaminha cada pedido ao serviço dono da resposta.

| Serviço | Pelo que responde |
|---|---|
| **Identity** | Quem é você: contas, login (senha, Employee ID, login corporativo simulado), sessões, perfil e preferências, a equipe do escritório, textos de suporte e legais |
| **Yard** | O formato do pátio: versões publicadas do mapa, o editor de mapa (rascunho, validação, comparação, publicação) e as configurações do pátio |
| **Operations** | O trabalho do dia: veículos, check-in, vagas e ocupação, tarefas, alertas, manobristas, dispositivos e as mudanças que os celulares enviam |
| **Notify** | As notificações do usuário do escritório e o canal ao vivo que empurra atualizações para um painel aberto |
| **Insights** | As três abas de análise (pátio, tarefas, manobristas) e a exportação em CSV |

```mermaid
flowchart LR
  App["App do celular"] --> N["Porta de entrada única"]
  Web["Painel do escritório"] --> N
  N --> ID["Identity"]
  N --> YD["Yard"]
  N --> OP["Operations"]
  N --> NT["Notify"]
  N --> IN["Insights"]
  ID --> D1[("Dados do Identity")]
  YD --> D2[("Dados do Yard")]
  OP --> D3[("Dados do Operations, com formas do mapa")]
  NT --> D4[("Dados do Notify")]
  IN --> D5[("Dados do Insights")]
  YD -. "chave pública" .-> ID
  OP -. "chave pública" .-> ID
  OP -.-> MQ["Broker de mensagens, planejado"]
  OP -.-> S3["Armazenamento de fotos, planejado"]
```

Repare que cada serviço tem seus próprios dados, e que as linhas cheias são o que roda hoje.

A única chamada entre serviços é a tracejada: os outros pedem ao Identity a chave pública para conferir os tokens de login.

As outras duas linhas tracejadas são planejadas, não construídas.

**A decisão: dividir por quem é dono de quais fatos.**

A arquitetura do projeto deu a cada serviço seus próprios dados, e mais ninguém pode lê-los ou alterá-los.

A exceção a uma divisão limpa é o Operations: tudo o que o lote de mudanças de um celular toca (veículos, tarefas, alertas, vagas) fica junto, para que esse lote pudesse ser gravado como uma unidade só.

A única chamada entre serviços hoje é os outros buscarem a chave pública do Identity para conferir os tokens de login.

O custo é honesto, e o veredito do próprio projeto é que a divisão é discutível para um único pátio: cinco programas para rodar em um notebook, cópias de fatos compartilhados que podem divergir (o Operations guarda uma cópia própria do mapa, por exemplo) e a cola entre serviços que ainda não foi construída.

Um único serviço com cinco módulos teria sido mais simples.

### O contrato vem primeiro

Antes de qualquer código, o projeto escreveu **um contrato de API** que descreve tudo o que o app e o painel podem pedir ao servidor: **124 operações**, cada uma com entradas, respostas, erros e quem pode chamá-la.

Ele também registra quais operações são só do painel (90), só do app (13) e de ambos (21), e quais papéis do escritório podem usar cada uma.

Desse único arquivo saiu todo o resto.

O app e o painel foram construídos sobre **dados de exemplo** gerados a partir do contrato (um cenário só: um pátio em Orlando numa tarde de dezembro, com mapa, veículos, manobristas, tarefas e alertas que batem entre si), e as interfaces do servidor foram geradas do mesmo arquivo.

Como as três partes dividem um arquivo, uma mudança no contrato quebra o build de quem ainda não acompanhou, em vez de aparecer como bug em produção.

O que os dados de exemplo e as verificações dão:

- **Uma demo funcionando antes de existir servidor.** O app e o painel rodaram inteiros sobre o cenário de exemplo.
- **Uma garantia de que os exemplos são válidos.** Cada resposta de exemplo é conferida contra o contrato, e as respostas são conferidas entre si (a mesma zona mostra os mesmos números em todo lugar).
- **Um servidor que não diverge em silêncio.** O roteamento para os cinco serviços é gerado do contrato, e o pipeline falha se a cópia versionada for diferente.

O contrato ainda se chama proposta, e há uma lista corrente do que o painel precisou e ele ainda não oferece (cerca de trinta itens, a maioria detalhes de mapa, configurações e alguns campos faltando).

```mermaid
flowchart LR
  C["O contrato da API"] --> B["Gerador de dados de exemplo"]
  B --> M["Respostas de exemplo: 124 operações"]
  M --> V["Validador"]
  C --> V
  M --> A["App: fontes de dados falsas"]
  M --> W["Painel: servidor de mentira em desenvolvimento"]
  C --> N["Painel: tipos gerados"]
  C --> K["Servidor: interfaces geradas"]
  K --> S["Os cinco serviços"]
```

Repare que o contrato é a única fonte escrita à mão: as respostas de exemplo, os tipos do painel e as interfaces do servidor são todos derivados dele, e o validador confere os exemplos contra ele.

| Área | O que cobre |
|---|---|
| **Identidade** | Login, sessões, meu perfil, configurações de segurança, a equipe do escritório, pedidos de suporte da tela de login |
| **Pátio e mapa** | O pátio, seu mapa publicado, o editor de mapa com rascunho, validação e publicação, configurações do pátio |
| **Veículos e tarefas** | Consultas do check-in, veículos e seu histórico, tarefas (criar, atribuir, cancelar), alertas, manobristas, vagas e ocupação |
| **Sincronização do celular** | As mudanças do dispositivo, buscar o que mudou no servidor, posição e sinal de vida de cada dispositivo |
| **Notificações e ao vivo** | As notificações do usuário do escritório e um canal ao vivo com 17 tipos de evento |
| **Insights** | As abas de pátio, tarefas e manobristas e a exportação em CSV |

#### Três fluxos, como o backend os vê

O primeiro fluxo é o celular de um manobrista enviando o que fez offline.

Repare que cada mudança leva seu próprio identificador, então uma repetição da mesma mudança recebe de volta a primeira resposta em vez de ser aplicada duas vezes, e que uma mudança pode terminar aplicada, aplicada com alerta ou com falha.

```mermaid
sequenceDiagram
  participant P as App do celular
  participant O as Operations
  participant D as Dados do Operations
  P->>O: Enviar minhas mudanças (por exemplo 2)
  O->>O: Conferir quem está pedindo
  loop cada mudança
    O->>D: Já vi esta mudança antes?
    alt já aplicada
      D-->>O: Resultado anterior
    else nova
      O->>D: Atualizar veículo, tarefa, histórico, alerta
      O->>D: Guardar o resultado
    end
  end
  O-->>P: Um resultado por mudança: aplicada, aplicada com alerta ou falha
```

O segundo fluxo é um despachante criando uma tarefa e atribuindo.

Repare nas regras que o usuário vê: o veículo precisa existir e não ter tarefa aberta, e um manobrista offline ou que já tem 5 tarefas abertas é recusado.

Atribuir "o mais próximo" na prática escolhe o de menor carga.

```mermaid
sequenceDiagram
  participant W as Despachante (painel)
  participant O as Operations
  participant D as Dados do Operations
  W->>O: Criar uma tarefa para um veículo
  O->>D: O veículo existe, sem tarefa aberta?
  O->>O: Escolher destino, conferir o manobrista
  O->>D: Salvar a tarefa, atualizar o veículo
  O-->>W: Tarefa criada (pendente ou atribuída)
  W->>O: Atribuir automaticamente
  O->>D: Quem está online ou livre?
  O->>O: Escolher quem tem menos tarefas abertas
  O->>D: Salvar responsável e status
  O-->>W: Tarefa atribuída, ou recusada se não houver manobrista disponível
```

O terceiro fluxo é um gerente publicando um novo mapa.

Repare que o rascunho é conferido duas vezes, que um rascunho baseado em versão antiga é recusado, e que publicar é um passo de tudo ou nada: a nova versão, seu registro de distribuição e um evento para depois são gravados juntos, e então o rascunho é apagado.

Ninguém lê esse evento ainda, então os celulares não são avisados.

```mermaid
sequenceDiagram
  participant W as Gerente (painel)
  participant Y as Yard
  participant D as Dados do Yard
  W->>Y: Conferir meu rascunho
  Y->>D: Sobreposições e contenção (formas do mapa)
  Y-->>W: Válido, ou uma lista de problemas
  W->>Y: Publicar (baseado na versão 214)
  Y->>Y: Conferir de novo, recusar se a base for antiga
  Note over Y,D: um passo de tudo ou nada
  Y->>D: Nova versão, distribuição, evento "mapa publicado"
  Y->>D: Remover o rascunho
  Y-->>W: Versão 215 publicada
```

### Os dados em linguagem simples

O sistema guarda um conjunto pequeno de coisas, e o diagrama mostra as principais.

```mermaid
erDiagram
    PATIO ||--o{ ZONA : tem
    ZONA ||--o{ VAGA : "é dividida em"
    PATIO ||--o{ VEICULO : guarda
    PATIO ||--o{ MANOBRISTA : emprega
    VEICULO ||--o{ TAREFA : "é movido por"
    MANOBRISTA ||--o{ TAREFA : "recebe"
    VEICULO ||--o{ ALERTA : "é assunto de"
    MANOBRISTA ||--o{ DISPOSITIVO : carrega
```

Um **pátio** tem zonas, uma **zona** tem vagas, e um **veículo** fica em uma vaga.

Uma **tarefa** move um veículo e pertence a um manobrista, um **alerta** diz que algo está errado com um veículo ou uma tarefa, e um **dispositivo** é o celular que o manobrista carrega.

Em volta disso estão as **versões do mapa** que o pátio publica (os celulares baixam a atual) e as **mudanças de sincronização** que os celulares enviam, cada uma registrada com seu resultado para que uma repetição seja reconhecida.

Duas regras que o próprio banco recusa quebrar: um VIN não pode estar duas vezes no mesmo pátio, e um e-mail ou Employee ID não pode ser usado duas vezes.

**Um banco por serviço** é uma decisão com preço visível.

Cada serviço tem seu banco e seu login, e o servidor de banco recusa a conexão de um serviço ao banco de outro.

Uma chave estrangeira nunca cruza bancos, então alguns fatos são copiados (o Operations guarda seu próprio registro do pátio) e ligados por combinação, não por chave.

O lugar de um veículo no mapa é guardado como formas reais de mapa: cada zona e cada vaga é um polígono em coordenadas do mundo real, com um ponto central.

Por isso o mesmo registro pode ser desenhado no mapa de satélite e responder "qual vaga é esta".

#### O modelo, serviço por serviço

Cada diagrama abaixo é o banco de um serviço, com as colunas que ajudam a entender o modelo.

Repare no que cada banco recusa sozinho: e-mail duplicado, um segundo VIN no mesmo pátio, um segundo rascunho de mapa para o mesmo pátio.

**Identity.**

As pessoas são contas, usuários do escritório ou manobristas, ligadas aos pátios que podem abrir.

As sessões guardam só um hash do token, e o histórico de logins e os contadores de bloqueio ficam privados a este serviço.

```mermaid
erDiagram
    yard ||--o{ account : "pátio atual"
    account ||--o{ account_yard : "pode abrir"
    yard ||--o{ account_yard : "aberto por"
    account ||--o{ account_legal : aceitou
    legal ||--o{ account_legal : é
    account ||--o{ refresh_session : tem
    account ||--o{ sign_in_entry : "tentou entrar"
    yard ||--|| security_settings : tem
    account ||--o{ support_request : pediu
    account {
        text kind "escritório ou manobrista"
        text email "único, sem diferenciar maiúsculas"
        text employee_id "único por pátio"
        text role "5 valores"
        text status "ativo, convidado, desativado"
        timestamptz locked_until
    }
    refresh_session {
        timestamptz expires_at
        boolean revoked
    }
    security_settings {
        int session_hours "1 a 720"
        int lockout_attempts "1 a 20"
        int lockout_minutes "1 a 1440"
    }
```

**Yard.**

O pátio guarda suas versões publicadas do mapa, o histórico, quantos celulares já atualizaram para cada uma, e no máximo um rascunho.

```mermaid
erDiagram
    yard ||--o{ map_package : "pacotes publicados"
    yard ||--o{ map_version : histórico
    yard ||--o{ map_rollout : distribuições
    yard ||--o| map_draft : "no máximo um"
    yard ||--|| settings_yard : tem
    yard ||--|| settings_tasks_alerts : tem
    yard {
        text name
        text time_zone
        int current_map_version "no mínimo 1"
    }
    map_package {
        int map_version "único por pátio"
        int base_version
    }
    map_rollout {
        int phones_total
        int phones_updated
    }
    settings_tasks_alerts {
        int max_open_tasks_per_porter "no mínimo 1"
    }
```

**Operations.**

É o trabalho do dia, e o único lugar que guarda formas do mapa.

Repare nas linhas de histórico (danos, atividade da tarefa, linha do tempo do alerta): nada é sobrescrito sem deixar rastro.

```mermaid
erDiagram
    yard ||--o{ zone : tem
    zone ||--o{ spot : tem
    yard ||--o{ vehicle : guarda
    yard ||--o{ porter : emprega
    vehicle ||--o{ task : "é movido por"
    porter ||--o{ task : "recebe"
    vehicle ||--o{ alert : "é assunto de"
    task ||--o{ alert : "é assunto de"
    porter ||--o{ device : carrega
    vehicle ||--o{ vehicle_damage : tem
    vehicle ||--o{ history_entry : tem
    task ||--o{ task_activity : tem
    alert ||--o{ alert_timeline : tem
    zone {
        text letter "único por pátio"
        text code "único por pátio"
        geometry shape "polígono no mapa"
    }
    spot {
        int row_number
        int number "único por zona"
        geometry shape "polígono no mapa"
        geometry center "ponto no mapa"
    }
    vehicle {
        text vin "único por pátio, exceto removido"
        text status "14 valores"
        timestamptz checked_in_at
    }
    task {
        text code "único"
        text status "5 valores"
        timestamptz due_at
        boolean overdue
    }
    alert {
        text type "7 valores"
        text alert_group "4 valores"
        text status "aberto ou resolvido"
    }
```

**Notify e Insights.**

São os menores: notificações por destinatário, e um conjunto de números guardado por aba de análise.

```mermaid
erDiagram
    recipient ||--o{ notification : recebe
    yard ||--o| insights_yard : aba
    yard ||--o| insights_tasks : aba
    yard ||--o| insights_porters : aba
    notification {
        text event
        boolean read
        timestamptz at
    }
```

#### Como os bancos são preparados

```mermaid
flowchart TB
  INIT["Script de preparo, roda uma vez"] -->|"cria cinco bancos e logins"| PG
  subgraph PG["Um servidor PostgreSQL com PostGIS"]
    DI[("identity")]
    DY[("yard")]
    DO[("operations")]
    DN[("notify")]
    DX[("insights")]
  end
  MIG["Migrações versionadas"] -->|"aplicadas quando um serviço inicia"| PG
  CHK["Verificador de banco"] -->|"nomes, sem editar migrações antigas, aplica em servidor novo"| MIG
```

Repare que as migrações são a única forma de a estrutura mudar, e que uma migração que já rodou nunca é editada: uma mudança é uma nova.

Todo banco também tem as duas tabelas de outbox para eventos, embora nada as leia ainda.

### O que é real, o que é dado de exemplo, o que falta

| Parte | Funcionando | Dados de exemplo | Só desenhado | Planejado |
|---|---|---|---|---|
| **App do celular** | Check-in, tarefas, fluxo de Mover, mapa, uma fila local de mudanças, leitura de VIN e regras do dígito verificador no aparelho | Toda fonte de dados é um falso sobre os arquivos de exemplo; o envio de sync é um stub; o login do manobrista aceita qualquer ID | Renovação de token, qualquer chamada ao backend, entrega de tarefas | Chamadas reais ao backend, push de novas tarefas |
| **Painel do escritório** | Contra os serviços reais: login, inventário, quadro de tarefas, alertas, configurações, equipe, editor de mapa, central de ajuda | Por padrão roda sobre o cenário de exemplo; o canal ao vivo reproduz uma sequência gravada | Um lugar para os pedidos de suporte chegarem | Renovação de token, caminho de deploy |
| **Backend** | As 124 operações sobre bancos reais; login por senha com bloqueio; papéis vindos do contrato; consultas de vagas com PostGIS | Ocupação, visão geral, insights, notificações e a maioria dos alertas são dados semeados; o login corporativo é simulado; o upload de foto devolve um endereço inventado | Regras ou temporizadores para alertas de atraso, offline e zona cheia | Push, um publicador ao vivo, armazenamento de objetos, um segundo pátio |
| **Banco de dados** | Cinco bancos, migrações versionadas, tabelas de outbox | Semeado a partir do cenário de exemplo | | Um relay que leia o outbox |
| **Landing page** | Nada construído | | A página completa e as páginas de produto | Construir e publicar |
| **CI** | Pipelines de app, painel, backend e banco em todo pull request, e um release Android | | | |

Alguns detalhes que um leitor atento deve saber:

- **Alertas.** Só os relatos de campo do celular criam alertas (carro não encontrado, achado em outro lugar, vaga ocupada, VIN já no pátio). Tarefas atrasadas, celulares offline e zonas cheias aparecem só como linhas semeadas.
- **Atribuição.** O backend dá a tarefa ao manobrista com menos carga, não ao mais próximo.
- **Sync.** Um lote de mudanças do celular não é gravado como uma unidade, e a regra "o celular vence quando o manobrista tocou o registro" está decidida, mas não implementada no servidor.
- **Etiqueta de VIN.** O backend devolve uma etiqueta simples com o código e o VIN em texto; o QR code e o código de barras estão só no design.
- **Ligação.** As partes **não estão conectadas de ponta a ponta**: uma mudança no celular não chega ao painel, uma tarefa não chega a um celular e uma publicação de mapa não chega aos celulares.

O que uma demo pode mostrar com verdade: o painel sobre o cenário de exemplo, o painel contra os serviços reais (a demo honesta mais forte), o celular sobre o cenário de exemplo e o servidor sozinho com seus testes.

### Qualidade

- **Backend:** 77 testes de integração rodam contra um PostGIS real em contêiner, não um substituto em memória, com nomes que dizem o comportamento ("uma zona que ainda tem carros não pode ser apagada").
- **App:** cerca de 1.600 testes automatizados, rodados nos temas claro e escuro.
- **Painel:** cerca de 1.900 testes unitários e de componente, mais testes no navegador que procuram elementos sobrepostos e texto cortado nas larguras de desktop, tablet e celular.
- **Nenhum teste cruza duas partes.** Um payload do celular nunca é enviado ao servidor real em um teste, e essa é a prova que falta.
- **Pipelines em todo pull request:** um para o app, um para o painel, um para o backend e um para o banco. Eles checam formatação, tipos, testes e um build de produção, confirmam que os arquivos gerados batem com o contrato, procuram segredos vazados e dependências vulneráveis, e aplicam todas as migrações em um banco novo. Um pipeline separado gera o release Android. Todo portão roda até o fim, então o comentário do pull request lista todas as falhas de uma vez.
- **Regras de arquitetura checadas por scripts:** a camada de domínio do app não pode depender da camada de telas, nenhuma feature do painel importa outra feature, e uma migração que já rodou não pode ser editada. Pessoas esquecem, e um script não.
- **As decisões ficam escritas** em registros curtos (ADRs) que dizem o que foi decidido e por quê. Nem todas foram construídas: algumas são propostas, e a tabela de status acima é a conferência.

```mermaid
flowchart LR
  PR["Pull request"] --> M["Checagens do app"]
  PR --> W["Checagens do painel"]
  PR --> E["Testes do painel no navegador"]
  PR --> B["Checagens do backend"]
  PR --> D["Checagens do banco"]
  M --> C["Workflows de comentário"]
  W --> C
  B --> C
  D --> C
  C --> S["Um comentário-resumo no pull request"]
  H["Push nas branches de release"] --> R["Pipeline de release"]
  R --> A["APK Android"]
  A --> G["Release no GitHub"]
```

Repare que o comentário é postado por uma etapa separada, para que o código de um pull request nunca ganhe permissão de escrita.

### O que vem a seguir

Os próximos passos estão ordenados por valor de integração, não por tela:

1. Um teste de contrato que envie os payloads reais do celular ao contrato, para os dois lados pararem de discordar sobre ids e formatos.
2. Uma fatia real de ponta a ponta: um veículo com check-in no celular aparece no inventário do painel.
3. Renovação de token nos dois clientes.
4. Sync seguro: cada mudança gravada nos seus próprios termos, e a regra de conflito implementada.
5. Serviços que publiquem eventos ao vivo, para o painel atualizar a partir de ações reais.
6. Tarefas que cheguem aos celulares, primeiro por consulta e depois por push.
7. Corrigir as cópias que divergiram entre serviços.
8. Segurança e preparo para deploy: sessão por cookie no painel, imagens, um destino na nuvem.

```mermaid
flowchart TD
  A["1 Teste de contrato dos payloads do celular"] --> B["2 Uma fatia real: check-in até a linha do inventário"]
  B --> C["3 Renovação de token nos dois clientes"]
  C --> D["4 Sync seguro: cada mudança gravada nos seus termos"]
  D --> E["5 Serviços publicam eventos ao vivo"]
  E --> F["6 Tarefas chegam aos celulares: consulta, depois push"]
  F --> G["7 Corrigir as cópias que divergiram entre serviços"]
  G --> H["8 Segurança e preparo para deploy"]
```

Mais adiante: um broker de mensagens para eventos entre serviços (deixado de fora de propósito, pois para um pátio uma chamada direta basta), armazenamento de objetos para fotos, push pelas plataformas dos celulares, a decodificação real do VIN, observabilidade e um segundo pátio.

A landing page, hoje só desenhada, é outro trabalho.
