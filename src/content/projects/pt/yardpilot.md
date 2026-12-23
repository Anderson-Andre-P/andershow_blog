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

O YardPilot gerencia **os veículos de um pátio**. Um app de celular ajuda os manobristas que dão entrada nos carros e os movimentam, e um painel web permite que o escritório distribua tarefas e acompanhe o pátio ao vivo. Todo carro é sempre encontrável e toda movimentação fica registrada.

É um produto inteiro, não uma tela isolada: um app Flutter, um painel Angular, cinco serviços Kotlin sobre PostgreSQL com PostGIS, um contrato OpenAPI que todos compartilham, uma landing page e o design por trás de tudo. Foi inspirado na empresa AutoNation. É um projeto independente de portfólio, sem nenhuma ligação com essa empresa.

**Também fui responsável pelo design de UI e UX.** Desenhei todas as telas do app, do painel e da landing page, em claro e escuro, antes de escrever o contrato da API e o código. As telas dizem o que o produto precisa fazer, o contrato é escrito a partir delas e as três implementações são construídas em cima desse contrato.

### O que ele faz

- **Check-in:** o manobrista escaneia o VIN, confirma o veículo e tira as fotos da condição. O carro vai para a área de triagem.
- **Tarefas:** o escritório cria tarefas de movimentação e as atribui aos manobristas, que as veem no celular e as cumprem passo a passo.
- **Pátio ao vivo:** um mapa de satélite com zonas, fileiras, vagas e ocupação, e os manobristas sobre ele.
- **Offline first:** o app continua funcionando sem sinal, e nada se perde.
- **Alertas:** um carro não encontrado, uma vaga ocupada, um VIN que já está no pátio e outros, para o escritório decidir.

### Onde ele está hoje

Todas as partes existem e são testadas isoladamente, mas as partes **ainda não estão ligadas de ponta a ponta**. O app roda em dados de exemplo, o painel roda em dados de exemplo por padrão e pode ser apontado para o backend de verdade, e o backend implementa as 124 operações do contrato, com algumas respostas populadas. Digo isso logo no início porque este estudo de caso é sobre como o sistema foi projetado e construído, e quero ser exato sobre o que roda hoje.

### Como ler este estudo de caso

- [Produto](#produto): o problema, as pessoas, a vida de um veículo e o que o produto deliberadamente não faz.
- [Design de UI e UX](#design-de-ui-e-ux): o design de UI e UX, o Design System e a landing page.
- [O app do manobrista](#o-app-do-manobrista): o que o manobrista faz e como funciona sem sinal.
- [O painel do escritório](#o-painel-do-escritório): como o escritório vê o pátio e decide, em três larguras de tela.
- [Nos bastidores: backend, dados e status](#nos-bastidores-backend-dados-e-status): o backend, o contrato da API, os dados, o que é real hoje e o que vem a seguir.

## Produto

Esta seção mostra para que serve o YardPilot, quem o usa e como um carro passa pelo pátio. Ao final, você consegue acompanhar um veículo do portão até a saída. As afirmações de status seguem o código e o README da raiz de 2026-12-22: todas as partes existem, mas ainda não estão ligadas de ponta a ponta.

### O problema e as pessoas para quem ele serve

Um pátio de veículos recebe centenas ou milhares de carros, estaciona cada um em zonas, fileiras e vagas, move os carros de lugar e despacha cada um por uma área de saída. A falha comum é simples: ninguém sabe exatamente onde um carro está, quem o está movendo ou por que ele não se moveu.

O objetivo é que **todo carro seja sempre encontrável e toda movimentação fique registrada**. O manobrista vai direto a qualquer carro, o escritório sabe onde cada carro está e quem trabalha nele, e o trabalho sai no prazo.

O YardPilot é um projeto full-stack de portfólio, **inspirado** na varejista de veículos AutoNation. Não tem relação com a empresa e não copia nada dela. A inspiração é só o tipo de operação: um grande pátio de carros com pessoas dirigindo-os de um lado para outro.

Três tipos de pessoa usam dois produtos que compartilham os mesmos dados.

| Pessoa | Usa | O que pode fazer |
|---|---|---|
| **Manobrista** | O app de celular (Android e iOS) | Dar entrada em veículos, executar tarefas de Move, atualizar um status, relatar problemas, encontrar qualquer carro, trabalhar sem sinal. Cada permissão pode ser ligada ou desligada por manobrista |
| **Despachante ou usuário do escritório** | O painel do escritório (navegador desktop primeiro) | Ver o pátio ao vivo, criar e atribuir tarefas, tratar alertas, gerenciar veículos, editar o mapa do pátio. O **gerente do pátio** também gerencia a equipe e é o único papel que convida pessoas. O **visualizador** vê tudo e não altera nada |
| **Admin** | O painel do escritório | Cria e edita usuários e manobristas, redefine senhas, abre qualquer pátio. Todos os outros pertencem a um único pátio |

Decidi que **o app de celular é só para manobristas**. Os outros papéis planejam e acompanham, e o painel já tem todos os dados que o app mostra. Assim há um único usuário para quem desenhar o app. O custo é que um gerente no pátio nem consegue olhar o app.

Manobristas entram com o ID de funcionário e usuários do escritório com o e-mail de trabalho. Não há redefinição de senha por conta própria: o admin redefine as senhas pelo painel.

### A ideia em uma imagem

O produto em uma frase: **um registro vivo e compartilhado de onde cada veículo está, mantido por quem os move, com um celular que nunca para de funcionar.**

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

Repare que o app e o painel falam com um só endereço, e o trabalho por trás é dividido em cinco serviços (identity, yard, operations, notify, insights), cada um com seu banco. O diagrama desenha um banco só para facilitar a leitura. As linhas pontilhadas são o contrato da API, que o app, o painel e o backend seguem, e a mensageria, que está planejada e ainda não é usada.

### Como um veículo passa pelo pátio

Um veículo tem um status por vez. As pessoas definem seis deles: Esperado, No pátio, Na área de saída, Pronto para sair, Não encontrado e Removido. Só o servidor define os demais, que pertencem às áreas de triagem, oficina e leilão que um pátio pode definir. Uma entrada nova termina na **área de triagem**, não direto numa vaga.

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

Repare nos dois caminhos de saída, por uma área de saída ou direto de uma vaga, e que Não encontrado sempre volta para No pátio. A saída da triagem é uma simulação projetada: o servidor deveria encerrar a triagem após um temporizador. Nada roda esse temporizador hoje, então o carro fica na triagem até o escritório movê-lo. Selos como "tarefa aberta" ou "mais de 21 dias" são derivados, não armazenados.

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

Repare que o celular salva primeiro e envia depois, então o manobrista nunca espera por sinal. As regras que o usuário vê:

- Um veículo pode ter só **uma tarefa aberta**, e um manobrista no máximo **5 tarefas abertas**.
- A sugestão de "manobrista mais próximo" é, na verdade, o manobrista online **com menos carga**. Manobristas offline e os que estão no limite são recusados.
- Se o manobrista não acha o carro, ele passa a Não encontrado, um alerta grave. A tarefa continua em andamento, bloqueada, e retoma com o mesmo manobrista quando o escritório marca o carro como achado.
- O mesmo VIN não pode estar duas vezes no pátio. Um conflito assim vira alerta para o escritório. O manobrista nunca vê uma tela de conflito, só "ainda não sincronizado" ou "falha na sincronização".

Hoje, as partes reais desse dia são o quadro de tarefas no painel, as telas de Move e as mudanças salvas no celular, e o tratamento no servidor dos passos de iniciar e estacionar. Faltam as ligações entre elas: não há push e o envio pela rede do celular é um stub, então uma tarefa criada no painel ainda não chega a um celular.

### O que o YardPilot deliberadamente não faz

- **Não é um sistema de leilão.** Não há dias de venda, listas de corrida, pistas, compradores nem resultados de venda, não há app de comprador nem acesso para visitantes externos. Um carro sai quando o escritório o remove ou um manobrista o leva a uma área de saída. Por que ele sai está fora do produto (decisão de 2026-12-12).
- **Sem feed de estoque externo.** Os veículos são criados no YardPilot, cada um com um VIN real de 17 caracteres. O design acrescenta uma etiqueta de VIN com QR code e código de barras para colar no para-brisa, mas o backend guarda só o VIN em texto, então ler um código está no design, não construído.
- **Áreas de triagem, oficina e leilão existem, o trabalho nelas não.** O YardPilot só sabe que um carro está numa dessas áreas. O servidor deve simular o trabalho ali, o que por enquanto é só uma ideia no papel.
- **Só desenhado, não construído:** a landing page, as notificações push, o armazenamento de fotos e os alertas de tarefa atrasada, celular offline e zona cheia. Esses alertas existem apenas como linhas de dados de exemplo.

### O que eu revisitaria

- **Ligar as partes.** A primeira prova é uma tarefa criada no painel aparecendo num celular, e uma mudança do celular aparecendo no painel.
- **Aplicar um lote de mudanças em conjunto** e implementar no servidor a regra "o celular vence".
- **Tornar os alertas reais.** Tarefas atrasadas, celulares offline e zonas cheias precisam de um temporizador e de uma regra, não de linhas de exemplo.
- **Rodar o trabalho simulado** na triagem, na oficina e no leilão, ou eliminar esses status.
- **Decidir como ir para a nuvem** e se há um limite de custo mensal. Hoje roda localmente.
- **Fechar uma regra pequena:** uma tarefa bloqueada, esperando um carro perdido, conta no limite de tarefas abertas do manobrista? Ainda está em aberto.

Esse é o produto. A seguir, o design de UI e UX mostra como o desenhei antes de construir.

## Design de UI e UX

Desenhei cada tela do YardPilot antes do contrato e antes do código. Esta seção mostra como o design funciona, o que o Design System guarda e como seus valores chegam ao código, e termina com a landing page, que está desenhada e não construída.

### Por que desenhei primeiro

Desenhar primeiro significa que uma mudança custa minutos numa tela, e não dias de código. O contrato e o código partem de telas que já concordam entre si, e um produto desenhado pode ser avaliado até por quem nunca o executa.

O arquivo de design é a fonte da verdade da interface, e toda mudança de UI é feita nele primeiro. Ele tem 13 páginas: um guia de estilo, uma biblioteca de componentes, o app do manobrista e o painel do escritório (o painel em largura desktop, tablet e celular), ambos em claro e escuro, as páginas da landing e uma página de conceitos e rascunhos descartados. Todo frame tem um número único no nome, como `W02.07` para o detalhe da tarefa no quadro de despacho na web e `13.03` para a tela "Concluído" do check-in no app. O número do módulo é o mesmo no design, nos documentos e na tabela de paridade, então um número significa uma tela para o designer, o desenvolvedor e o revisor.

### Projetando para o jeito de trabalhar de cada pessoa

Os princípios vêm de como as pessoas trabalham, não de uma preferência de estilo.

| Quem | Como trabalha | O que o design faz |
|---|---|---|
| **Manobrista** | Ao ar livre, uma mão livre, muitas vezes sem sinal | Quatro abas, passos curtos em tela cheia ("passo 2 de 3"), uma ação principal por tela, todo estado desenhado |
| **Despachante e gerente do pátio** | Numa mesa, querendo o pátio inteiro e o trabalho atrasado primeiro | Mapa ao vivo e quadro de despacho primeiro, contagem em cada chip, tabelas densas |
| **Visualizador** | Lê, não altera | As mesmas telas sem ações de edição, e uma página "Sem permissão" que diz o papel |

Cinco decisões decorrem disso.

- **Uma paleta e uma família tipográfica para o app e a web**, para que o manobrista e o escritório leiam o mesmo produto e uma mudança seja feita uma vez.
- **Texto curto na voz do pátio.** "Incline o celular, ligue a lanterna ou digite o VIN" aparece quando o reflexo impede a leitura, e todo escaneamento tem uma saída por digitação.
- **Toda lista e todo fluxo têm os estados vazio, carregando, erro e offline desenhados**, não só o caminho feliz. Offline é um estado de design, não um erro: o manobrista sempre sabe se o trabalho foi sincronizado ou salvo no celular, como a seção do app explica.
- **Para onde o carro vai sempre tem a mesma cara.** Todo mapa de tarefa mostra o ponto do manobrista, o pino do carro e uma bandeira verde de destino.
- **Um status nunca é só uma cor.** Os chips levam uma palavra e uma contagem, e os alvos de toque são de 44 por 44 em tablet e celular. É o único número de acessibilidade que o design documenta.

O vocabulário também é fixo: "área de saída" é o destino, e leilão é só um status de veículo. Um registro de decisões guarda cada pergunta de design com as opções e a resposta. Por exemplo, o manobrista pode definir só três status, porque triagem, oficina e leilão vêm do check-in e do escritório.

### O Design System

É a parte que eu mais gostaria que um programador lesse. O design system faz o app e o painel parecerem um só produto, e permite fazer uma mudança uma única vez. Ele vive no mesmo arquivo das telas, nas páginas Style Guide e Components, e o código lê seus valores.

#### Fundamentos

As cores são estilos nomeados por papel, não por matiz, e o app e a web compartilham uma paleta. O rosa é a única cor saturada e marca a ação a tomar. O azul-marinho carrega o texto e a barra lateral do painel.

| Papel | Valor | Usado para |
|---|---|---|
| Destaque | `#E41665` (rosa) | Botões, links, estados selecionados |
| Tinta | `#093352` (azul-marinho) | Títulos, texto principal, barra lateral |
| Texto secundário | `#4E4E56` | Subtítulos e metadados |
| Superfície | `#FFFFFF` | Cartões, folhas, painéis |
| Fundo | `#F5F5F5` | A página atrás dos cartões |
| Borda | `#CECECF` | Linhas finas |

Sucesso, alerta e perigo têm cada um uma cor forte, uma cor de texto e um tom, e chips e mapas acrescentam um azul, um roxo e um laranja. A tipografia é Inter em tudo, em duas escalas: 14 estilos no app, de um overline de 11 px a um display de 26 px, e uma escala menor e mais densa na web para tabelas. O espaçamento é múltiplo de 4. Os raios vão de 6 a 16 mais total, e a elevação tem três níveis: plano, cartão e pop. O frame do app é 390 por 844 e o da web é 1440 por 900. Os ícones são um conjunto preenchido e arredondado numa grade de 24 px, e o ícone do app é um pino branco com um carro sobre um degradê azul, desenhado para todos os tamanhos de loja e plataforma.

#### Componentes

Toda peça repetida da interface é um componente, desenhado uma vez e usado como instância em todo lugar. Estados e tamanhos são variantes de um só componente, então um botão não são quarenta desenhos separados. As famílias são ações (botões, botões de ícone), entradas (texto, busca, filtros), seleção (checkbox, radio, toggle, abas, chips), status (pílulas, os 15 status de veículo, estados ao vivo e de sync, tags de área), retorno (toasts, banners, skeletons, estados vazios, folhas de permissão), navegação (a barra lateral do painel, a barra inferior do app, barras do app, trilhos) e conteúdo (cartões de veículo e de tarefa, blocos de localização, linhas de lista, avatares).

A planta do pátio tem componentes próprios, porque o produto trata de vagas: uma célula de vaga com cinco estados (livre, ocupada, bloqueada, reservada, selecionada), um carro visto de cima em quatro tamanhos, e o kit do editor de planta, com uma barra de 12 ferramentas, camadas, ângulos predefinidos, itens de validação e uma escala com seta do norte.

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

#### Nomes e organização

Um arquivo com milhares de frames só é útil se duas pessoas acham a mesma tela pelo nome. As telas se chamam `W02.07 · Dispatch board · Task detail` na web (módulo, tela, estado), `13.03 · Check-in · Done` no app e `L07 · Landing · Live yard map` na landing. Uma cópia corrigida assume o número da tela que substitui. Cores, tipografia e espaçamento são estilos e variáveis, nunca valores literais. Os estilos de cor têm nome por papel (`color/accent`, `color/text-secondary`), os ícones são componentes nomeados pelo ícone, e as instâncias mantêm o vínculo com o componente principal. Ao lado do arquivo ficam notas escritas: um registro de decisões, um guia de nomes, um guia responsivo, um guia da landing e os documentos de auditoria.

#### Claro e escuro: um conjunto de papéis, dois conjuntos de valores

Não desenhei o tema escuro como um segundo design. Uma tela escura é a tela clara com a coleção de cores trocada para o modo Escuro, então layout, componentes e espaçamento são idênticos e só os valores mudam. Um componente nunca guarda uma cor literal, então não pode estar certo num tema e errado no outro. Toda tela do app e toda tela do painel desktop tem um gêmeo escuro, desenhado desde o início. Os boards do sistema em si mostram só o tema claro.

Alguns papéis mudam de significado, não só de valor. O rosa usado como texto vira branco nas superfícies escuras para passar no contraste, e os preenchimentos sólidos de ação são carmim no modo escuro, onde são azul-marinho no claro.

#### Do design ao código

Os mesmos valores chegam a duas implementações, e uma revisão contra o design devolve os erros primeiro ao arquivo.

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

Repare que o ciclo fecha no arquivo: quando o design está errado, o arquivo muda, não só o código.

No app do manobrista os tokens viram o tema Flutter: papéis de cor com um conjunto claro e um escuro, estilos de texto e escalas de espaçamento e de raio. Os widgets leem um papel, nunca um número ou cor literal. No painel, a mesma coleção de cores vira variáveis CSS, e a troca de tema troca seus valores. Os gráficos do painel leem as mesmas variáveis.

| Papel no design | App do manobrista | Painel do escritório |
|---|---|---|
| Variáveis de cor, Claro e Escuro | Papéis de cor do tema do app | Variáveis CSS sob um tema claro e um escuro |
| Sucesso, alerta, perigo | Um visual por status de veículo | Famílias de sucesso, alerta, erro e informação |
| Escala de texto | Estilos de texto no tema | Fonte base e um tamanho menor por componente |
| Escala de raio | 4 a 24 e total | Três raios (6, 10, 14) e uma pílula |
| Elevação | Sem sombras: bordas e tons | Uma sombra suave para painéis flutuantes e menus |
| Alvo de toque mínimo de 44 px | Não escala com a tela | Aplicado em tablet e celular |

O mapeamento tem limites. As escalas do arquivo e do código são próximas, mas não idênticas, e alguns valores do código, como o verde de sucesso, diferem um pouco das amostras do Style Guide. Quando o código e o design divergiram, a decisão foi escrita e um dos dois mudou.

### Um design, três larguras do painel

O painel tem três layouts em vez de uma página encolhida. Desenhei o desktop em 1440, o tablet em 768 e o celular em 390.

| | Desktop (1280 ou mais) | Tablet (768 a 1279) | Celular (até 767) |
|---|---|---|---|
| Navegação | Barra lateral sempre aberta | Trilho de ícones | Barra superior com folha de menu |
| Painéis de detalhe | Painéis laterais | Sobre o conteúdo com um véu | Páginas em tela cheia |
| Tabelas | Tabela completa | Menos colunas | Cartões com chip de status |
| Quadro de despacho | Quatro colunas mais os manobristas | Duas colunas | Abas com uma contagem cada |
| Editor de mapa | Editor completo | Só na horizontal | Mapa somente leitura e um aviso |

O editor de mapa é a única tela que não é responsiva de propósito: desenhar fileiras exige tela grande. Os frames de tablet e celular das telas de lista são rascunhos curtos com três linhas de exemplo, desenhados para fixar as regras de layout, e o tema escuro nessas larguras está completo só para conta, configurações e páginas de sistema. Uma passada completa em toda tela de lista nas duas larguras é a próxima tarefa de design.

### Como verifiquei o design

Não confiei só no meu olho, então o design passou por revisões escritas.

- **Paridade de telas.** Todo módulo do celular é mapeado a um equivalente web, ou a uma razão escrita de não ter um (a câmera do celular não tem gêmeo web).
- **Auditorias frame a frame** do painel (128 frames claros), do app, do design system e do tema escuro. Encontraram problemas reais: dados de exemplo que divergiam entre app e web, estados de componente faltando, um diálogo desenhado fora do frame, um chip verde "Ao vivo" numa tela de erro. Os achados altos foram corrigidos no arquivo, e a maior parte dos médios e baixos foi reportada, não corrigida.
- **Comparação claro e escuro.** Os nomes dos frames dos dois temas batem por módulo depois que duas pequenas lacunas foram fechadas. Isso prova que os dois frames existem, não que o conteúdo é idêntico.
- **Contraste.** O texto rosa em superfícies escuras era fraco demais (2,9 a 4,3 para 1, onde 4,5 é o limite AA), então seu valor escuro virou um rosa mais claro.
- **Quando design e implementação divergem**, o mock vencia; uma falha de design achada na revisão de código era corrigida primeiro no arquivo.

### A landing page

**A landing page está desenhada e documentada, não construída.** As duas páginas de landing (claro e escuro) e as notas escritas existem. Não há site de marketing, rota nem componente no repositório, e o endpoint do formulário de demo está descrito mas não existe. O que segue descreve um design.

O propósito é explicar em uma tela o que é o YardPilot e levar o visitante a **Book a demo**. O público é quem comanda um pátio de veículos (grupos de concessionárias, pátios de recondicionamento, pátios de locação e de frota, pátios de apreensão e de sucata), que julga uma ferramenta por ela substituir rádios, pranchetas e planilhas. Parti da estrutura de dois produtos reais de frota. A primeira versão copiou só essa estrutura e ficou sem graça, então a segunda ganhou um ponto de vista.

A ordem da home é o seu argumento. Um cabeçalho com o único botão rosa **Book a demo** leva a um hero ("Know where every car is. Before anyone asks."), depois às três perguntas que todo pátio faz (onde está o carro, quem move o quê, o celular sincronizou). Segue um tour do app, do quadro e do mapa, depois um dia no pátio do check-in das 7h ao resumo da noite, e a promessa offline, a mais forte. Continua com uma comparação com rádios, pranchetas e planilhas, um bloco por papel, as objeções respondidas, e um último "See your yard live in 30 minutes".

O texto é curto e concreto, na voz do pátio ("Three taps from the gate to the spot"). Ele cuida do que não afirma: os três planos dizem "Talk to us" porque nenhum preço foi dado, nenhum número de clientes é alegado, e blocos cinza marcam as imagens e o caso de cliente que ainda virão. O site usa o rosa como cor primária, para se distinguir do azul-marinho do produto, com Inter e telas reais do produto como imagem. Toda página desktop tem um gêmeo escuro, e abaixo de 1024 px as páginas são de uma coluna. A versão tablet é um rascunho, a página mobile alargada. São 23 frames de landing ao todo.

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

O design é só metade da história: o app do manobrista é onde ele encontra o pátio, com um celular numa mão e muitas vezes sem sinal.

## O app do manobrista

Esta é a parte do YardPilot que fica no bolso de quem trabalha no pátio, para Android e iOS.

Você vai ver o que o manobrista faz num turno, como o app continua funcionando quando o sinal cai, como ele é construído e o que é real hoje.

É um app de celular porque o trabalho acontece ao ar livre, a pé ou ao volante, com uma mão livre, num pátio de metal e concreto onde o sinal vai e volta. Gerentes, despachantes e administradores usam o painel do escritório.

### O que o manobrista faz num turno

A área logada tem cinco abas: **Mapa**, **Tarefas**, **Check-in**, **Veículos** e **Sync**.

Todo o resto (um passo do check-in, um passo de uma movimentação, o perfil, as configurações e a ajuda) abre como tela cheia sobre as abas.

Toda tela existe em claro e escuro, e o app segue a configuração do celular.

#### Entrar e o mapa do pátio

O manobrista entra com o Employee ID que o escritório deu e uma senha, com a opção "manter conectado" e um jeito de pedir nova senha.

Entrar exige conexão; depois disso o app abre direto no mapa.

As páginas de ajuda abrem sem sessão, então quem ficou travado ainda alcança o suporte.

O mapa é a primeira coisa que o manobrista vê: o pátio em imagem de satélite, cada zona colorida pela ocupação (por exemplo `A 82%` ou `C 97%`), uma busca por VIN ou número de estoque e uma linha que diz "5 tarefas atribuídas a você".

Buscar um VIN encontra o carro e centraliza o mapa nele, com zona, fileira e vaga.

O mapa mostra mais detalhes conforme o zoom: primeiro o contorno do pátio, depois zonas, ruas, cada vaga, os carros e, por fim, o número de cada vaga.

O escritório desenha a planta do pátio no painel, e o celular guarda uma cópia da versão mais recente, então o mapa abre mesmo sem sinal.

![Sign in with the Employee ID](/images/projects/yardpilot/screens/app-sign-in.webp)
![The yard map with zones and occupancy](/images/projects/yardpilot/screens/app-yard-map.webp)
![A searched vehicle found on the map](/images/projects/yardpilot/screens/app-vehicle-found.webp)

#### Check-in de um carro na portaria

A aba Check-in lista os check-ins do dia e começa um novo em quatro passos, com uma barra de progresso em cada tela:

1. **Escanear o VIN.** A câmera lê o código de barras do para-brisa ou da coluna da porta do motorista. Se não conseguir (reflexo, ângulo ruim), o app avisa depois de alguns segundos e o manobrista digita os 17 caracteres.
2. **Confirmar o veículo.** Ano, marca, modelo, cor, número de estoque e onde ficaram as chaves.
3. **Fotos de condição.** Quatro ângulos são obrigatórios (frente, traseira, lado do motorista, lado do passageiro), mais quantas avarias houver, cada uma com suas fotos.
4. **Levar à triagem.** O carro vai para a área de triagem e recebe a vaga depois.

Um **VIN não pode estar duas vezes no pátio**, então um VIN que já está lá interrompe o check-in e pergunta o que fazer, em vez de criar um segundo registro.

O próprio celular decodifica o VIN, então os primeiros passos funcionam sem sinal.

A checagem contra o resto do pátio acontece quando o check-in é enviado. Uma duplicidade achada nessa hora vira alerta para o escritório, nunca uma tela de conflito para o manobrista.

Sem sinal, a última tela diz que o check-in foi **salvo no celular** e será sincronizado quando o sinal voltar.

![Check-in home with today's check-ins](/images/projects/yardpilot/screens/app-check-in-home.webp)
![Scan VIN: barcode detected](/images/projects/yardpilot/screens/app-scan-vin.webp)
![Confirm the decoded vehicle](/images/projects/yardpilot/screens/app-confirm-vehicle.webp)
![Condition photos and damages](/images/projects/yardpilot/screens/app-damage-photos.webp)
![Take the car to the triage area](/images/projects/yardpilot/screens/app-take-to-triage.webp)
![Check-in done, saved on the phone while offline](/images/projects/yardpilot/screens/app-check-in-saved-offline.webp)

#### Mover um carro numa tarefa

O escritório envia tarefas ao manobrista. Nesta versão, toda tarefa é uma **movimentação**: levar o veículo V do lugar A ao lugar B, por um motivo escolhido de uma lista fixa. Um lugar é uma vaga (como `C · R4 · S17`) ou uma área (triagem, oficina, área de saída).

A aba Tarefas ordena pelo horário limite, destaca o que está atrasado e filtra por A fazer, Movimentações, Para área de saída e Concluídas.

Um manobrista tem **no máximo 5 tarefas abertas** por vez (o design deixa o escritório mudar esse número, mas hoje o backend usa um 5 fixo). Tarefas não são enviadas a um manobrista com o celular offline, a menos que o escritório permita.

Tocar em Iniciar leva o manobrista pela movimentação:

1. **Uma nova vaga, se a tarefa não tem.** O seletor de vaga abre na melhor opção, com o motivo do escritório, e o manobrista pode escolher outra vaga na planta.
2. **Ir até o carro.** A pé, o app mostra distância e direção, sem linha no mapa, porque o caminho mais curto a pé costuma passar entre os carros estacionados.
3. **"Estou com o carro."** O manobrista pode escanear o carro por perto para confirmar que é o certo.
4. **Dirigir até a vaga.** A rota segue as ruas do pátio e respeita as ruas de mão única.
5. **"Estacionei aqui."** A tarefa termina e a vaga do carro é atualizada para todos.

Três coisas podem sair diferente, e cada uma tem uma regra.

Se o carro **não está na vaga**, o manobrista escaneia por perto: quando o VIN confere, a vaga do carro é corrigida e a movimentação segue dali.

Se o carro **não é encontrado**, "Não encontro" pede confirmação antes, porque o relato chega ao escritório e à equipe toda. Confirmado, o carro fica como **Não encontrado**, a tarefa é bloqueada e o manobrista volta à lista para pegar a próxima.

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

#### Encontrar qualquer carro do pátio

A aba Veículos lista os carros do pátio com filtros (todos, no pátio, na área de saída, prontos).

Um carro abre com zona, fileira e vaga, onde estão as chaves (na caixa de chaves, num gancho, ou com o veículo), o histórico de movimentações, **Atualizar status** e **Ver no mapa**.

O manobrista só define os status que descrevem o que ele fez, como estacionado. O servidor define os posteriores (em triagem, na oficina, em leilão, vendido) ao fim da triagem, de um reparo ou de um leilão.

Atualizar status também funciona sem sinal.

![The vehicles list](/images/projects/yardpilot/screens/app-vehicles-list.webp)
![Vehicle detail with keys and history](/images/projects/yardpilot/screens/app-vehicle-detail.webp)

#### Sync, perfil e ajuda

A aba Sync é onde o desenho offline fica visível: um cartão de status (tudo sincronizado, mudanças esperando, falhou ou um mapa mais novo baixando), a versão do mapa do pátio guardada no celular e a lista do que está esperando ou foi enviado hoje. Uma mudança recusada pelo servidor aparece como falha, com o botão Tentar de novo.

O perfil tem os dados do manobrista e o sair, que avisa quando ainda há mudanças esperando envio. As configurações cobrem notificações, idioma, unidades de distância, a visão padrão do mapa e o tema. A área de ajuda tem central de ajuda com artigos, contato com o suporte, feedback, relatar um problema, sobre e os documentos legais.

![Sync tab while offline, with four changes queued](/images/projects/yardpilot/screens/app-sync-offline.webp)
![Sync tab with everything sent](/images/projects/yardpilot/screens/app-sync.webp)
![Profile and account](/images/projects/yardpilot/screens/app-profile.webp)
![Settings](/images/projects/yardpilot/screens/app-settings.webp)
![Help center](/images/projects/yardpilot/screens/app-help-center.webp)

Todas essas ações podem acontecer sem sinal, e a próxima parte mostra como.

### Como o app continua funcionando sem sinal

O manobrista deve poder tocar em "Estacionei aqui" e seguir em frente, com ou sem sinal. Por isso o app é **offline first**: a mudança é escrita primeiro no celular, marcada com a hora em que o manobrista a fez, e a tela confirma "Salvo neste celular, sincroniza quando o sinal voltar".

Um **chip de status** ao lado do avatar, em todas as abas, mostra como as coisas estão: verde **Sincronizado**, amarelo **Aguardando** (com o número de mudanças), vermelho quando uma mudança foi recusada, violeta enquanto algo está saindo. Quando o sinal volta, o celular envia sozinho o que estava esperando.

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

A lista de espera esvazia conforme o servidor confirma. Os registros locais ficam, então uma tarefa que o manobrista acabou de estacionar já aparece estacionada em todas as listas.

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

Um envio que falha é repetido sozinho, com pausas crescentes. Só uma recusa com motivo vira Falhou e espera pelo manobrista.

Duas promessas vêm junto.

**Nada se perde**: a mudança fica no celular até o servidor confirmar, não importa quanto demore, e mantém a hora original.

**Nada é pedido duas vezes**: se uma resposta se perde no caminho, enviar a mesma mudança de novo não causa dano, e o manobrista nunca vê uma tela de conflito.

O app só envia enquanto está aberto; um app fechado envia na próxima vez que abrir.

Esse é o comportamento. Agora, como o código se organiza para entregá-lo.

### Como o app é construído

O app é dividido por funcionalidade (mapa, check-in, tarefas, veículos, sync e assim por diante), e cada funcionalidade tem as mesmas camadas. As telas nunca chegam direto aos dados, e as regras de negócio não dependem dos plugins do celular, então uma fonte de dados falsa troca pelo servidor real em um só lugar. Verificações automáticas quebram o build se uma funcionalidade viola essa regra.

```mermaid
flowchart LR
  P["Telas"] --> A["Lógica da tela<br/>(um Bloc por tela)"]
  A --> D["Regras e casos de uso<br/>(sem plugins do celular)"]
  DA["Fontes de dados<br/>(dados de exemplo hoje, servidor depois)"] --> D
  W["Ligações na partida"] -.->|"conecta"| DA
  W -.->|"conecta"| A
```

Quando algo dá errado, o app transforma o erro técnico numa mensagem clara para o manobrista, como "Sem conexão. Tente de novo em instantes." ou "Sua sessão expirou. Entre de novo.".

```mermaid
flowchart LR
  R["Rede ou armazenamento<br/>do celular falha"] --> U["O caso de uso captura"]
  U --> RES["Resultado: sucesso ou falha<br/>com uma mensagem"]
  RES --> B["A tela mostra o estado<br/>ou a mensagem"]
```

Outras mensagens cobrem Employee ID ou senha errados ("Employee ID ou senha incorretos.") e conta bloqueada ("Tentativas demais. A conta foi bloqueada."). Com o app explicado, resta saber quanto dele é real.

### O que é real hoje e o que não é

O app está construído e roda, mas **ainda não conversa com o backend**.

Toda tela lê dados de exemplo embutidos no app (um dia feliz, fixado em 10 de dezembro de 2026, 10:52), e a parte que envia as mudanças é um substituto que aceita tudo. Nenhuma tarefa chega de um servidor, e nenhuma foto, posição ou mudança chega a um.

**Real**:

- As telas e os fluxos descritos acima.
- Salvar mudanças no celular, com a hora, e o chip aguardando ou sincronizado.
- A fila de envio, as novas tentativas e a aba Sync, testados contra o envio substituto.
- Mapa, escaneamento e câmera, no celular.

**Não construído**:

- Enviar ao servidor, receber tarefas e alertas push.
- Upload de fotos e envio de posições GPS (as fotos ainda não são guardadas em disco, só a contagem).
- Entrar com contas reais; em desenvolvimento o app abre direto no mapa.

O offline está provado para **escrita**, não para **leitura**. A leitura sem sinal funciona só porque os dados de exemplo são embutidos; o app não guarda cópia de dados do servidor.

A decodificação de VIN aceita qualquer VIN com cara de válido, mas só os poucos dos dados de exemplo voltam com marca e modelo. A notificação de nova tarefa é local, disparada por uma chave de depuração.

A passagem dos dados de exemplo para o servidor real está planejada como um caminho curto:

```mermaid
flowchart LR
  A["Ligar os dados de cada tela<br/>ao servidor real"] --> B["Usar o relógio real<br/>no lugar do dia fixo de exemplo"]
  B --> C["Enviar as mudanças ao servidor<br/>na ordem em que aconteceram"]
  C --> D["Tratar erros do servidor<br/>e renovar a sessão"]
  D --> E["Ligar o login"]
```

Os primeiros passos trocam uma peça por trás de cada tela e não mudam nenhuma tela. O envio e o tratamento de erros são onde está o trabalho de verdade, e a primeira correção é enviar as mudanças na ordem em que aconteceram, entre todos os tipos.

Sobre qualidade, o app tem cerca de 1.600 testes automatizados e um pipeline que checa formatação, análise e testes a cada pull request (contei os testes; não rodei a suíte para esta página).

Ligar o app ao backend real é o próximo marco, e o painel do escritório é a outra metade dessa história.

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

Os manobristas trabalham no celular, uma tarefa por vez. O escritório precisa do contrário: o pátio inteiro de uma vez e um lugar para transformar o que vê em tarefas. Esta seção percorre o painel como corre um dia no escritório.

### Quem usa

O painel é um **app web em Angular**, pensado primeiro para o navegador no desktop, com layouts de tablet e celular e tema claro e escuro. Manobristas não entram aqui, eles usam o app do celular. Quatro papéis do escritório usam o painel:

| Papel | O que pode fazer |
|---|---|
| **Viewer** (visualizador) | Vê tudo, não altera nada. |
| **Dispatcher** (despachante) | Cuida de tarefas, veículos, alertas, mapa do pátio e manobristas. As configurações de segurança são só leitura. |
| **Yard manager** (gerente de pátio) | Tudo o que o despachante faz, mais a equipe e as configurações de segurança e de login. |
| **Admin** | Tudo o que o gerente faz, em qualquer pátio pelo seletor de pátio. Também cria usuários do escritório e redefine senhas. |

Todos, menos o admin, pertencem a um só pátio. O painel esconde o que um papel não pode usar, e o servidor aplica as mesmas regras.

### Um dia no escritório, tela por tela

A barra lateral tem sete áreas, mais Settings e Account, e cada uma tem um só trabalho. O dia abaixo as segue em ordem. No carrossel, use as abas **Desktop**, **Tablet** e **Phone** para ver as mesmas telas nas três larguras.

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

**Ver o pátio.** O dia começa na visão geral, um mapa ao vivo: imagem de satélite com a planta do pátio por cima. As zonas são coloridas pela lotação, os manobristas se movem como marcadores, e destinos de tarefas e áreas de saída são marcados. Clicar em uma zona abre suas fileiras, vagas livres e veículos mais recentes. Aqui o escritório não decide nada, ele lê o pátio. As posições dos manobristas chegam em lotes, então cada marcador mostra a última posição conhecida com a hora, e um chip "Live" diz se as atualizações estão chegando.

**Decidir quem faz o quê.** O dispatch board é onde o trabalho é distribuído. As tarefas aparecem como quadro (Pending, Assigned, In progress, Done), tabela ou veículos por etapa. Uma coluna "Porters on shift" permite atribuir uma tarefa soltando o cartão sobre um manobrista. As tarefas podem ir para uma vaga, uma área de saída, a oficina ou o leilão, e podem ser atribuídas em lote, reatribuídas ou canceladas. Duas regras aparecem na tela: um manobrista tem no máximo cinco tarefas abertas, e tarefas não são enviadas a manobristas offline, a menos que uma configuração permita.

**Encontrar um veículo.** O inventário lista todos os veículos com chip de status, filtros, seletor de colunas, exportação em CSV e mudança de status em lote. Um veículo é cadastrado digitando o VIN de 17 caracteres, que preenche o formulário, e o mesmo VIN não pode estar duas vezes no pátio. Abrir um veículo mostra a localização, chaves, fotos do check-in, histórico de movimentos e tarefas, com as ações "Create move task" e "Send to exit area".

**Tratar o que deu errado.** Os alertas guardam as decisões: carro não encontrado, VIN já no pátio, tarefa atrasada, celular offline com mudanças esperando, zona quase cheia. Cada alerta tem um mapa pequeno e uma linha do tempo, e o despachante pode pedir a um manobrista que confira, marcar o carro como encontrado ou resolver o alerta.

**Ler os números.** O Insights separa os números do mapa. Três abas (Yard, Tasks, Porters), três períodos (hoje, 7 dias, 30 dias) e um filtro de zona mostram check-ins por hora, tarefas concluídas no prazo contra atrasadas, ocupação por zona e dias no pátio.

**Redesenhar o mapa.** Quando o pátio muda, o editor o desenha em **versões**. Zonas, fileiras, vagas, ruas, portões, obstáculos, áreas proibidas para estacionar, áreas de serviço e áreas de saída são editados em um rascunho, com encaixe, preenchimento em bloco, desfazer e refazer. O rascunho é salvo automaticamente e comparado com a versão publicada. A publicação fica bloqueada enquanto a planta tiver erros, como zonas sobrepostas. Uma versão publicada nunca muda, então uma tarefa iniciada em uma versão pode terminar nela. O editor é só para desktop e tablet na horizontal.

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

**Gerenciar a equipe.** A página de manobristas é a lista: status, tarefa atual, última sincronização e as mudanças que ainda esperam em cada celular. O escritório pode adicionar, editar e remover manobristas e redefinir a senha. Settings tem cinco páginas (pátio, tarefas e alertas, notificações, equipe, segurança), e as duas últimas são limitadas ao gerente de pátio e ao admin. Busca, notificações e menu do perfil abrem a partir da barra superior.

### Três larguras, dois temas

| | Desktop (a partir de 1280 px) | Tablet (768 a 1279) | Celular (até 767) |
|---|---|---|---|
| Navegação | Barra lateral sempre aberta | Rail de ícones | Barra superior com menu, busca e sino |
| Painéis de detalhe | Painel lateral ao lado do conteúdo | Abre sobre o conteúdo | Página em tela cheia com botão voltar |
| Tabelas | Grade completa | Menos colunas | Cartões |
| Editor de mapa | Editor completo | Só na horizontal | Mapa só leitura e um aviso |

Tudo foi desenhado em **tema claro e escuro** com o mesmo layout. O carrossel mostra a versão escura quando o blog está no modo escuro.

### O que roda hoje

O painel está **construído**: cada área tem uma página, em três larguras e dois temas. Por padrão roda com **dados de exemplo**, em que qualquer senha entra e as mudanças são esquecidas ao recarregar. Pode ser apontado para o backend real, mas **não foi executado contra esse backend como um todo**, e alguns serviços respondem com dados de exemplo ou simplificados (ocupação, insights, notificações). Só relatos de campo criam alertas reais, e os outros tipos de alerta são de exemplo. O envio de fotos e o login único (SSO) são simulados, e o backend real ainda não tem um publicador ao vivo, então as atualizações ao vivo só reproduzem eventos gravados no modo de exemplo. O painel é coberto por cerca de 1.900 testes unitários automatizados, além de testes em navegador que abrem cada área em três larguras e verificam que nada se sobrepõe nem é cortado.

O painel é construído contra um único contrato escrito da API, que também alimenta os dados de exemplo.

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

Repare que as mesmas telas rodam com dados de exemplo ou com o backend real, e que o build falha se o cliente divergir do contrato. Esse contrato é onde a próxima seção começa.

## Nos bastidores: backend, dados e status

Esta parte abre o capô. Mostra o que o servidor faz, o que ele guarda e, o mais útil de tudo, quanto disso é real hoje.

A versão curta: o servidor e seus bancos existem e respondem tudo o que o contrato descreve, mas o app do celular e o painel do escritório ainda não estão ligados a eles de ponta a ponta.

### O backend: cinco serviços pequenos atrás de uma porta

O app e o painel falam com uma única porta de entrada, que encaminha cada pedido ao serviço dono da resposta.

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

Cada serviço tem seus próprios dados, e as linhas cheias são o que roda hoje. A única chamada entre serviços é a tracejada para o Identity, de onde os outros buscam a chave pública que confere os tokens de login. As outras duas linhas tracejadas são planejadas.

Dividi os serviços por quem é dono de quais fatos, e nenhum serviço pode ler os dados de outro.

A exceção a uma divisão limpa é o Operations: tudo o que o lote de mudanças de um celular toca (veículos, tarefas, alertas, vagas) fica junto, para o lote poder ser gravado como uma unidade só.

A divisão tem um custo. Para um único pátio ela é discutível: cinco programas para rodar em um notebook, cópias de fatos compartilhados que podem divergir (o Operations guarda uma cópia própria do mapa) e a cola entre serviços que ainda não foi construída. Um único serviço com cinco módulos teria sido mais simples.

#### Três tarefas, como o backend as vê

A primeira é o celular de um manobrista enviando o que fez offline. Cada mudança leva seu próprio identificador, então uma repetição recebe de volta a primeira resposta em vez de ser aplicada duas vezes, e uma mudança termina aplicada, aplicada com alerta ou com falha.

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

A segunda é um despachante criando uma tarefa e atribuindo. O veículo precisa existir e não ter tarefa aberta, e um manobrista offline ou que já tem 5 tarefas abertas é recusado. Atribuir "o mais próximo" na prática escolhe o de menor carga.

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

A terceira é um gerente publicando um novo mapa. O rascunho é conferido duas vezes, um rascunho baseado em versão antiga é recusado, e publicar é um passo de tudo ou nada: a nova versão, seu registro de distribuição e um evento para depois são gravados juntos, e então o rascunho é apagado. Ninguém lê esse evento ainda, então os celulares não são avisados.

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

### O contrato vem primeiro

Antes de qualquer código, escrevi **um contrato de API** que descreve tudo o que o app e o painel podem pedir ao servidor: **124 operações**, cada uma com entradas, respostas, erros e quem pode chamá-la. Ele cobre login, o pátio e seu mapa, veículos e tarefas, a sincronização do celular, notificações com um canal ao vivo de 17 tipos de evento e as abas de análise. Também registra quais operações são só do painel (90), só do app (13) e de ambos (21), e quais papéis do escritório podem usar cada uma.

Todo o resto sai desse arquivo. O app e o painel foram construídos sobre **dados de exemplo** gerados a partir dele: um cenário só, um pátio em Orlando numa tarde de dezembro, com mapa, veículos, manobristas, tarefas e alertas que batem entre si. As interfaces do servidor são geradas do mesmo arquivo.

Como as três partes dividem um arquivo, uma mudança no contrato quebra o build de quem ainda não acompanhou, em vez de aparecer como bug em produção. Isso dá três coisas:

- **Uma demo funcionando antes de existir servidor.** O app e o painel rodaram inteiros sobre o cenário de exemplo.
- **Exemplos válidos.** Cada resposta de exemplo é conferida contra o contrato e contra as outras respostas (a mesma zona mostra os mesmos números em todo lugar).
- **Um servidor que não diverge em silêncio.** O roteamento para os cinco serviços é gerado do contrato, e o pipeline falha se a cópia versionada for diferente.

O contrato ainda é uma proposta. Há uma lista corrente do que o painel precisou e o contrato ainda não oferece, com cerca de trinta itens, a maioria detalhes de mapa, configurações e alguns campos faltando.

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

O contrato é a única fonte escrita à mão: as respostas de exemplo, os tipos do painel e as interfaces do servidor são derivados dele, e o validador confere os exemplos contra ele.

### Os dados: um banco por serviço

O sistema guarda um conjunto pequeno de coisas: pátios, zonas, vagas, veículos, manobristas, tarefas, alertas e dispositivos. Em volta delas estão as versões do mapa que o pátio publica (os celulares baixam a atual) e as mudanças de sincronização que os celulares enviam, cada uma guardada com seu resultado para que uma repetição seja reconhecida.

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

Um pátio tem zonas, uma zona tem vagas, e um veículo fica em uma vaga. Uma tarefa move um veículo e pertence a um manobrista. Um alerta diz que algo está errado com um veículo ou uma tarefa, e um dispositivo é o celular que o manobrista carrega.

Cada serviço tem seu banco e seu login, e o servidor de banco recusa a conexão de um serviço ao banco de outro. Uma chave estrangeira nunca cruza bancos, então alguns fatos são copiados e ligados por combinação (o Operations guarda seu próprio registro do pátio).

O lugar de um veículo no mapa é guardado como formas reais de mapa: cada zona e cada vaga é um polígono em coordenadas do mundo real, com um ponto central. Por isso um mesmo registro pode ser desenhado no mapa de satélite e também responder "qual vaga é esta".

O próprio banco recusa algumas coisas: um VIN duas vezes no mesmo pátio, um e-mail ou Employee ID usado duas vezes, um segundo rascunho de mapa para o mesmo pátio.

#### O modelo, serviço por serviço

Um diagrama por serviço, com as colunas que explicam o modelo.

**Identity.** Contas, usuários do escritório ou manobristas, ligadas aos pátios que podem abrir. As sessões guardam só um hash do token.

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

**Yard.** Versões publicadas do mapa, quantos celulares já atualizaram para cada uma, e no máximo um rascunho.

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

**Operations.** O trabalho do dia, e o único lugar que guarda formas do mapa. As tabelas de histórico (danos, atividade da tarefa, linha do tempo do alerta) fazem com que nada seja sobrescrito sem deixar rastro.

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

**Notify e Insights.** Os dois menores: notificações por destinatário, e um conjunto de números guardado por aba de análise.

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

As migrações são a única forma de a estrutura mudar, e uma que já rodou nunca é editada: uma mudança é uma nova. Todo banco também tem duas tabelas de outbox para eventos, embora nada as leia ainda.

### O que é real hoje

Esta tabela é o único lugar que diz o que funciona, o que roda sobre dados de exemplo, o que está só desenhado e o que é planejado.

| Parte | Funcionando | Dados de exemplo | Só desenhado | Planejado |
|---|---|---|---|---|
| **App do celular** | Check-in, tarefas, fluxo de Mover, mapa, uma fila local de mudanças, leitura de VIN e regras do dígito verificador no aparelho | Toda fonte de dados é um falso sobre os arquivos de exemplo; o envio de sync é um stub; o login do manobrista aceita qualquer ID | Renovação de token, qualquer chamada ao backend, entrega de tarefas | Chamadas reais ao backend, push de novas tarefas |
| **Painel do escritório** | Contra os serviços reais: login, inventário, quadro de tarefas, alertas, configurações, equipe, editor de mapa, central de ajuda | Por padrão roda sobre o cenário de exemplo; o canal ao vivo reproduz uma sequência gravada | Um lugar para os pedidos de suporte chegarem | Renovação de token, caminho de deploy |
| **Backend** | As 124 operações sobre bancos reais; login por senha com bloqueio; papéis vindos do contrato; consultas de vagas com PostGIS | Ocupação, visão geral, insights, notificações e a maioria dos alertas são dados semeados; o login corporativo é simulado; o upload de foto devolve um endereço inventado | Regras ou temporizadores para alertas de atraso, offline e zona cheia | Push, um publicador ao vivo, armazenamento de objetos, um segundo pátio |
| **Banco de dados** | Cinco bancos, migrações versionadas, tabelas de outbox | Semeado a partir do cenário de exemplo | | Um relay que leia o outbox |
| **Landing page** | Nada construído | | A página completa e as páginas de produto | Construir e publicar |
| **CI** | Pipelines de app, painel, backend e banco em todo pull request, e um release Android | | | |

Quatro detalhes que importam:

- **Alertas.** Só os relatos de campo do celular criam alertas (carro não encontrado, achado em outro lugar, vaga ocupada, VIN já no pátio). Tarefas atrasadas, celulares offline e zonas cheias aparecem só como linhas semeadas.
- **Sync.** Um lote de mudanças do celular não é gravado como uma unidade, e a regra "o celular vence quando o manobrista tocou o registro" está decidida, mas não implementada no servidor.
- **Etiqueta de VIN.** O backend devolve uma etiqueta simples com o código e o VIN em texto. O QR code e o código de barras estão só no design.
- **Ligação.** As partes **não estão conectadas de ponta a ponta**: uma mudança no celular não chega ao painel, uma tarefa não chega a um celular e uma publicação de mapa não chega aos celulares.

Assim, a demo mais forte hoje é o painel contra os serviços reais. O celular sobre o cenário de exemplo e o servidor sozinho com seus testes também se sustentam por conta própria.

### Qualidade

- **Backend:** 77 testes de integração rodam contra um PostGIS real em contêiner, não um substituto em memória.
- **App e painel:** cerca de 1.600 e 1.900 testes automatizados. O painel também tem testes no navegador que procuram elementos sobrepostos e texto cortado nas larguras de desktop, tablet e celular.
- **Nenhum teste cruza duas partes.** Um payload do celular nunca é enviado ao servidor real em um teste, e essa é a prova que falta.
- **Scripts guardam as regras.** Pipelines rodam em todo pull request, conferem que os arquivos gerados batem com o contrato e aplicam todas as migrações em um banco novo. As regras de arquitetura (nenhuma tela importada pelo domínio do app, nenhuma feature do painel importando outra, nenhuma edição em migração que já rodou) são checadas por script, porque pessoas esquecem e um script não.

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

O comentário do pull request é postado por uma etapa separada, para que o código de um pull request nunca ganhe permissão de escrita.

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
