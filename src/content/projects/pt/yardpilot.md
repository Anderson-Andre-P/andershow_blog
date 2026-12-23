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

O arquivo de design é a fonte da verdade da interface, e toda mudança de UI é feita nele primeiro. Ele tem 13 páginas: um guia de estilo, uma biblioteca de componentes, o app do manobrista e o painel do escritório (o painel em largura desktop, tablet e celular), ambos em claro e escuro, as páginas da landing e uma página de conceitos e rascunhos descartados. Cada tela tem um identificador único, o mesmo no design, nos documentos e na conferência de que o app e o painel mostram as mesmas coisas, então o designer, o desenvolvedor e o revisor sempre falam da mesma tela quando dizem o nome dela.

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

Sucesso, alerta e perigo têm cada um uma cor forte, uma cor de texto e um tom, e chips e mapas acrescentam um azul, um roxo e um laranja. A tipografia é Inter em tudo, em duas escalas: 14 estilos no app, de um overline de 11 px a um display de 26 px, e uma escala menor e mais densa na web para tabelas. O espaçamento é múltiplo de 4. Os raios vão de 6 a 16 mais total, e a elevação tem três níveis: plano, cartão e pop. O app é desenhado em 390 por 844 e o painel em 1440 por 900. Os ícones são um conjunto preenchido e arredondado numa grade de 24 px, e o ícone do app é um pino branco com um carro sobre um degradê azul, desenhado para todos os tamanhos de loja e plataforma.

#### Componentes

Toda peça repetida da interface é um componente, desenhado uma vez e usado como instância em todo lugar. Estados e tamanhos são variantes de um só componente, então um botão não são quarenta desenhos separados. As famílias são ações (botões, botões de ícone), entradas (texto, busca, filtros), seleção (checkbox, radio, toggle, abas, chips), status (pílulas, os 15 status de veículo, estados ao vivo e de sync, tags de área), retorno (toasts, banners, skeletons, estados vazios, folhas de permissão), navegação (a barra lateral do painel, a barra inferior do app, barras do app, trilhos) e conteúdo (cartões de veículo e de tarefa, blocos de localização, linhas de lista, avatares).

A planta do pátio tem componentes próprios, porque o produto trata de vagas: uma célula de vaga com cinco estados (livre, ocupada, bloqueada, reservada, selecionada), um carro visto de cima em quatro tamanhos, e o kit do editor de planta, com uma barra de 12 ferramentas, camadas, ângulos predefinidos, itens de validação e uma escala com seta do norte.

![Paleta de cores do app e do painel: marca, texto, superfícies e status, com valores hex](/images/projects/yardpilot/design/design-system-colors.webp)
![Estilos de texto Inter do app e do painel, cada um com tamanho e uso](/images/projects/yardpilot/design/design-system-typography.webp)
![Peças da planta do pátio: vagas por estado e ângulo, corredores, portões e fileiras](/images/projects/yardpilot/design/design-system-plan-components.webp)
![Editor de planta desenhando um bloco de vagas em ângulo, com camadas e ajustes](/images/projects/yardpilot/design/concept-plan-editor.webp)
![Fundamentos: Paleta de cores, escala tipográfica, espaçamentos e raios](/images/projects/yardpilot/design/ds-foundations.webp)
![Fundamentos: Regras de ícones: um conjunto, quatro tamanhos, cor do texto](/images/projects/yardpilot/design/ds-iconography.webp)
![Fundamentos: Conjunto de ícones compartilhado pelo app e pelo painel](/images/projects/yardpilot/design/ds-icon-set.webp)
![Fundamentos: Ícone do app e marca para iOS, Android e web](/images/projects/yardpilot/design/ds-launcher-icons.webp)
![Componentes: Botões e seus estados](/images/projects/yardpilot/design/ds-buttons.webp)
![Componentes: Campos de texto com ícones e estados de erro e desativado](/images/projects/yardpilot/design/ds-inputs.webp)
![Componentes: Chips de status](/images/projects/yardpilot/design/ds-status-chips.webp)
![Componentes: Indicador de conexão ao vivo e seus quatro estados](/images/projects/yardpilot/design/ds-live-status.webp)
![Componentes: Etiquetas de área com contagem de veículos](/images/projects/yardpilot/design/ds-area-tags.webp)
![Componentes: Barra lateral do painel com cada seção selecionada](/images/projects/yardpilot/design/ds-web-sidebar.webp)
![Componentes: Interruptores, controles segmentados, barras e linhas de lista](/images/projects/yardpilot/design/ds-controls-navigation.webp)
![Componentes: Chips de sincronização e de veículo, avisos e navegação inferior](/images/projects/yardpilot/design/ds-auction-yard-status-snackbars-nav.webp)
![Componentes: Linha de veículo, bloco da vaga, mapa, pedido de localização e cartões de movimentação](/images/projects/yardpilot/design/ds-auction-yard-vehicle-map-permission.webp)
![Componentes: Mensagens da consulta de VIN, ícones de status e mapas de vagas](/images/projects/yardpilot/design/ds-auction-yard-feedback-icons-maps.webp)
![Planta do pátio: Visões de mapa do app, do pátio inteiro até uma vaga](/images/projects/yardpilot/design/ds-app-maps.webp)
![Planta do pátio: Paleta de ferramentas do editor, com uma ferramenta por vez](/images/projects/yardpilot/design/ds-plan-toolbar.webp)
![Planta do pátio: Cabeçalho, barra de ferramentas, camadas e mensagens de validação do editor](/images/projects/yardpilot/design/ds-plan-editor-panels.webp)
![Planta do pátio: Barra de navegação do editor e área de desenho com régua](/images/projects/yardpilot/design/ds-plan-nav-canvas.webp)
![Planta do pátio: Zonas coloridas por ocupação e seletor de visão do mapa](/images/projects/yardpilot/design/ds-plan-yard-map.webp)

#### Nomes e organização

Um design com milhares de telas só é útil se duas pessoas acham a mesma tela pelo nome. Cada tela se chama pela sua área, pelo seu nome e pelo seu estado, por exemplo o quadro de despacho com uma tarefa aberta, um check-in concluído ou a página do mapa do pátio ao vivo da landing, e uma cópia corrigida assume o lugar da tela que substitui. Cores, tipografia e espaçamento são estilos e variáveis, nunca valores literais. Os estilos de cor têm nome por papel, por exemplo a cor de destaque ou a cor do texto secundário, os ícones são componentes nomeados pelo ícone, e as instâncias mantêm o vínculo com o componente principal. Ao lado do arquivo ficam notas escritas: um registro de decisões, um guia de nomes, um guia responsivo, um guia da landing e os documentos de auditoria.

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

O editor de mapa é a única tela que não é responsiva de propósito: desenhar fileiras exige tela grande. Os layouts de tablet e celular das telas de lista são rascunhos curtos com três linhas de exemplo, desenhados para fixar as regras de layout, e o tema escuro nessas larguras está completo só para conta, configurações e páginas de sistema. Uma passada completa em toda tela de lista nas duas larguras é a próxima tarefa de design.

### Como verifiquei o design

Não confiei só no meu olho, então o design passou por revisões escritas.

- **As mesmas coisas no app e no painel.** Toda tela do app de celular tem um equivalente no painel, ou uma razão escrita de não ter um (a câmera do celular não tem gêmeo web).
- **Auditorias tela a tela** do painel (128 telas claras), do app, do design system e do tema escuro. Encontraram problemas reais: dados de exemplo que divergiam entre app e web, estados de componente faltando, um diálogo desenhado fora da sua tela, um chip verde "Ao vivo" numa tela de erro. Os achados altos foram corrigidos no arquivo, e a maior parte dos médios e baixos foi reportada, não corrigida.
- **Comparação claro e escuro.** Os dois temas têm as mesmas telas, conferidas pelo nome depois que duas pequenas lacunas foram fechadas. Isso prova que as duas versões existem, não que o conteúdo é idêntico.
- **Contraste.** O texto rosa em superfícies escuras era fraco demais (2,9 a 4,3 para 1, onde 4,5 é o limite AA), então seu valor escuro virou um rosa mais claro.
- **Quando design e implementação divergem**, o mock vencia; uma falha de design achada na revisão de código era corrigida primeiro no arquivo.

### A landing page

**A landing page está desenhada e documentada, não construída.** As duas páginas de landing (claro e escuro) e as notas escritas existem. Não há site de marketing, rota nem componente no repositório, e o endpoint do formulário de demo está descrito mas não existe. O que segue descreve um design.

O propósito é explicar em uma tela o que é o YardPilot e levar o visitante a **Book a demo**. O público é quem comanda um pátio de veículos (grupos de concessionárias, pátios de recondicionamento, pátios de locação e de frota, pátios de apreensão e de sucata), que julga uma ferramenta por ela substituir rádios, pranchetas e planilhas. Parti da estrutura de dois produtos reais de frota. A primeira versão copiou só essa estrutura e ficou sem graça, então a segunda ganhou um ponto de vista.

A ordem da home é o seu argumento. Um cabeçalho com o único botão rosa **Book a demo** leva a um hero ("Know where every car is. Before anyone asks."), depois às três perguntas que todo pátio faz (onde está o carro, quem move o quê, o celular sincronizou). Segue um tour do app, do quadro e do mapa, depois um dia no pátio do check-in das 7h ao resumo da noite, e a promessa offline, a mais forte. Continua com uma comparação com rádios, pranchetas e planilhas, um bloco por papel, as objeções respondidas, e um último "See your yard live in 30 minutes".

O texto é curto e concreto, na voz do pátio ("Three taps from the gate to the spot"). Ele cuida do que não afirma: os três planos dizem "Talk to us" porque nenhum preço foi dado, nenhum número de clientes é alegado, e blocos cinza marcam as imagens e o caso de cliente que ainda virão. O site usa o rosa como cor primária, para se distinguir do azul-marinho do produto, com Inter e telas reais do produto como imagem. Toda página desktop tem um gêmeo escuro, e abaixo de 1024 px as páginas são de uma coluna. A versão tablet é um rascunho, a página mobile alargada. São 23 layouts de landing ao todo.

Lacunas conhecidas: alguns rótulos em pílula rosa sobre azul-marinho têm contraste fraco, as imagens de segmento, fotos da equipe e logos não foram desenhadas, e alguns cartões de detalhe usam emoji como ícone.

![Página inicial completa: proposta, tour, um dia no pátio e comparação](/images/projects/yardpilot/landing/desktop-home.webp)
![Página inicial completa: proposta, tour, um dia no pátio e comparação (tablet)](/images/projects/yardpilot/landing/tablet-home.webp)
![Página inicial completa: proposta, tour, um dia no pátio e comparação (largura de celular)](/images/projects/yardpilot/landing/mobile-home.webp)
![Preços: Planos de preço para um pátio, com comparação e dúvidas de cobrança](/images/projects/yardpilot/landing/desktop-pricing.webp)
![Planos de preço para um pátio, com comparação e dúvidas de cobrança (largura de celular)](/images/projects/yardpilot/landing/mobile-pricing.webp)
![Soluções para revendas, recondicionamento, frotas e apreensão](/images/projects/yardpilot/landing/desktop-solutions.webp)
![Soluções para revendas, recondicionamento, frotas e apreensão (largura de celular)](/images/projects/yardpilot/landing/mobile-solutions.webp)
![Formulário de contato e outras formas de falar com a equipe](/images/projects/yardpilot/landing/desktop-contact.webp)
![Formulário de contato e outras formas de falar com a equipe (largura de celular)](/images/projects/yardpilot/landing/mobile-contact.webp)
![Agendar demo: Formulário para agendar uma demonstração](/images/projects/yardpilot/landing/desktop-book-a-demo.webp)
![Formulário para agendar uma demonstração (largura de celular)](/images/projects/yardpilot/landing/mobile-book-a-demo.webp)
![Agendar demo: Confirmação do pedido de demo, com o que esperar](/images/projects/yardpilot/landing/desktop-demo-requested.webp)
![Confirmação do pedido de demo, com o que esperar (largura de celular)](/images/projects/yardpilot/landing/mobile-demo-requested.webp)
![Páginas de produto: Mapa do pátio ao vivo e o editor que o desenha](/images/projects/yardpilot/landing/desktop-live-yard-map.webp)
![Mapa do pátio ao vivo e o editor que o desenha (largura de celular)](/images/projects/yardpilot/landing/mobile-live-yard-map.webp)
![Páginas de produto: App do manobrista, do escaneamento do VIN à confirmação da vaga](/images/projects/yardpilot/landing/desktop-porter-app.webp)
![App do manobrista, do escaneamento do VIN à confirmação da vaga (largura de celular)](/images/projects/yardpilot/landing/mobile-porter-app.webp)
![Páginas de produto: Quadro de despacho em cartões e em tabela, em três passos](/images/projects/yardpilot/landing/desktop-dispatch-board.webp)
![Quadro de despacho em cartões e em tabela, em três passos (largura de celular)](/images/projects/yardpilot/landing/mobile-dispatch-board.webp)
![Empresa: Sobre a equipe: princípios de projeto e as pessoas por trás](/images/projects/yardpilot/landing/desktop-about.webp)
![Sobre a equipe: princípios de projeto e as pessoas por trás (largura de celular)](/images/projects/yardpilot/landing/mobile-about.webp)
![Empresa: Central de guias, tutoriais e novidades do produto](/images/projects/yardpilot/landing/desktop-resources.webp)
![Central de guias, tutoriais e novidades do produto (largura de celular)](/images/projects/yardpilot/landing/mobile-resources.webp)

![Chamada principal, oferta e prévia do mapa ao vivo](/images/projects/yardpilot/landing/section-hero.webp)
![Abas que apresentam o app, o quadro, o mapa e os alertas](/images/projects/yardpilot/landing/section-tour.webp)
![Seis etapas, do check-in às 7h à revisão no fim do dia](/images/projects/yardpilot/landing/section-day-in-the-yard.webp)
![Como o app continua funcionando em um pátio sem sinal](/images/projects/yardpilot/landing/section-offline.webp)
![Rádios e planilhas comparados ao YardPilot](/images/projects/yardpilot/landing/section-comparison.webp)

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

![Formulário com matrícula e senha](/images/projects/yardpilot/screens/app-sign-in.webp)
![Mapa do pátio com zonas e tarefas embaixo](/images/projects/yardpilot/screens/app-yard-map.webp)
![Veículo encontrado, com zona, fileira e vaga](/images/projects/yardpilot/screens/app-vehicle-found.webp)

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

![Tela inicial do check-in](/images/projects/yardpilot/screens/app-check-in-home.webp)
![Leitura do código de barras do chassi pela câmera](/images/projects/yardpilot/screens/app-scan-vin.webp)
![Confirmação do veículo encontrado](/images/projects/yardpilot/screens/app-confirm-vehicle.webp)
![Fotos dos danos do veículo](/images/projects/yardpilot/screens/app-damage-photos.webp)
![Escolha de para onde levar o carro na triagem](/images/projects/yardpilot/screens/app-take-to-triage.webp)
![Check-in salvo no celular para enviar depois](/images/projects/yardpilot/screens/app-check-in-saved-offline.webp)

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

![Lista de tarefas atribuídas ao manobrista](/images/projects/yardpilot/screens/app-my-tasks.webp)
![Detalhe da tarefa com retirada e destino](/images/projects/yardpilot/screens/app-task-detail.webp)
![Caminhando até o carro antes da movimentação](/images/projects/yardpilot/screens/app-move-go-to-vehicle.webp)
![Levando o carro até a nova vaga](/images/projects/yardpilot/screens/app-move-drive.webp)

#### Encontrar qualquer carro do pátio

A aba Veículos lista os carros do pátio com filtros (todos, no pátio, na área de saída, prontos).

Um carro abre com zona, fileira e vaga, onde estão as chaves (na caixa de chaves, num gancho, ou com o veículo), o histórico de movimentações, **Atualizar status** e **Ver no mapa**.

O manobrista só define os status que descrevem o que ele fez, como estacionado. O servidor define os posteriores (em triagem, na oficina, em leilão, vendido) ao fim da triagem, de um reparo ou de um leilão.

Atualizar status também funciona sem sinal.

![Lista de todos os veículos do pátio](/images/projects/yardpilot/screens/app-vehicles-list.webp)
![Detalhe do veículo com status e localização](/images/projects/yardpilot/screens/app-vehicle-detail.webp)

#### Sync, perfil e ajuda

A aba Sync é onde o desenho offline fica visível: um cartão de status (tudo sincronizado, mudanças esperando, falhou ou um mapa mais novo baixando), a versão do mapa do pátio guardada no celular e a lista do que está esperando ou foi enviado hoje. Uma mudança recusada pelo servidor aparece como falha, com o botão Tentar de novo.

O perfil tem os dados do manobrista e o sair, que avisa quando ainda há mudanças esperando envio. As configurações cobrem notificações, idioma, unidades de distância, a visão padrão do mapa e o tema. A área de ajuda tem central de ajuda com artigos, contato com o suporte, feedback, relatar um problema, sobre e os documentos legais.

![Tela de sincronização sem conexão](/images/projects/yardpilot/screens/app-sync-offline.webp)
![Tela de sincronização com mudanças já enviadas](/images/projects/yardpilot/screens/app-sync.webp)
![Perfil do manobrista com conta e links](/images/projects/yardpilot/screens/app-profile.webp)
![Lista de configurações](/images/projects/yardpilot/screens/app-settings.webp)
![Central de ajuda com perguntas comuns](/images/projects/yardpilot/screens/app-help-center.webp)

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

![Ícone do aplicativo na tela inicial do celular](/images/projects/yardpilot/screens/app-launcher.webp)
![Tela de abertura com o logo do YardPilot](/images/projects/yardpilot/screens/app-splash.webp)
![Formulário com matrícula e senha](/images/projects/yardpilot/screens/app-sign-in.webp)
![Entrada depois de uma senha errada](/images/projects/yardpilot/screens/app-sign-in-error.webp)
![Entrada quando a conta está bloqueada](/images/projects/yardpilot/screens/app-sign-in-locked.webp)
![Entrada sem conexão com a internet](/images/projects/yardpilot/screens/app-sign-in-offline.webp)
![Esqueci a senha, com botão para ligar para o pátio](/images/projects/yardpilot/screens/app-sign-in-forgot-password-sheet.webp)
![Esqueci a senha, orientando a procurar o escritório do pátio](/images/projects/yardpilot/screens/app-sign-in-forgot-password-no-number-sheet.webp)
![Sessão expirada, pedindo para entrar de novo](/images/projects/yardpilot/screens/app-session-expired.webp)

**Mapa do pátio**

![Mapa do pátio com zonas e tarefas embaixo](/images/projects/yardpilot/screens/app-yard-map.webp)
![Mapa do pátio enquanto carrega](/images/projects/yardpilot/screens/app-yard-map-overview-loading.webp)
![Pedido de permissão para usar a localização](/images/projects/yardpilot/screens/app-yard-map-permission-location.webp)
![Permissão de localização recusada](/images/projects/yardpilot/screens/app-yard-map-permission-location-denied.webp)
![Pedido de permissão para enviar notificações](/images/projects/yardpilot/screens/app-yard-map-permission-notifications.webp)
![Mapa do pátio com a folha inferior recolhida](/images/projects/yardpilot/screens/app-yard-map-overview-sheet-minimized.webp)
![Toda a área de estacionamento no mapa](/images/projects/yardpilot/screens/app-yard-map-overview-whole-parking-area.webp)
![Mapa afastado, mostrando as zonas](/images/projects/yardpilot/screens/app-yard-map-overview-zoom-18.webp)
![Mapa aproximado, mostrando as fileiras](/images/projects/yardpilot/screens/app-yard-map-overview-zoom-19.webp)
![Mapa bem aproximado, com vagas e carros individuais](/images/projects/yardpilot/screens/app-yard-map-overview-zoom-21.webp)
![Mapa desenhado como planta de fileiras e vagas](/images/projects/yardpilot/screens/app-yard-map-overview-plan.webp)
![Mapa só com a imagem de satélite](/images/projects/yardpilot/screens/app-yard-map-overview-satellite-only.webp)
![Mapa do pátio sem conexão](/images/projects/yardpilot/screens/app-yard-map-overview-offline.webp)
![Mapa salvo e aproximado, sem conexão](/images/projects/yardpilot/screens/app-yard-map-overview-offline-zoom-19.webp)
![Busca selecionada, antes de digitar](/images/projects/yardpilot/screens/app-yard-map-search-focused.webp)
![Digitando um chassi ou número de estoque](/images/projects/yardpilot/screens/app-yard-map-search-typing.webp)
![Resultados da busca com um pino para cada carro](/images/projects/yardpilot/screens/app-yard-map-search-results.webp)
![Resultados da busca enquanto carregam](/images/projects/yardpilot/screens/app-yard-map-search-results-loading.webp)
![Busca sem nenhum veículo encontrado](/images/projects/yardpilot/screens/app-yard-map-search-results-no-results.webp)
![Veículo encontrado, com zona, fileira e vaga](/images/projects/yardpilot/screens/app-vehicle-found.webp)
![Veículo encontrado que ainda está na triagem](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-in-triage.webp)
![Veículo encontrado que está na oficina](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-in-workshop.webp)
![Veículo encontrado com a folha recolhida](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-sheet-minimized.webp)
![Veículo encontrado sem posição conhecida](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-no-position.webp)
![Veículo encontrado com o manobrista fora do pátio](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-far-from-the-yard.webp)
![Escolha do pátio de trabalho](/images/projects/yardpilot/screens/app-yard-map-switch-yard-sheet.webp)
![Escolha das camadas do mapa](/images/projects/yardpilot/screens/app-yard-map-layers-sheet.webp)
![Folha da zona listando vagas livres por fileira](/images/projects/yardpilot/screens/app-yard-map-zone-detail-sheet.webp)

**Check-in**

![Tela inicial do check-in](/images/projects/yardpilot/screens/app-check-in-home.webp)
![Tela inicial do check-in enquanto carrega](/images/projects/yardpilot/screens/app-check-in-home-loading.webp)
![Tela inicial do check-in sem conexão](/images/projects/yardpilot/screens/app-check-in-home-offline.webp)
![Leitura do código de barras do chassi pela câmera](/images/projects/yardpilot/screens/app-scan-vin.webp)
![Pedido de permissão para usar a câmera](/images/projects/yardpilot/screens/app-check-in-scan-vin-permission-camera.webp)
![Tela de leitura com o acesso à câmera desligado](/images/projects/yardpilot/screens/app-check-in-scan-vin-camera-off.webp)
![Tela de leitura quando o código tem reflexo](/images/projects/yardpilot/screens/app-check-in-scan-vin-cant-read.webp)
![Confirmação do veículo encontrado](/images/projects/yardpilot/screens/app-confirm-vehicle.webp)
![Confirmação de um chassi que não foi consultado](/images/projects/yardpilot/screens/app-check-in-confirm-not-looked-up.webp)
![Confirmação de um veículo que já está no pátio](/images/projects/yardpilot/screens/app-check-in-confirm-already-in-yard.webp)
![Fotos dos danos do veículo](/images/projects/yardpilot/screens/app-damage-photos.webp)
![Registro de um novo dano](/images/projects/yardpilot/screens/app-check-in-add-damage-sheet.webp)
![Edição de um dano registrado](/images/projects/yardpilot/screens/app-check-in-edit-damage-sheet.webp)
![Escolha de para onde levar o carro na triagem](/images/projects/yardpilot/screens/app-take-to-triage.webp)
![Escolha da vaga de triagem no mapa](/images/projects/yardpilot/screens/app-check-in-choose-spot-on-map.webp)
![Levando o carro até a triagem](/images/projects/yardpilot/screens/app-check-in-drive-to-triage.webp)
![Chegada à triagem](/images/projects/yardpilot/screens/app-check-in-drive-to-triage-arrived.webp)
![Indo para a vaga, mas ela está ocupada](/images/projects/yardpilot/screens/app-check-in-drive-to-spot-spot-taken.webp)
![Check-in concluído](/images/projects/yardpilot/screens/app-check-in-done.webp)
![Check-in salvo no celular para enviar depois](/images/projects/yardpilot/screens/app-check-in-saved-offline.webp)

**Tarefas**

![Lista de tarefas atribuídas ao manobrista](/images/projects/yardpilot/screens/app-my-tasks.webp)
![Lista de tarefas enquanto carrega](/images/projects/yardpilot/screens/app-tasks-my-tasks-loading.webp)
![Lista de tarefas quando não há nada a fazer](/images/projects/yardpilot/screens/app-tasks-my-tasks-empty.webp)
![Lista de tarefas sem conexão](/images/projects/yardpilot/screens/app-tasks-my-tasks-offline.webp)
![Nova tarefa aparecendo dentro do app](/images/projects/yardpilot/screens/app-tasks-new-task-arrives-in-app.webp)
![Nova tarefa como notificação na tela bloqueada](/images/projects/yardpilot/screens/app-tasks-new-task-lock-screen.webp)
![Detalhe da tarefa com retirada e destino](/images/projects/yardpilot/screens/app-task-detail.webp)
![Tarefa de levar um carro para outra área](/images/projects/yardpilot/screens/app-tasks-task-detail-move-to-an-area.webp)
![Tarefa criada automaticamente após o carro sair da oficina](/images/projects/yardpilot/screens/app-tasks-task-detail-created-by-yardpilot.webp)

**Mover**

![Movimentação, etapa 1: a nova vaga](/images/projects/yardpilot/screens/app-move-new-spot.webp)
![Movimentação, etapa 1: outra vaga escolhida no mapa](/images/projects/yardpilot/screens/app-move-choose-spot-on-map.webp)
![Escolha da fileira da nova vaga](/images/projects/yardpilot/screens/app-move-choose-spot-on-map-pick-a-row.webp)
![Caminhando até o carro antes da movimentação](/images/projects/yardpilot/screens/app-move-go-to-vehicle.webp)
![Caminhando até um carro que está em uma área, sem vaga fixa](/images/projects/yardpilot/screens/app-move-go-to-vehicle-in-an-area.webp)
![Carro fora da vaga, com opção de escanear ou reportar](/images/projects/yardpilot/screens/app-move-go-to-vehicle-not-at-spot.webp)
![Leitura do chassi para achar o carro por perto](/images/projects/yardpilot/screens/app-move-scan-nearby.webp)
![Chassi lido é de outro carro](/images/projects/yardpilot/screens/app-move-go-to-vehicle-not-this-car.webp)
![Levando o carro até a nova vaga](/images/projects/yardpilot/screens/app-move-drive.webp)
![Chegada à nova vaga](/images/projects/yardpilot/screens/app-move-drive-arrived.webp)
![A nova vaga está ocupada e o carro não pode estacionar](/images/projects/yardpilot/screens/app-move-drive-spot-taken.webp)
![Dirigindo sem rua para seguir no mapa](/images/projects/yardpilot/screens/app-move-drive-to-new-spot-no-street-to-follow.webp)
![Dirigindo com sinal de GPS fraco](/images/projects/yardpilot/screens/app-move-drive-weak-gps.webp)
![Dirigindo sem conexão](/images/projects/yardpilot/screens/app-move-drive-offline.webp)
![Levando o carro até uma área](/images/projects/yardpilot/screens/app-move-drive-to-an-area.webp)
![Chegada à área](/images/projects/yardpilot/screens/app-move-drive-to-an-area-arrived.webp)
![Movimentação concluída](/images/projects/yardpilot/screens/app-move-done.webp)
![Movimentação salva no celular para enviar depois](/images/projects/yardpilot/screens/app-move-done-saved-offline.webp)

**Saída**

![Caminhando até o carro que vai sair](/images/projects/yardpilot/screens/app-exit-go-to-vehicle.webp)
![Carro que vai sair não está na vaga](/images/projects/yardpilot/screens/app-exit-not-at-spot.webp)
![Leitura por perto achou o carro que vai sair](/images/projects/yardpilot/screens/app-exit-scan-nearby-found.webp)
![Confirmação de que o carro será reportado como não encontrado](/images/projects/yardpilot/screens/app-exit-report-not-found-confirm.webp)
![Levando o carro até a área de saída](/images/projects/yardpilot/screens/app-exit-drive-to-exit-area.webp)
![Chegada à área de saída](/images/projects/yardpilot/screens/app-exit-drive-to-exit-area-arrived.webp)
![Saída concluída](/images/projects/yardpilot/screens/app-exit-done.webp)
![Saída salva no celular para enviar depois](/images/projects/yardpilot/screens/app-exit-done-saved-offline.webp)

**Veículos**

![Lista de todos os veículos do pátio](/images/projects/yardpilot/screens/app-vehicles-list.webp)
![Lista de veículos enquanto carrega](/images/projects/yardpilot/screens/app-vehicles-list-loading.webp)
![Lista de veículos quando nenhum atende ao filtro](/images/projects/yardpilot/screens/app-vehicles-list-no-results.webp)
![Lista de veículos sem conexão](/images/projects/yardpilot/screens/app-vehicles-list-offline.webp)
![Detalhe do veículo com status e localização](/images/projects/yardpilot/screens/app-vehicle-detail.webp)
![Detalhe do veículo enquanto carrega](/images/projects/yardpilot/screens/app-vehicles-detail-loading.webp)
![Detalhe do veículo sem conexão](/images/projects/yardpilot/screens/app-vehicles-detail-offline.webp)
![Mudança do status de um veículo](/images/projects/yardpilot/screens/app-vehicles-update-status.webp)

**Sincronização**

![Tela de sincronização com mudanças já enviadas](/images/projects/yardpilot/screens/app-sync.webp)
![Tela de sincronização enquanto carrega](/images/projects/yardpilot/screens/app-sync-loading.webp)
![Tela de sincronização baixando um novo mapa do pátio](/images/projects/yardpilot/screens/app-sync-updating-map.webp)
![Tela de sincronização sem conexão](/images/projects/yardpilot/screens/app-sync-offline.webp)
![Tela de sincronização quando o envio falha](/images/projects/yardpilot/screens/app-sync-failed.webp)

**Perfil e ajustes**

![Perfil do manobrista com conta e links](/images/projects/yardpilot/screens/app-profile.webp)
![Perfil enquanto carrega](/images/projects/yardpilot/screens/app-profile-loading.webp)
![Pedido de confirmação para sair da conta](/images/projects/yardpilot/screens/app-profile-sign-out-confirm.webp)
![Aviso ao sair sobre mudanças ainda não enviadas](/images/projects/yardpilot/screens/app-profile-sign-out-pending-changes.webp)
![Pergunta se o manobrista está com o carro, pois o celular indica que está longe](/images/projects/yardpilot/screens/app-profile-dialog-far-from-the-car.webp)
![Lista de configurações](/images/projects/yardpilot/screens/app-settings.webp)
![Configurações de notificação](/images/projects/yardpilot/screens/app-settings-notifications.webp)
![Notificações desligadas no celular](/images/projects/yardpilot/screens/app-settings-notifications-off-on-the-phone.webp)
![Escolha do idioma do app](/images/projects/yardpilot/screens/app-settings-language-sheet.webp)
![Escolha de como salvar o mapa do pátio offline](/images/projects/yardpilot/screens/app-settings-offline-yard-map-sheet.webp)
![Escolha de quando o mapa é atualizado](/images/projects/yardpilot/screens/app-settings-map-updates-sheet.webp)
![Escolha de pés ou metros para distâncias](/images/projects/yardpilot/screens/app-settings-distance-units-sheet.webp)
![Escolha da vista de mapa ao abrir o app](/images/projects/yardpilot/screens/app-settings-default-map-view-sheet.webp)

**Ajuda**

![Central de ajuda com perguntas comuns](/images/projects/yardpilot/screens/app-help-center.webp)
![Central de ajuda com uma resposta aberta](/images/projects/yardpilot/screens/app-help-center-answer-open.webp)
![Formas de falar com o suporte](/images/projects/yardpilot/screens/app-contact-support.webp)
![Formulário para enviar sugestões](/images/projects/yardpilot/screens/app-send-feedback.webp)
![Formulário de sugestões com o manobrista desconectado](/images/projects/yardpilot/screens/app-send-feedback-signed-out.webp)
![Confirmação de que a sugestão foi enviada](/images/projects/yardpilot/screens/app-feedback-sent.webp)
![Formulário para reportar um problema](/images/projects/yardpilot/screens/app-report-a-problem.webp)
![Relato de problema que não pôde ser enviado](/images/projects/yardpilot/screens/app-report-a-problem-error.webp)
![Relato de problema com o manobrista desconectado](/images/projects/yardpilot/screens/app-report-a-problem-signed-out.webp)
![Confirmação de que o relato foi enviado](/images/projects/yardpilot/screens/app-report-sent.webp)
![Sobre o YardPilot, com versão e links](/images/projects/yardpilot/screens/app-about.webp)
![Texto dos termos de uso](/images/projects/yardpilot/screens/app-terms-of-use.webp)
![Texto da política de privacidade](/images/projects/yardpilot/screens/app-privacy-policy.webp)
![Licenças de código aberto, com um pacote expandido](/images/projects/yardpilot/screens/app-open-source-licenses.webp)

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

![Entrar: Tela de entrada para gerentes e despachantes do pátio](/images/projects/yardpilot/web/sign-in.webp)
![Login do escritório com e-mail, senha ou SSO (tablet)](/images/projects/yardpilot/web/tablet-sign-in.webp)
![Login do escritório com e-mail, senha ou SSO (largura de celular)](/images/projects/yardpilot/web/mobile-sign-in.webp)
![Entrar: Senha incorreta, com o erro abaixo do formulário](/images/projects/yardpilot/web/sign-in-error.webp)
![Sem internet, então não é possível entrar](/images/projects/yardpilot/web/sign-in-offline.webp)
![Entrar: Conta bloqueada após muitas tentativas](/images/projects/yardpilot/web/sign-in-locked.webp)
![Entrar: Conta SSO da empresa ainda não vinculada ao YardPilot](/images/projects/yardpilot/web/sign-in-sso-not-linked.webp)
![Entrar: Redirecionando para a página de SSO da empresa](/images/projects/yardpilot/web/sign-in-sso-redirect.webp)
![Entrar: Formulário de pedido de ajuda com a senha](/images/projects/yardpilot/web/sign-in-forgot-password.webp)
![Entrar: Formulário de ajuda com a senha aberto sobre a entrada sem conexão](/images/projects/yardpilot/web/sign-in-forgot-password-fixed.webp)
![Entrar: Formulário de contato com o suporte](/images/projects/yardpilot/web/sign-in-contact-support.webp)
![Entrar: Política de privacidade aberta sobre a tela de entrada](/images/projects/yardpilot/web/sign-in-privacy-policy.webp)
![Sessão expirada, é preciso entrar de novo para continuar](/images/projects/yardpilot/web/session-expired.webp)
![Mapa do pátio ao vivo: Mapa de satélite do pátio com zonas, manobristas e tarefas](/images/projects/yardpilot/web/overview.webp)
![Mapa do pátio ao vivo com os totais de ocupação (tablet)](/images/projects/yardpilot/web/tablet-overview.webp)
![Mapa do pátio ao vivo com os totais de ocupação (largura de celular)](/images/projects/yardpilot/web/mobile-overview.webp)
![Mapa do pátio ao vivo: Aproximado nas fileiras, só com o desenho da planta](/images/projects/yardpilot/web/overview-zoomed-in-plan-view.webp)
![Mapa do pátio ao vivo: Aproximado nas fileiras sobre a imagem de satélite](/images/projects/yardpilot/web/overview-zoomed-in.webp)
![Mapa do pátio ao vivo: Zona lotada aberta com fileiras, veículos e tarefas](/images/projects/yardpilot/web/zone-detail.webp)
![Painel da zona East Rows, fileira por fileira (tablet)](/images/projects/yardpilot/web/tablet-zone-detail.webp)
![Painel da zona East Rows, fileira por fileira (largura de celular)](/images/projects/yardpilot/web/mobile-zone-detail.webp)
![Mapa do pátio ao vivo: Vaga ocupada por um carro selecionada](/images/projects/yardpilot/web/overview-spot-detail-car-parked.webp)
![Mapa do pátio ao vivo: Vaga livre selecionada](/images/projects/yardpilot/web/overview-spot-detail-free-spot.webp)
![Mapa do pátio ao vivo: Vaga bloqueada selecionada](/images/projects/yardpilot/web/overview-spot-detail-blocked.webp)
![Mapa do pátio ao vivo: O mapa não carrega, com botão para tentar de novo](/images/projects/yardpilot/web/overview-map-error.webp)
![Mapa do pátio ao vivo: Imagem de satélite recusada pela chave do mapa, com aviso](/images/projects/yardpilot/web/overview-map-notice.webp)
![Mapa do pátio ao vivo: Atualização ao vivo pausada enquanto reconecta ao servidor](/images/projects/yardpilot/web/overview-live-paused.webp)
![Mapa do pátio ao vivo: Pátio recém-criado, ainda sem nada no mapa](/images/projects/yardpilot/web/overview-empty-new-yard.webp)
![Mapa do pátio ao vivo: O mapa enquanto carrega](/images/projects/yardpilot/web/overview-loading.webp)
![Painel de despacho: Tarefas em colunas, de pendente a concluída, com os manobristas em turno](/images/projects/yardpilot/web/dispatch-board.webp)
![Tarefas organizadas por status (tablet)](/images/projects/yardpilot/web/tablet-dispatch-board.webp)
![Tarefas organizadas por status (largura de celular)](/images/projects/yardpilot/web/mobile-dispatch-board.webp)
![Painel de despacho: As mesmas tarefas em formato de tabela](/images/projects/yardpilot/web/dispatch-table.webp)
![Tarefas listadas por horário de vencimento (tablet)](/images/projects/yardpilot/web/tablet-dispatch-table.webp)
![Tarefas listadas por horário de vencimento (largura de celular)](/images/projects/yardpilot/web/mobile-dispatch-table.webp)
![Painel de despacho: Veículos em colunas por etapa, de esperado a área de saída](/images/projects/yardpilot/web/dispatch-board-vehicles-by-stage.webp)
![Painel de despacho: Atribuindo três tarefas selecionadas a um manobrista](/images/projects/yardpilot/web/dispatch-board-bulk-assign.webp)
![Painel de despacho: Atribuindo uma tarefa ao arrastá-la para um manobrista](/images/projects/yardpilot/web/dispatch-board-drag-to-assign.webp)
![Painel de despacho: Criando uma tarefa a partir do painel](/images/projects/yardpilot/web/new-task.webp)
![Formulário para criar uma tarefa para um manobrista (tablet)](/images/projects/yardpilot/web/tablet-new-task.webp)
![Formulário para criar uma tarefa para um manobrista (largura de celular)](/images/projects/yardpilot/web/mobile-new-task.webp)
![Painel de despacho: Criando uma tarefa que leva um carro a uma vaga específica](/images/projects/yardpilot/web/desktop-new-task-to-a-spot.webp)
![Painel de despacho: Criando uma tarefa que leva um carro à oficina](/images/projects/yardpilot/web/desktop-new-task-to-workshop.webp)
![Painel de despacho: Tarefa de oficina com a vaga de retorno escolhida no mapa](/images/projects/yardpilot/web/desktop-new-task-to-workshop-map-shape.webp)
![Painel de despacho: Formulário de nova tarefa com campos faltando destacados](/images/projects/yardpilot/web/desktop-new-task-form-error.webp)
![Painel de despacho: Tarefa aberta com veículo, trajeto e histórico](/images/projects/yardpilot/web/desktop-dispatch-board-task-detail.webp)
![Painel de despacho: Tarefa cujo destino é uma área de serviço](/images/projects/yardpilot/web/desktop-dispatch-board-task-detail-to-an-area.webp)
![Painel de despacho: Tarefa criada automaticamente pelo YardPilot](/images/projects/yardpilot/web/desktop-dispatch-board-task-detail-created-by-yardpilot.webp)
![Painel de despacho: O painel quando não há tarefas](/images/projects/yardpilot/web/desktop-dispatch-board-empty.webp)
![Painel de despacho: O painel enquanto carrega](/images/projects/yardpilot/web/desktop-dispatch-board-loading.webp)
![Painel de despacho: O painel quando o servidor não responde](/images/projects/yardpilot/web/desktop-dispatch-board-error.webp)
![Estoque de veículos: Todos os veículos do pátio em uma tabela](/images/projects/yardpilot/web/inventory.webp)
![Veículos com filtros de status e busca (tablet)](/images/projects/yardpilot/web/tablet-inventory.webp)
![Veículos com filtros de status e busca (largura de celular)](/images/projects/yardpilot/web/mobile-inventory.webp)
![Estoque de veículos: A tabela reduzida por filtros](/images/projects/yardpilot/web/desktop-inventory-filtered.webp)
![Estoque de veículos: Três veículos selecionados e o seletor de colunas aberto](/images/projects/yardpilot/web/desktop-inventory-bulk-and-columns.webp)
![Estoque de veículos: Quando nenhum veículo corresponde aos filtros](/images/projects/yardpilot/web/desktop-inventory-no-results.webp)
![Estoque de veículos: Pátio novo, ainda sem veículos](/images/projects/yardpilot/web/desktop-inventory-empty-new-yard.webp)
![Estoque de veículos: A tabela enquanto carrega](/images/projects/yardpilot/web/desktop-inventory-loading.webp)
![Estoque de veículos: A tabela quando o servidor não responde](/images/projects/yardpilot/web/desktop-inventory-error.webp)
![Estoque de veículos: Veículo aberto em um painel lateral](/images/projects/yardpilot/web/vehicle-panel.webp)
![Detalhes do veículo: local, chaves, fotos e histórico (tablet)](/images/projects/yardpilot/web/tablet-vehicle-panel.webp)
![Detalhes do veículo: local, chaves, fotos e histórico (largura de celular)](/images/projects/yardpilot/web/mobile-vehicle-panel.webp)
![Estoque de veículos: O painel lateral do veículo enquanto carrega](/images/projects/yardpilot/web/desktop-vehicle-panel-loading.webp)
![Estoque de veículos: Veículo com as fotos do check-in](/images/projects/yardpilot/web/desktop-vehicle-panel-photos.webp)
![Estoque de veículos: Foto aberta em tamanho grande](/images/projects/yardpilot/web/desktop-inventory-photo-viewer.webp)
![Estoque de veículos: Veículo que está na oficina](/images/projects/yardpilot/web/desktop-vehicle-panel-in-workshop.webp)
![Estoque de veículos: Veículo já vendido](/images/projects/yardpilot/web/desktop-vehicle-panel-sold.webp)
![Estoque de veículos: Formulário para adicionar um veículo](/images/projects/yardpilot/web/desktop-inventory-add-vehicle.webp)
![Estoque de veículos: Formulário de adição antes da consulta do chassi](/images/projects/yardpilot/web/desktop-inventory-add-vehicle-vin-not-looked-up.webp)
![Estoque de veículos: Formulário de adição avisando que o chassi já está no pátio](/images/projects/yardpilot/web/desktop-inventory-add-vehicle-vin-in-yard.webp)
![Estoque de veículos: Formulário de adição com campos faltando destacados](/images/projects/yardpilot/web/desktop-inventory-add-vehicle-form-error.webp)
![Estoque de veículos: Confirmação de que o veículo foi adicionado](/images/projects/yardpilot/web/desktop-inventory-vehicle-added.webp)
![Estoque de veículos: O novo veículo contado na lista, com aviso para abri-lo](/images/projects/yardpilot/web/desktop-inventory-vehicle-added-fixed.webp)
![Estoque de veículos: Formulário para editar um veículo](/images/projects/yardpilot/web/desktop-inventory-edit-vehicle.webp)
![Estoque de veículos: Formulário de edição com campos inválidos destacados](/images/projects/yardpilot/web/desktop-inventory-edit-vehicle-form-error.webp)
![Estoque de veículos: Pedido de confirmação antes de remover um veículo](/images/projects/yardpilot/web/desktop-inventory-remove-vehicle.webp)
![Alertas abertos agrupados em relatos de campo, tarefas atrasadas, sincronização e pátio](/images/projects/yardpilot/web/alerts.webp)
![Tarefa atrasada com manobrista, trajeto e linha do tempo (tablet)](/images/projects/yardpilot/web/tablet-alerts.webp)
![Tarefa atrasada com manobrista, trajeto e linha do tempo (largura de celular)](/images/projects/yardpilot/web/mobile-alerts.webp)
![Alertas: Celular com alterações aguardando sincronização](/images/projects/yardpilot/web/desktop-alerts-sync.webp)
![Alertas: Celular cuja sincronização falhou](/images/projects/yardpilot/web/desktop-alerts-sync-failed.webp)
![Alertas: Tarefa atrasada e quem está com ela](/images/projects/yardpilot/web/desktop-alerts-overdue-task.webp)
![Alertas: Leitura de um chassi que já está no pátio](/images/projects/yardpilot/web/desktop-alerts-vin-already-in-yard.webp)
![Alertas: Registrando onde um carro desaparecido foi encontrado](/images/projects/yardpilot/web/desktop-alerts-mark-as-found.webp)
![Alertas: Quando não há nada a decidir](/images/projects/yardpilot/web/desktop-alerts-empty.webp)
![Alertas: A lista enquanto carrega](/images/projects/yardpilot/web/desktop-alerts-loading.webp)
![Alertas: A lista quando o servidor não responde](/images/projects/yardpilot/web/desktop-alerts-error.webp)
![Indicadores: Como o pátio está hoje](/images/projects/yardpilot/web/insights.webp)
![Números do pátio, das tarefas e dos manobristas no dia (tablet)](/images/projects/yardpilot/web/tablet-insights.webp)
![Números do pátio, das tarefas e dos manobristas no dia (largura de celular)](/images/projects/yardpilot/web/mobile-insights.webp)
![Indicadores: Tarefas, pontualidade e tempo offline de cada manobrista](/images/projects/yardpilot/web/desktop-insights-porters.webp)
![Indicadores: Andamento das tarefas e quanto tempo levam](/images/projects/yardpilot/web/desktop-insights-tasks.webp)
![Indicadores: Quando ainda não há dados](/images/projects/yardpilot/web/desktop-insights-empty.webp)
![Indicadores: Os números enquanto carregam](/images/projects/yardpilot/web/desktop-insights-loading.webp)
![Indicadores: Os números quando o servidor não responde](/images/projects/yardpilot/web/desktop-insights-error.webp)
![Editor do mapa do pátio: Desenhando o pátio visto de cima sobre a imagem de satélite](/images/projects/yardpilot/web/map-editor.webp)
![Camadas, ferramentas de desenho e detalhes da zona (tablet)](/images/projects/yardpilot/web/tablet-map-editor.webp)
![Aviso para abrir o editor em uma tela maior (largura de celular)](/images/projects/yardpilot/web/mobile-map-editor.webp)
![Editor do mapa do pátio: Pátio ainda sem nenhum desenho](/images/projects/yardpilot/web/desktop-map-editor-empty-yard.webp)
![Editor do mapa do pátio: O editor enquanto carrega](/images/projects/yardpilot/web/desktop-map-editor-loading.webp)
![Editor do mapa do pátio: Bem afastado, com as vagas mostradas só como contorno](/images/projects/yardpilot/web/desktop-map-editor-zoom-levels.webp)
![Editor do mapa do pátio: Zonas coloridas conforme a lotação](/images/projects/yardpilot/web/desktop-map-editor-occupancy.webp)
![Editor do mapa do pátio: Predefinições e a lista de camadas à esquerda](/images/projects/yardpilot/web/desktop-map-editor-presets-and-layers.webp)
![Editor do mapa do pátio: Buscando na lista de camadas](/images/projects/yardpilot/web/desktop-map-editor-layers-search.webp)
![Editor do mapa do pátio: Desenho da planta com a imagem de satélite oculta](/images/projects/yardpilot/web/desktop-map-editor-plan-view.webp)
![Editor do mapa do pátio: Explicando a diferença entre zona de estacionamento e área de serviço](/images/projects/yardpilot/web/desktop-map-editor-zone-or-area-popover.webp)
![Editor do mapa do pátio: Contornando uma nova zona de estacionamento no mapa](/images/projects/yardpilot/web/desktop-map-editor-drawing-a-zone.webp)
![Editor do mapa do pátio: Zona nova com as fileiras digitadas, vaga a vaga](/images/projects/yardpilot/web/desktop-map-editor-drawing-a-zone-rows.webp)
![Editor do mapa do pátio: Pintando as vagas de uma zona em uma grade](/images/projects/yardpilot/web/desktop-map-editor-zone-grid.webp)
![Editor do mapa do pátio: Zona recém-contornada, esperando a primeira rua](/images/projects/yardpilot/web/desktop-map-editor-zone-drawn.webp)
![Editor do mapa do pátio: Vagas da zona definidas por fileiras e colunas](/images/projects/yardpilot/web/desktop-map-editor-rows-and-columns.webp)
![Editor do mapa do pátio: Escolhendo como preencher uma zona vazia](/images/projects/yardpilot/web/desktop-map-editor-fill-this-zone.webp)
![Editor do mapa do pátio: Preenchendo uma zona com fileiras de vagas de uma só vez](/images/projects/yardpilot/web/desktop-map-editor-block-fill.webp)
![Editor do mapa do pátio: Escolhendo um modelo pronto de disposição das vagas](/images/projects/yardpilot/web/desktop-map-editor-block-fill-use-preset.webp)
![Editor do mapa do pátio: Prévia do preenchimento removendo vagas que atrapalham](/images/projects/yardpilot/web/desktop-map-editor-block-fill-spots-in-the-way.webp)
![Editor do mapa do pátio: Girando as fileiras preenchidas pela alça redonda](/images/projects/yardpilot/web/desktop-map-editor-block-fill-rotate-handle.webp)
![Editor do mapa do pátio: Fileiras de uma zona nova listadas com a contagem de vagas](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-rows-tab.webp)
![Editor do mapa do pátio: Digitando medidas exatas e escolhendo a unidade](/images/projects/yardpilot/web/desktop-map-editor-precision.webp)
![Editor do mapa do pátio: Mudando o ângulo dos carros estacionados](/images/projects/yardpilot/web/desktop-map-editor-change-the-angle.webp)
![Editor do mapa do pátio: Fileira acompanhando uma rua curva](/images/projects/yardpilot/web/desktop-map-editor-curved-street.webp)
![Editor do mapa do pátio: Fileira espelhada para o outro lado da rua](/images/projects/yardpilot/web/desktop-map-editor-row-mirrored.webp)
![Editor do mapa do pátio: Arrastando uma fileira ao longo da rua](/images/projects/yardpilot/web/desktop-map-editor-dragging-a-row.webp)
![Editor do mapa do pátio: Desenhando uma rua pelo pátio](/images/projects/yardpilot/web/desktop-map-editor-drawing-a-street.webp)
![Editor do mapa do pátio: Rua posicionada no mapa](/images/projects/yardpilot/web/desktop-map-editor-street-placed.webp)
![Editor do mapa do pátio: Contornando uma nova área de serviço](/images/projects/yardpilot/web/desktop-map-editor-drawing-an-area.webp)
![Editor do mapa do pátio: Escolhendo o tipo de uma área de serviço](/images/projects/yardpilot/web/desktop-map-editor-service-area-pick-a-kind.webp)
![Editor do mapa do pátio: Criando um novo tipo de área de serviço](/images/projects/yardpilot/web/desktop-map-editor-service-area-new-kind.webp)
![Editor do mapa do pátio: Editando um tipo de área de serviço](/images/projects/yardpilot/web/desktop-map-editor-service-area-edit-kind.webp)
![Editor do mapa do pátio: Confirmando a remoção de um tipo de área de serviço](/images/projects/yardpilot/web/desktop-map-editor-service-area-delete-kind.webp)
![Editor do mapa do pátio: Duas baias de lavagem mostradas com ícone próprio](/images/projects/yardpilot/web/desktop-map-editor-service-area-custom-kind.webp)
![Editor do mapa do pátio: Ferramentas de obstáculo, portão e proibido estacionar](/images/projects/yardpilot/web/desktop-map-editor-obstacles-and-no-parking.webp)
![Editor do mapa do pátio: Escolhendo o tipo e o formato de um obstáculo](/images/projects/yardpilot/web/desktop-map-editor-add-obstacle.webp)
![Editor do mapa do pátio: Obstáculo posicionado no mapa](/images/projects/yardpilot/web/desktop-map-editor-obstacle-placed.webp)
![Editor do mapa do pátio: Adicionando um portão](/images/projects/yardpilot/web/desktop-map-editor-add-gate.webp)
![Editor do mapa do pátio: Marcando uma faixa de proibido estacionar](/images/projects/yardpilot/web/desktop-map-editor-add-no-parking.webp)
![Editor do mapa do pátio: Nome e código de uma zona no painel lateral](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code.webp)
![Editor do mapa do pátio: Código da zona já usado por outra zona](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code-in-use.webp)
![Editor do mapa do pátio: Código da zona já em uso, então outro é aplicado](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code-taken.webp)
![Editor do mapa do pátio: Código da zona já usado pela zona East Rows](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code-rejected.webp)
![Editor do mapa do pátio: Perguntando se os códigos da zona também devem mudar](/images/projects/yardpilot/web/desktop-map-editor-rename-the-zone.webp)
![Editor do mapa do pátio: Selecionando vários itens com uma caixa de arrastar](/images/projects/yardpilot/web/desktop-map-editor-box-select.webp)
![Editor do mapa do pátio: Vários itens selecionados ao mesmo tempo](/images/projects/yardpilot/web/desktop-map-editor-several-selected.webp)
![Editor do mapa do pátio: Escolhendo entre itens sobrepostos sob o clique](/images/projects/yardpilot/web/desktop-map-editor-overlap-chooser.webp)
![Editor do mapa do pátio: Ferramenta que espera existir uma rua antes](/images/projects/yardpilot/web/desktop-map-editor-tool-blocked.webp)
![Editor do mapa do pátio: Os atalhos de teclado do editor](/images/projects/yardpilot/web/desktop-map-editor-keyboard-shortcuts.webp)
![Editor do mapa do pátio: Um problema encontrado antes de publicar](/images/projects/yardpilot/web/desktop-map-editor-validation-error.webp)
![Editor do mapa do pátio: Números de vaga e códigos de zona repetidos impedem a publicação](/images/projects/yardpilot/web/desktop-map-editor-validation-error-spot-numbers.webp)
![Editor do mapa do pátio: Revisando as mudanças antes de publicar o mapa](/images/projects/yardpilot/web/desktop-map-editor-publish.webp)
![Editor do mapa do pátio: Nova versão do mapa publicada para os manobristas](/images/projects/yardpilot/web/desktop-map-editor-published.webp)
![Editor do mapa do pátio: Pedido de confirmação antes de descartar o rascunho](/images/projects/yardpilot/web/desktop-map-editor-discard-the-draft.webp)
![Os manobristas do pátio em uma lista](/images/projects/yardpilot/web/porters.webp)
![Lista de manobristas com status online e última sincronização (tablet)](/images/projects/yardpilot/web/tablet-porters.webp)
![Lista de manobristas com status online e última sincronização (largura de celular)](/images/projects/yardpilot/web/mobile-porters.webp)
![Manobristas: Um manobrista aberto com sua atividade](/images/projects/yardpilot/web/desktop-porters-porter-detail.webp)
![Manobristas: Formulário para adicionar um manobrista](/images/projects/yardpilot/web/desktop-porters-add-porter.webp)
![Manobristas: Formulário de adição com campos inválidos destacados](/images/projects/yardpilot/web/desktop-porters-add-porter-error.webp)
![Manobristas: Confirmação de que o manobrista foi adicionado](/images/projects/yardpilot/web/desktop-porters-porter-added.webp)
![Manobristas: Formulário para editar um manobrista](/images/projects/yardpilot/web/desktop-porters-edit-porter.webp)
![Manobristas: Pedido de confirmação antes de remover um manobrista](/images/projects/yardpilot/web/desktop-porters-remove-porter.webp)
![Manobristas: Confirmação de que o manobrista foi removido](/images/projects/yardpilot/web/desktop-porters-porter-removed.webp)
![A lista quando o pátio não tem manobristas](/images/projects/yardpilot/web/desktop-porters-empty.webp)
![Manobristas: A lista enquanto carrega](/images/projects/yardpilot/web/desktop-porters-loading.webp)
![Manobristas: A lista quando o servidor não responde](/images/projects/yardpilot/web/desktop-porters-error.webp)
![Configurações do escritório: Nome, endereço e dados básicos do pátio](/images/projects/yardpilot/web/settings-yard.webp)
![Nome do pátio, fuso horário, portões e unidades (tablet)](/images/projects/yardpilot/web/tablet-settings-yard.webp)
![Nome do pátio, fuso horário, portões e unidades (largura de celular)](/images/projects/yardpilot/web/mobile-settings-yard.webp)
![Configurações do escritório: Dados do pátio salvos](/images/projects/yardpilot/web/desktop-settings-yard-saved.webp)
![Configurações do escritório: Formulário do pátio com campos inválidos destacados](/images/projects/yardpilot/web/desktop-settings-yard-form-error.webp)
![Configurações do escritório: Prazos, atribuição de manobristas e quando os alertas disparam](/images/projects/yardpilot/web/desktop-settings-tasks-and-alerts.webp)
![Configurações do escritório: Escolhendo quais notificações receber](/images/projects/yardpilot/web/desktop-settings-notifications.webp)
![Configurações do escritório: Opções de senha, entrada e segurança](/images/projects/yardpilot/web/desktop-settings-security-and-sign-in.webp)
![Configurações do escritório: A equipe do escritório e seus papéis](/images/projects/yardpilot/web/desktop-settings-team.webp)
![Configurações do escritório: Editando o papel de um membro da equipe](/images/projects/yardpilot/web/desktop-settings-team-edit-person.webp)
![Configurações do escritório: Pedido de confirmação antes de remover um membro da equipe](/images/projects/yardpilot/web/desktop-settings-team-remove-person.webp)
![Configurações do escritório: Confirmação de que o membro da equipe foi removido](/images/projects/yardpilot/web/desktop-settings-team-person-removed.webp)
![Configurações do escritório: Aba da equipe fechada para quem não é gerente do pátio](/images/projects/yardpilot/web/desktop-settings-team-no-permission.webp)
![Configurações do escritório: As configurações enquanto carregam](/images/projects/yardpilot/web/desktop-settings-loading.webp)
![Notificações e menus: Trocando entre os pátios da empresa](/images/projects/yardpilot/web/desktop-yard-switcher.webp)
![Notificações e menus: O menu sob o nome do usuário](/images/projects/yardpilot/web/desktop-profile-menu.webp)
![Notificações e menus: O painel de notificações aberto pelo sino](/images/projects/yardpilot/web/desktop-notifications-panel.webp)
![Notificações e menus: O painel de notificações quando está vazio](/images/projects/yardpilot/web/desktop-notifications-panel-empty.webp)
![Notificações e menus: O painel de notificações enquanto carrega](/images/projects/yardpilot/web/desktop-notifications-panel-loading.webp)
![Notificações e menus: O painel de notificações quando o servidor não responde](/images/projects/yardpilot/web/desktop-notifications-panel-error.webp)
![Páginas de erro e status: Página não encontrada, com links para entrar ou voltar](/images/projects/yardpilot/web/desktop-system-404.webp)
![Páginas de erro e status: Página não encontrada, exibida sozinha, sem o menu](/images/projects/yardpilot/web/desktop-system-404-no-navigation.webp)
![Páginas de erro e status: Página fechada para o papel do usuário](/images/projects/yardpilot/web/desktop-system-403.webp)
![Páginas de erro e status: O servidor falhou ao carregar uma página](/images/projects/yardpilot/web/desktop-system-500.webp)
![Páginas de erro e status: O painel fora do ar para manutenção programada](/images/projects/yardpilot/web/desktop-system-maintenance.webp)
![Páginas de erro e status: O painel sem conexão com a internet](/images/projects/yardpilot/web/desktop-system-offline.webp)
![Conta e busca: O perfil do próprio usuário](/images/projects/yardpilot/web/desktop-account-my-profile.webp)
![Conta e busca: Opções de ajuda e suporte](/images/projects/yardpilot/web/desktop-account-help-and-support.webp)
![Conta e busca: Pedido de confirmação antes de sair](/images/projects/yardpilot/web/desktop-account-sign-out.webp)
![Conta e busca: A caixa de busca aberta, pronta para digitar](/images/projects/yardpilot/web/desktop-search.webp)
![Conta e busca: Busca encontrando veículos, tarefas e locais](/images/projects/yardpilot/web/desktop-search-several-results.webp)
![Conta e busca: A busca enquanto procura](/images/projects/yardpilot/web/desktop-search-loading.webp)
![Conta e busca: A busca quando nada corresponde](/images/projects/yardpilot/web/desktop-search-no-results.webp)
![Conta e busca: Os atalhos de teclado do painel](/images/projects/yardpilot/web/desktop-account-keyboard-shortcuts.webp)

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
