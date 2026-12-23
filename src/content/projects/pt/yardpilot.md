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

- **Partes:** um app Flutter para Android e iOS, um painel Angular para o escritório, cinco serviços Kotlin e Spring Boot, cinco bancos PostgreSQL e PostGIS, um contrato OpenAPI e uma landing page (desenhada, ainda não construída).
- **O contrato:** 124 operações em 98 caminhos, em 19 tags, com 216 schemas. O app, o painel e o backend são construídos em cima desse mesmo arquivo.
- **O design:** um arquivo FigCraft com o design system, o app, o painel nas larguras desktop, tablet e celular, e a landing page, tudo em claro e escuro.
- **Offline first:** o app salva toda mudança primeiro no celular, com a hora em que aconteceu, e envia depois em lotes.
- **Qualidade:** 77 testes de integração em um PostGIS de verdade, cerca de 1.630 casos de teste no app e cerca de 1.910 no painel (contados no código-fonte), testes ponta a ponta com Playwright e 10 workflows do GitHub Actions.
- **Decisões escritas:** 91 registros de decisão de arquitetura e 1.396 commits entre 2026-12-10 e 2026-12-22.

**Status, com honestidade.** Todas as partes existem e são testadas isoladamente, mas as partes **ainda não estão ligadas de ponta a ponta**. O app roda em repositórios falsos que leem dados mock embutidos, o painel roda em mocks por padrão e pode ser apontado para os serviços reais, e o backend implementa as 124 operações, com algumas respostas preenchidas por seed ou simplificadas, sem push, sem publicador ao vivo e sem armazenamento de objetos. Nenhum teste atravessa duas partes. O objetivo deste estudo de caso é mostrar como o sistema foi projetado e construído, e ser exato sobre o que roda hoje.

### O que o produto faz

O que o produto foi desenhado para fazer (o status acima diz quais partes rodam hoje):

- **Check-in:** o manobrista escaneia o VIN, confirma o veículo, tira as fotos da condição e o veículo é registrado. Cada veículo tem uma etiqueta de VIN no design (QR code e código de barras); o backend devolve um SVG simples com o código da etiqueta e o VIN em texto.
- **Tarefas:** o escritório cria tarefas de movimentação e as atribui aos manobristas, que as veem no celular e as cumprem passo a passo.
- **Pátio ao vivo:** um mapa de satélite com zonas, fileiras, vagas e ocupação, e os manobristas sobre ele (em mocks; o backend real não envia eventos ao vivo).
- **Offline first:** o app continua funcionando sem sinal, e nada se perde.
- **Alertas:** carro não encontrado, carro achado em outro lugar, vaga ocupada e VIN já no pátio (gerados pelas mudanças do celular), além de tarefas atrasadas, celulares offline e zonas cheias no design e nos dados de exemplo, decididos pelo escritório.

### Como ler este estudo de caso

- [Requisitos](#requisitos): os requisitos funcionais e não funcionais, cada um com o seu status real.
- [Produto e arquitetura](#produto-e-arquitetura): o produto, o ciclo de vida do veículo, a arquitetura e o processo de design.
- [O app do manobrista (Flutter)](#o-app-do-manobrista-flutter): o app Flutter, a Clean Architecture com Bloc e o outbox offline-first.
- [O painel do escritório (Angular)](#o-painel-do-escritório-angular): o painel Angular, o cliente de API gerado, mocks contra serviços reais e o design responsivo.
- [A landing page](#a-landing-page): a landing page, desenhada e documentada.
- [O backend (Kotlin e Spring Boot)](#o-backend-kotlin-e-spring-boot): os cinco serviços Kotlin, o NGINX e os fluxos implementados no código.
- [Modelo de dados e contrato da API](#modelo-de-dados-e-contrato-da-api): os bancos de dados, os diagramas ER e o contrato OpenAPI com seus modelos de dados.
- [Como é construído e verificado](#como-é-construído-e-verificado): CI/CD, testes, convenções e uma matriz de status honesta.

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

## Produto e arquitetura

Esta parte explica para que serve o YardPilot, quem o usa, como um veículo e uma tarefa percorrem o sistema, como as partes se encaixam e como o design foi feito antes de qualquer código. As afirmações de status seguem o README da raiz de 2026-12-22 e o código: toda parte existe, mas as partes ainda não estão ligadas de ponta a ponta.

### O problema e o produto

Um pátio de veículos recebe centenas ou milhares de carros, estaciona em zonas, fileiras e vagas, move de um lado para o outro e libera cada um por uma área de saída. A falha comum é simples: ninguém sabe exatamente onde um carro está, quem o está movendo ou por que ele ainda não saiu do lugar. O objetivo escrito em `docs/product-overview.md` é que **todo carro seja sempre encontrável e toda movimentação fique registrada**: o manobrista vai direto a qualquer carro, o escritório sempre sabe onde cada carro está e quem trabalha nele, e o serviço sai no prazo.

O YardPilot é um projeto full-stack de portfólio, **inspirado na** varejista de veículos AutoNation. Ele não tem relação com a empresa e não copia nada dela: a inspiração é só o tipo de operação (um grande pátio de carros com pessoas conduzindo-os). São dois produtos que compartilham um único conjunto de dados:

| Produto | Quem usa | Dispositivo | Função principal |
|---|---|---|---|
| **YardPilot** (app) | Manobristas do pátio | Celular, Android e iOS | Fazer check-in, estacionar e mover carros, levá-los a uma área de saída, achar qualquer carro, mesmo sem sinal |
| **YardPilot Office** (painel) | Gerentes do pátio, despachantes, visualizadores, admins | Navegador desktop primeiro, com layouts de tablet e mobile desenhados | Ver o pátio ao vivo, enviar tarefas aos manobristas, gerir veículos, o mapa do pátio, a equipe e as regras |

Existe também uma landing page, mas ela existe **apenas como design** (páginas `Landing Page - Light Mode` e `Dark Mode` do arquivo de design, descritas em `design/landing.md`). Não há código de landing no repositório.

#### Quem usa

| Papel | Produto | O que pode fazer |
|---|---|---|
| **Manobrista** (porter) | App | Fazer check-in de veículos, executar tarefas Move (inclusive para uma área de saída), atualizar o status de um veículo, reportar problemas. Cada permissão pode ser ligada ou desligada por manobrista |
| **Gerente do pátio** (yard manager) | Painel | Tudo no pátio, inclusive equipe e segurança. É o único papel que convida pessoas ou muda papéis |
| **Despachante** (dispatcher) | Painel | Tarefas, alertas, editor do mapa e manobristas. As configurações de segurança são somente leitura, não convida pessoas |
| **Visualizador** (viewer) | Painel | Vê tudo, não altera nada |
| **Admin** | Painel | Cria e edita usuários do escritório e manobristas, redefine senhas e abre qualquer pátio pelo seletor de pátio |

O contrato tem dois tipos de conta (`kind`: `porter`, `office`) e cinco papéis (`porter`, `yard_manager`, `dispatcher`, `viewer`, `admin`), e o `GET /v1/me` atende os dois produtos. Manobristas, gerentes, despachantes e visualizadores pertencem a **um pátio**; só o admin atravessa pátios. Manobristas entram com matrícula (employee ID), usuários do escritório com e-mail de trabalho (ou SSO da empresa). A ADR-0013 (2026-12-18) fixou que **o app é só para manobristas**: os outros papéis usam o painel, que tem todos os dados do app e mais.

#### O que está no escopo e o que está fora

- **No escopo:** o registro exato de onde cada veículo está (zona, fileira, vaga ou uma área), as tarefas Move que mudam isso, os relatos de campo do manobrista (carro não encontrado, carro achado em outro lugar, vaga ocupada, VIN já no pátio), alertas que pedem decisão do escritório, o mapa de satélite do pátio com editor de planta, trabalho offline no celular e indicadores para o escritório.
- **Fora do escopo, por decisão (2026-12-12):** **não é um sistema de leilão**. Não há dias de venda, listas de corrida, pistas, compradores, consignantes nem resultados de venda, nem app de comprador nem acesso para visitantes externos. Um carro sai do pátio quando o escritório o remove ou um manobrista o leva a uma área de saída; o motivo da saída fica fora do produto.
- **Sem redefinição de senha por autoatendimento.** O admin redefine as senhas pelo painel.
- **Sem telas de conflito para o manobrista.** O manobrista só vê "ainda não sincronizado" ou "falha na sincronização"; conflitos, como o mesmo VIN em dois lugares, viram alertas que o escritório resolve.
- **Nuance sobre "leilão".** O produto não faz leilão, mas decisões posteriores (ADR-0014 a ADR-0018, dezembro de 2026) permitem que o pátio registre **áreas** tipadas (`parking`, `triage`, `workshop`, `auction`, mais a área de retirada ou saída) e criaram status de veículo como `in_triage` e `at_auction`. O YardPilot só sabe que o carro está naquela área. O trabalho feito ali deveria ser **simulado pelo servidor** com temporizadores aleatórios (ADR-0016 e 0017, ambas ainda `proposed`). O backend não tem nenhum job agendado para essa simulação: é uma decisão no papel, não código rodando.

### O ciclo de vida do veículo

Um veículo tem um status por vez. O enum `Vehicle.status` do contrato (`backend/api/openapi.json`) tem 14 valores. Seis são definidos por pessoas; oito só pelo servidor, no fim de uma etapa simulada.

| Status | Exibido como | Definido por |
|---|---|---|
| `expected` | Expected (esperado) | Escritório, ao cadastrar um veículo |
| `parked` | In yard (no pátio) | Manobrista (check-in, estacionar), escritório (marcar como encontrado) |
| `staged` | In exit area (na área de saída) | Manobrista ou escritório |
| `ready_to_leave` | Ready to leave (pronto para sair) | Manobrista ou escritório |
| `missing` | Not found (não encontrado, alerta grave) | Manobrista reporta |
| `removed` | Removed (removido) | Escritório |
| `in_triage`, `ready_to_park`, `ready_for_auction`, `at_auction`, `sold`, `not_sold`, `in_workshop`, `ready_to_return` | In triage, Ready to park e assim por diante | Só o servidor (ADR-0016); no código de hoje um check-in novo é gravado como `in_triage` |

Selos como "tarefa aberta", "check-in hoje" ou "mais de 21 dias" são derivados, não gravados. O diagrama mostra os seis status humanos mais o caminho de chegada pela triagem que a ADR-0015 acrescentou.

```mermaid
stateDiagram-v2
  [*] --> expected: escritório cadastra
  expected --> in_triage: check-in no portão
  in_triage --> ready_to_park: triagem termina
  ready_to_park --> parked: Move para uma vaga
  parked --> staged: movido para área de saída
  staged --> ready_to_leave: liberado para sair
  parked --> ready_to_leave: liberado para sair
  parked --> missing: manobrista não encontra
  missing --> parked: escritório marca como achado
  ready_to_leave --> removed: escritório remove
  removed --> [*]
```

Duas ressalvas. O diagrama mais antigo do README vai direto de `expected` para `parked` no check-in, que era o design antes de a ADR-0015 (2026-12-18) fazer o check-in terminar na área de triagem. E as transições a partir de `in_triage` e `ready_to_park` fazem parte da simulação proposta: hoje o contrato e o handler de sync gravam `in_triage` no check-in, e nada leva o carro adiante sozinho.

### Uma tarefa, de ponta a ponta

Há um único tipo de tarefa, **Move**: de uma vaga ou área para uma vaga ou área, com um **motivo** de uma lista fixa (ADR-0018): `rotation`, `adjustment`, `to_workshop`, `back_from_workshop`, `to_auction`, `back_from_auction`, `to_triage`, `to_pickup`, `park_after_triage`, `other`. O status da tarefa é `pending`, `assigned`, `in_progress`, `done` ou `cancelled`; o log de atividade tem tipos como `created`, `assigned`, `started`, `picked_up`, `arrived`, `blocked`, `resumed`, `completed`.

```mermaid
sequenceDiagram
  participant D as Despachante (painel)
  participant S as Servidor do pátio
  participant P as App do manobrista
  D->>S: Cria tarefa Move (veículo, destino, prazo)
  S-->>D: Tarefa atribuída a um manobrista
  S-)P: Push: nova tarefa (planejado)
  P->>P: Inicia, conduz, estaciona (salvo antes na outbox)
  P->>S: Envia as mudanças (POST /v1/sync/changes)
  S-->>D: Tarefa concluída, localização do veículo atualizada
```

Esse é o caminho pretendido. O que é real hoje: o quadro de tarefas do painel (criar, atribuir, cancelar, em lote, com chamadas reais no modo backend), as telas de Move e a outbox no celular, e os handlers `task_started` e `vehicle_parked` no servidor. Faltam as ligações entre eles: não há push e o envio de rede do celular é um stub, então uma tarefa criada no painel ainda não chega a um celular.

### A arquitetura

#### As partes e como conversam

```mermaid
flowchart LR
  P["App do manobrista (Flutter)"] -->|"lotes de sync"| GW["NGINX /v1"]
  O["Painel do escritório (Angular)"] -->|"REST e WebSocket ao vivo"| GW
  GW --> ID["identity"]
  GW --> YD["yard"]
  GW --> OP["operations"]
  GW --> NT["notify"]
  GW --> IN["insights"]
  OP --> DB[("PostgreSQL + PostGIS")]
  OP -.-> MQ[("RabbitMQ, planejado")]
  C["backend/api/openapi.json"] -. "contrato" .-> P
  C -. "contrato" .-> O
  C -. "contrato" .-> GW
```

O backend são cinco serviços Spring Boot em Kotlin, um projeto Gradle com uma pasta por serviço. A divisão segue uma regra de `docs/architecture.md`: **o lote de sync de um manobrista deveria ser aplicado em uma única transação de banco**, então veículos, ocupação, tarefas, alertas e sync vivem no mesmo serviço. O código ainda não faz isso: cada mudança é confirmada sozinha.

| Serviço | É dono de | Operações |
|---|---|---|
| `identity` | Usuários do escritório e contas de manobristas, login, tokens, papéis, perfil, textos de suporte | 36 |
| `yard` | Pátios, versões e pacotes do mapa, o rascunho do editor, configurações | 28 |
| `operations` | Veículos, check-in, ocupação, tarefas, alertas, sync, dispositivos, visão geral, operadores | 52 |
| `notify` | Notificações, o canal WebSocket ao vivo, contadores da barra lateral | 4 |
| `insights` | Modelos de leitura para as abas de KPI e a exportação CSV | 4 |

Os cinco serviços somam as **124 operações em 98 caminhos** do contrato. Cada serviço tem seu banco e seu usuário em um servidor PostgreSQL, então um serviço não lê as tabelas de outro (ADR-0080). A ideia é que os serviços conversem por eventos, com outbox transacional no RabbitMQ; o RabbitMQ está no `compose.yaml` local, mas nenhum código de serviço o usa, então o repasse de eventos ainda é planejado (a ADR-0086 está `proposed`).

#### Contrato primeiro

A ordem de trabalho é fixa (ADR-0077): o contrato é escrito antes do código, para que o app e o painel nunca esperem o backend.

```mermaid
flowchart LR
  DS["Design (FigCraft)"] --> DOC["Docs: produto, API"]
  DOC --> C["Contrato: openapi.json"]
  C --> M["Mocks, construídos e validados"]
  M --> A["App (Flutter)"]
  M --> W["Painel (Angular)"]
  C --> B["Backend (Kotlin)"]
```

O `openapi.json` (versão `0.2.1-proposal`) tem 124 operações em 19 tags, e `backend/api/mocks/` guarda as respostas de exemplo que os clientes usam. O painel usa um cliente gerado (ADR-0030) e um interceptor HTTP que serve os mocks em desenvolvimento (ADR-0032); o app escreve o JSON à mão, sem geração de código (ADR-0072), e embute os mocks (ADR-0084); o backend gera as interfaces da API a partir do contrato, divididas por cliente (ADR-0055).

#### Offline first, em alto nível

O celular é a fonte da verdade do que o manobrista fez, até o servidor receber. Toda mudança é salva numa **outbox Drift** local com a hora em que aconteceu (ADR-0027) e enviada depois, em lotes; o servidor aplica as mudanças **uma a uma e uma única vez** (ADR-0063), então repetir é seguro, e a regra quando os dois lados mexeram no mesmo registro é que o celular vence depois que o manobrista tocou nele (ADR-0078). Essa regra está decidida, mas não implementada no servidor: hoje uma mudança sobrescreve os campos que cita. A outbox e seus testes são reais. A parte que a envia ao servidor é a que falta.

#### As decisões-chave

O repositório tem 91 ADRs numeradas (`docs/adr/`) mais o arquivo de perguntas abertas que registra as respostas com data. Algumas das que moldam o sistema inteiro:

| Data | Decisão | Troca (trade-off) |
|---|---|---|
| 2026-12-10 | PostgreSQL com PostGIS para todos os serviços (stack da arquitetura) | Zonas são polígonos e manobristas enviam pontos de GPS, então "qual zona" e "vaga livre mais próxima" viram consultas SQL; custa uma imagem mais pesada que o PostgreSQL puro |
| 2026-12-18 | ADR-0013: o app atende só manobristas | Um usuário para desenhar; um gerente no pátio não consegue nem olhar no app |
| 2026-12-18 | ADR-0014: o pátio é dividido em áreas tipadas ligadas por tarefas Move | Uma tarefa que o manobrista já conhece; o contrato e o editor do mapa crescem |
| 2026-12-19 | ADR-0027: as mudanças do celular ficam numa outbox Drift (substitui o salvamento falso da ADR-0009) | Nada se perde offline; a complexidade do sync vai para o servidor |
| 2026-12-20 | ADR-0030: construir o painel contra o contrato com cliente gerado | O painel pôde ser concluído antes de o backend existir; os mocks precisam acompanhar o contrato |
| 2026-12-20 | ADR-0040: desenhar a planta em SVG sobre o Google Maps (substitui a ADR-0033, só SVG) | Imagem de satélite real; exige chave, com fundo simples como alternativa |
| 2026-12-21 | ADR-0052: um projeto Gradle, uma pasta por serviço | Bibliotecas compartilhadas e um build só; os serviços ainda não são implantados isoladamente |
| 2026-12-22 | ADR-0066: uma tabela por coleção (substitui os documentos JSON da ADR-0056) | O banco garante o que pode; mais migrações |
| 2026-12-22 | ADR-0071 e 0070: Bloc como único gerenciador de estado, Clean Architecture por feature no app | Muitos arquivos pequenos; cada camada é testável |
| 2026-12-22 | ADR-0076: um repositório, todas as partes mudam juntas | Uma correção num cliente muda o backend no mesmo commit; sem deriva entre repositórios |
| 2026-12-22 | ADR-0083: um pipeline por parte em todo pull request | Retorno rápido por parte; nenhum teste ainda atravessa duas partes |

Sete ADRs escritas no mesmo dia (0085 a 0091, todas `proposed`) revisam o código e propõem correções, por exemplo um fluxo de refresh token nos dois clientes (ADR-0089) e recusar qualquer operação que o contrato não atribui a um papel (ADR-0088). São decisões à espera de aplicação, não comportamento.

### O processo de design

O design veio primeiro. O arquivo `design/YardPilot.figcraft` (FigCraft) é declarado a verdade da interface (ADR-0038) e toda mudança de UI é feita nele antes (ADR-0008). Ele tem 13 páginas (`design/pages.md`): Style Guide, Components, App Light e Dark, Web Desktop, Tablet e Mobile (cada uma clara e escura), as páginas de Landing (clara e escura) e uma página de conceitos e rascunhos substituídos. Os frames têm números únicos (`W02.07 · Dispatch board · Task detail` na web, `13.03 · Check-in · Done` no app, `design/naming.md`).

O design system tem uma paleta compartilhada entre app e web (rosa de destaque `#E41665`, azul-marinho de texto `#093352`, cores de status), uma família tipográfica (Inter, com escala do app e uma escala web um pouco menor), escala de raios de 6 a total, espaçamento em múltiplos de 4 e componentes com estados, como Button (4 tipos por 6 estados), Input, Sidebar, Spot cell, Area tag e Reason chip. O tema escuro vem do modo Dark das variáveis de cor, e a web tem gêmeos de tablet (768) e mobile (390) das telas desktop.

![Página Style Guide: a paleta compartilhada. Quando o valor do app e o da web diferem, o quadrado é dividido.](/images/projects/yardpilot/design/design-system-colors.webp)
![Página Style Guide: Inter em tudo, os estilos do app à esquerda e a escala mais densa da web à direita.](/images/projects/yardpilot/design/design-system-typography.webp)
![Página Concepts: os componentes da planta do pátio (estado da vaga por ângulo, carro em vista superior, corredores, portões, etiquetas de fileira). Os títulos ainda estão em português no arquivo.](/images/projects/yardpilot/design/design-system-plan-components.webp)
![Página Concepts, frame B8: o editor de planta, um bloco de vagas inclinadas desenhado sobre imagem de satélite. É um frame de conceito, o design que o editor do painel segue.](/images/projects/yardpilot/design/concept-plan-editor.webp)

Outros documentos em `design/` registram o processo:

| Arquivo | O que registra |
|---|---|
| `decisions-log.md` | Toda pergunta surgida no design, as opções e a resposta; desde 2026-12-19 a opção recomendada é escolhida e registrada, e decisões que moldam o projeto vão para uma ADR |
| `screen-parity.md` | Cada módulo mobile mapeado a um equivalente web ou a um motivo escrito para não ter (a câmera do celular não tem gêmeo na web) |
| `responsive-web.md` | Os três breakpoints (desktop a partir de 1280, tablet de 768 a 1279, mobile web até 767) e as regras por padrão: tabela vira cards, kanban vira abas |
| `web-audit.md`, `design-audit.md` | Auditorias das telas, do design system e do tema escuro, com contagem de achados altos, médios e baixos; a maioria foi reportada, não corrigida |
| `naming.md`, `pages.md` | O esquema de nomes das telas e a organização das páginas |
| `landing.md` | As páginas de marketing, baseadas na estrutura de outros produtos de frota, sem preços inventados |

As auditorias acharam problemas reais, por exemplo dados de exemplo que divergiam entre app e web (um VIN, contagens de zona), estados de componente faltando e o tema escuro do controle segmentado do mapa. O log de decisões mostra como foram resolvidos: quando design e mock divergiam, o mock vencia; quando uma falha de design aparecia na revisão de código, ela era corrigida primeiro no arquivo.

### O repositório

| Pasta | O que é | Stack | Status real |
|---|---|---|---|
| `design/` | O arquivo de design, telas exportadas e docs de design | FigCraft | Desenhado para app, painel e landing, claro e escuro (restam achados de auditoria) |
| `docs/` | Visão do produto, arquitetura, 91 ADRs, perguntas abertas, docs da API | Markdown | Escrito; alguns docs ficam atrás do código (a visão do produto ainda diz "sem tema escuro") |
| `mobile/` | App do manobrista, offline-first | Flutter, Bloc, GetIt, Drift, Google Maps | Telas, camadas Bloc e outbox construídas e testadas; roda em repositórios falsos sobre mocks embutidos, não chama o backend |
| `web/` | Painel do escritório | Angular, TypeScript, AG Grid, ECharts | Toda área do design construída; mocks por padrão (`npm start`), serviços reais com `npm run start:backend`; não rodou contra eles como um todo |
| `backend/` | Cinco serviços e o contrato | Kotlin, Spring Boot | As 124 operações implementadas; algumas respostas preenchidas por seed ou simplificadas; sem push, sem publisher ao vivo, sem object storage |
| `database/` | Schemas, migrações, verificador, diagramas ER | PostgreSQL, PostGIS | Cinco bancos com migrações, aplicadas pelos serviços na inicialização |
| `.github/` | Pipelines | GitHub Actions | Cinco pipelines de CI, quatro workflows de comentário e um de release |

O resumo: **nenhum teste atravessa duas partes**, então ainda não dá para mostrar uma mudança do celular aparecendo no painel, uma tarefa aparecendo no celular ou um mapa publicado chegando ao celular. O que dá para mostrar é o painel nos mocks, o painel nos serviços reais para login, inventário, quadro de tarefas, alertas, configurações e editor de mapa, o celular nos mocks e o servidor sozinho, com seus 77 testes de integração em um PostGIS de verdade.

## O app do manobrista (Flutter)

O app do manobrista é a parte do YardPilot que fica no bolso de quem trabalha no pátio, para Android e iOS (application id `app.yardpilot`, versão `0.1.0+1`). Com ele o manobrista faz o check-in de um veículo na entrada, leva o carro até a triagem, move o veículo para onde o escritório pedir e encontra qualquer carro do pátio, mesmo sem sinal. Ele é **offline-first**: toda alteração é salva primeiro no celular, com o horário em que aconteceu, e enviada depois.

Uma palavra sobre o estado do projeto antes dos detalhes, porque ela enquadra tudo o que vem a seguir. Os fluxos do manobrista estão construídos e testados, mas **o app ainda não chama o backend**. Todo repositório é um fake que lê respostas JSON de mock embutidas no app, a parte que envia o outbox é um substituto que aceita qualquer alteração, e nenhuma tarefa chega ao celular vinda de um servidor. O mecanismo de salvar e enfileirar alterações é real; o servidor do outro lado ainda não existe. A seção "Repositórios fake" diz exatamente o que isso significa e o que seria preciso para trocar.

### O que o app faz pelo manobrista

A área logada tem cinco abas, nesta ordem: Map, Tasks, Check-in, Vehicles e Sync. Todo o resto (um passo do check-in, um passo de uma movimentação, o perfil, as configurações, as páginas de ajuda e as legais) é tela cheia por cima das abas. Estas são as pastas de feature reais em `lib/features/`, uma por área:

| Pasta da feature | O que entrega ao manobrista |
| --- | --- |
| `auth` | Login com o Employee ID e senha, "manter conectado", folha de esqueci a senha |
| `yard_map` | O mapa do pátio, busca de veículos, detalhe da zona, troca de pátio, camadas do mapa |
| `check_in` | Escanear o VIN, confirmar o veículo, fotos de condição e avarias, levar o carro à triagem |
| `tasks` | Minhas tarefas (filtros, atrasadas e horários), detalhe da tarefa, alerta de nova tarefa |
| `move` e `spot_picker` | O fluxo de Move: ir até o carro, dirigir, estacionar; escolher uma nova vaga na planta |
| `vehicles` | Lista de veículos com filtros, detalhe do veículo com histórico, atualizar status |
| `sync` | O que espera no celular, o que falhou, o que foi enviado, a versão do mapa no aparelho |
| `profile` e `settings` | A conta do manobrista, configurações de notificação e de mapa, modo de tema |
| `support` e `legal` | Central de ajuda, contato, feedback, reportar um problema, sobre, termos, privacidade, licenças |
| `home` e `startup` | O shell com a navegação inferior, e a splash que executa os passos de inicialização |

O arquivo de design tem essas telas em claro e escuro. As faixas abaixo agrupam as telas por fluxo; o app troca para a versão escura quando o celular está no modo escuro.

#### Login e mapa do pátio

O login pede o Employee ID e uma senha. A primeira coisa que o manobrista logado vê é o mapa: o pátio sobre imagem de satélite com as zonas coloridas conforme a ocupação (`A 82%`, `C 97%`), uma folha inferior com a busca por VIN ou número de estoque, os cards das zonas e uma linha dizendo "5 tasks assigned to you". Buscar um VIN encontra o carro e foca o mapa nele, com zona, fileira e vaga.

![Login com o Employee ID](/images/projects/yardpilot/screens/app-sign-in.webp)
![O mapa do pátio com zonas e ocupação](/images/projects/yardpilot/screens/app-yard-map.webp)
![Um veículo buscado encontrado no mapa](/images/projects/yardpilot/screens/app-vehicle-found.webp)

Um detalhe: `AppRoutes.signInRequired` é `false` (decisão registrada em 2026-12-16), então a execução abre direto no mapa e a tela de login não é alcançável. A política de acesso para quando ele estiver ligado é uma função pura, `resolveRedirect`, coberta por testes.

#### Check-in

Um carro chega à entrada. A aba Check-in lista os check-ins de hoje e inicia um novo. O fluxo tem quatro passos, mostrados na barra de progresso no topo de cada tela:

1. **Escanear o VIN.** A câmera lê o código de barras do para-brisa ou da coluna da porta do motorista. Se não conseguir, o manobrista digita o VIN.
2. **Confirmar o veículo.** Ano, marca, modelo, cor, número de estoque e onde as chaves foram deixadas. Se o VIN já está no pátio, um estado de "VIN duplicado" pergunta o que fazer em vez de criar um segundo registro.
3. **Fotos de condição.** Quatro ângulos obrigatórios (frente, traseira, lado do motorista, lado do passageiro) e quantas avarias houver, cada uma com suas fotos.
4. **Levar à triagem.** O carro vai primeiro para a área de triagem e ganha uma vaga depois, por meio de um Move.

![Início do check-in com os check-ins de hoje](/images/projects/yardpilot/screens/app-check-in-home.webp)
![Escanear VIN: código de barras detectado](/images/projects/yardpilot/screens/app-scan-vin.webp)
![Confirmar o veículo decodificado](/images/projects/yardpilot/screens/app-confirm-vehicle.webp)
![Fotos de condição e avarias](/images/projects/yardpilot/screens/app-damage-photos.webp)
![Levar o carro à área de triagem](/images/projects/yardpilot/screens/app-take-to-triage.webp)
![Check-in concluído, salvo no celular com o app offline](/images/projects/yardpilot/screens/app-check-in-saved-offline.webp)

O check-in **não** termina com o manobrista escolhendo uma vaga. A ADR-0015 (o check-in termina na área de triagem) substituiu o antigo passo "assign spot", porque todo carro que chega é inspecionado antes de ser estacionado. As antigas telas "choose spot" e "drive to spot" continuam no arquivo de design sob o título "Superseded". A sugestão de vaga sobrevive no fluxo de Move, abaixo, onde o seletor de vagas abre em uma vaga sugerida. O contrato também tem uma operação `suggestSpot`, que o app não usa.

A leitura do VIN também tem limites que convém admitir. O design diz "decoded on device", e o app decodifica por meio de um mock indexado pelo VIN, então só os poucos VINs dos mocks embutidos são decodificados; qualquer outro VIN é aceito, mas aparece sem marca e modelo. O objeto de valor `Vin` aceita exatamente 17 caracteres de `[A-HJ-NPR-Z0-9]` e implementa o dígito verificador norte-americano, mas de propósito não o usa para rejeitar um VIN, porque os VINs de exemplo do design e dos mocks não passam nele.

#### Tarefas e o fluxo de Move

O escritório envia tarefas ao manobrista. Nesta versão toda tarefa é um **Move**: levar o veículo V do lugar A ao lugar B, por um motivo de uma lista fixa. Um lugar é uma vaga (`C · R4 · S17`) ou uma área (Triage, Workshop, uma área de saída). A aba Tasks ordena por horário, destaca as atrasadas e filtra por "To do", "Moves", "To exit area" e "Done".

![Minhas tarefas ordenadas por horário](/images/projects/yardpilot/screens/app-my-tasks.webp)
![Detalhe da tarefa com a rota](/images/projects/yardpilot/screens/app-task-detail.webp)
![Move: caminhar até o carro, vaga de retirada e destino](/images/projects/yardpilot/screens/app-move-go-to-vehicle.webp)
![Move: dirigir pelas ruas até a vaga de destino](/images/projects/yardpilot/screens/app-move-drive.webp)

Tocar em Start abre uma cadeia de telas pequenas, cada uma com seu próprio Bloc:

```mermaid
flowchart TD
  D["Detalhe da tarefa"] -->|Start| Q{"A tarefa indica uma vaga?"}
  Q -->|não| N["Nova vaga: escolher na planta"]
  Q -->|sim| G["Ir até o veículo"]
  N --> G
  G -->|"Can't find it"| NF["Reportar não encontrado"]
  G -->|"Scan nearby: VIN confere"| G2["Achado, talvez em outra vaga"]
  G -->|"I have the car"| Dr["Dirigir até a vaga"]
  G2 --> Dr
  Dr -->|"Spot taken"| Dr
  Dr -->|"I parked here"| Done["Concluído"]
```

Cada passo registra a sua própria alteração no outbox, de modo que o escritório saiba o que aconteceu mesmo com o manobrista offline:

| Passo | Usecase | Alteração guardada (`type`) |
| --- | --- | --- |
| "I have the car" | `ConfirmPickUp` | `task_progress` |
| Scan nearby acha o carro em outro lugar | `CorrectCarSpot` | `vehicle_found_elsewhere` |
| "Can't find it", confirmado em um diálogo | `ReportNotFound` | `vehicle_reported_missing` |
| "Spot taken", ir para a próxima vaga livre | `ChangeMoveSpot` | `spot_taken` |
| "I parked here" | `ConfirmParked` | `vehicle_parked` |

O "Scan nearby" reutiliza a tela de escaneamento de VIN em um modo que devolve o VIN, para o manobrista confirmar que está com o carro certo (ADR-0010). O app encontra a vaga com um teste de ponto em polígono na planta (`plan.spotAt(here)`), recorrendo à vaga mais próxima em até 8 metros. Ao dirigir, a rota segue as ruas do pátio e respeita as ruas de mão única (`StreetRoute`); a pé, não há linha, só distância e direção (ADR-0021).

#### Veículos

A aba Vehicles lista os veículos do pátio com filtros (all, in yard, in exit area, ready) e abre um detalhe com zona, fileira e vaga, as chaves (caixa e gancho, ou com o veículo), o histórico de movimentação, "Update status" e "Find on map". `VehicleStatus` tem 13 valores (o contrato tem 14; o app não tem `removed`), de `expected` e `parked` até `inTriage`, `inWorkshop`, `atAuction` e `sold`; os que vão de `inTriage` em diante só o servidor define, ao fim da triagem, de um reparo ou de um leilão (ADR-0016).

![A lista de veículos](/images/projects/yardpilot/screens/app-vehicles-list.webp)
![Detalhe do veículo com chaves e histórico](/images/projects/yardpilot/screens/app-vehicle-detail.webp)

#### Sync, perfil e ajuda

A aba Sync é onde o desenho offline-first fica visível: um card de status (tudo sincronizado, alterações esperando, falhas, ou um mapa novo baixando), a versão do mapa do pátio guardada no celular e a lista do que espera ou foi enviado hoje. O perfil tem os dados do manobrista, a troca de pátio e o sair (com um aviso quando ainda há alterações pendentes). As configurações cobrem notificações, idioma, unidades de distância e a visão padrão do mapa. A área de ajuda tem uma central de ajuda com artigos avaliáveis, contato com o suporte, feedback, reportar um problema, sobre e os documentos legais; as páginas de ajuda e as legais abrem mesmo sem sessão.

![Aba Sync offline, com quatro alterações na fila](/images/projects/yardpilot/screens/app-sync-offline.webp)
![Aba Sync com tudo enviado](/images/projects/yardpilot/screens/app-sync.webp)
![Perfil e conta](/images/projects/yardpilot/screens/app-profile.webp)
![Configurações](/images/projects/yardpilot/screens/app-settings.webp)
![Central de ajuda](/images/projects/yardpilot/screens/app-help-center.webp)

### Arquitetura

O app segue **Clean Architecture por feature com Bloc**. Cada feature tem as mesmas quatro camadas e é conectada por uma função de registro. Os números: 464 arquivos Dart em `lib/` (cerca de 51.000 linhas, das quais 1.259 são o arquivo gerado do Drift) e 249 arquivos de teste que os espelham.

| Pasta | O que guarda |
|---|---|
| `main.dart` | bootstrap: config, DI, scheduler do outbox, startup, router, Sentry opcional |
| `app/` | o App (temas, blocs globais) e a navegação (rotas, redirect) |
| `core/` | serviços compartilhados: bloc, clock, config, connectivity, device, di, error, location, logging, map, media, mock, monitoring, network, notifications, permissions, preferences, session, startup, storage (outbox, prefs, secure), sync, theme, usecase, utils e widgets (o design system) |
| `features/<feature>/domain/` | entidades, interfaces de repositório e usecases (Dart puro) |
| `features/<feature>/data/` | implementações de repositório e models com conversão JSON escrita à mão |
| `features/<feature>/application/` | Blocs que chamam usecases |
| `features/<feature>/presentation/` | páginas, widgets e os textos da feature |
| `features/<feature>/<feature>_feature.dart` | uma função que registra a feature no container de DI |

As quatorze pastas de feature são `auth`, `check_in`, `home`, `legal`, `move`, `profile`, `settings`, `spot_picker`, `startup`, `support`, `sync`, `tasks`, `vehicles` e `yard_map`. Duas têm menos camadas por desenho: `home` é só presentation, e `spot_picker` é só application e presentation.

```mermaid
flowchart LR
  P["presentation"] --> A["application (Blocs)"]
  P --> D["domain"]
  A --> D
  DA["data"] --> D
  D --> C["core puro: error, usecase, utils, logger, session port"]
  DI["core/di (composition root)"] -.registra.-> DA
  DI -.registra.-> A
```

A regra de dependência é a mais importante, e ela é **verificada por um script**, não só escrita:

| Regra | Por quê |
| --- | --- |
| `domain` importa apenas o SDK do Dart, `equatable` e arquivos de `core/` em Dart puro | Regras de negócio testáveis sem Flutter nem plugins |
| `data` implementa as interfaces de `domain` | Um repositório fake vira um real só trocando o DI |
| `presentation` nunca importa `data` | As telas não sabem de onde vêm os dados |
| Uma feature nunca importa outra feature nem `lib/app` | Features se movem ou somem sem quebrar as outras |
| `core/` nunca importa uma feature, exceto `core/di` | `core/di` é a composition root |

Quando o `core` precisa de algo de uma feature, ele declara uma **port**. Por exemplo, o `SessionBloc` (em `core/session`) depende de um `SessionPort`; a feature `auth` o implementa em `AuthSessionAdapter` e o `core/di` liga as duas pontas. A mesma ideia mantém os plugins na borda: `google_maps_flutter` só é importado em `app_yard_map.dart`, `mobile_scanner` só em `app_camera_view.dart`, o Drift só nos arquivos do outbox, e o script de auditoria faz cumprir.

**Injeção de dependências.** [GetIt](https://pub.dev/packages/get_it), exposto como `sl`. O `setupDependencies` registra os serviços do core (config, logger, relógio, storage, `http.Client`, `ApiClient`, os dados de mock, conectividade, permissões, localização, o outbox Drift, os Blocs de tema e de preferências), depois um `register<Feature>Feature` por feature, depois o `SessionBloc` (ele precisa da port que a feature auth fornece) e por último a feature startup. Repositórios e usecases são lazy singletons; os Blocs de página são factories, um novo por tela. Só a composition root lê `sl`; os widgets recebem o Bloc por `BlocProvider`.

**Inicialização.** A splash não é enfeite. O `StartupBloc` executa em ordem os `StartupStep` registrados (modo de tema salvo, preferências do app, sessão guardada e o que cada feature acrescentou) e mostra o progresso (ADR-0002). Um passo devolve um `Result` e resolve sozinho o que não deve travar uma inicialização offline.

**Roteamento.** [go_router](https://pub.dev/packages/go_router) com cada caminho como constante em `app_routes.dart`. A área logada é um `StatefulShellRoute.indexedStack` com as cinco abas, então cada aba mantém sua própria pilha. O router escuta o `SessionBloc` e o startup e refaz o redirect a cada mudança. As páginas nunca importam o router: o Bloc da página é criado na rota com `BlocProvider` e a navegação entra como callbacks.

**Bloc é o único gerenciador de estado.** Sem Cubit, sem `provider`, sem `ChangeNotifier`. Um Bloc de feature chama usecases; um Bloc local da tela (a folha do mapa, a camada do mapa, o foco do mapa) guarda só estado transitório de UI. Eventos que podem se sobrepor usam transformers: `droppable()` para o fluxo de códigos de barras, que repete o mesmo código várias vezes por segundo, e para o botão "I have the car", que não pode ser enviado em duplicidade.

**Erros são valores.** A infraestrutura lança `AppException`s tipadas. Um usecase chama o repositório dentro de `try/catch` e devolve um `Result<T>` selado (`Success` ou `ResultFailure`), sem nunca lançar. O `mapExceptionToFailure` converte a exceção em uma `Failure` que carrega uma mensagem para o usuário, e como `Result` e `Failure` são seladas, um `switch` que esquece um caso não compila.

```mermaid
flowchart LR
  R["ApiClient / storage"] -- "lança AppException" --> Repo["Repositório"]
  Repo -- lança --> U["Usecase"]
  U -- "mapExceptionToFailure" --> RES["Result de T"]
  RES --> B["Bloc: switch no Result, emite estado"]
```

| Exceção | Failure | Mensagem padrão |
| --- | --- | --- |
| `NetworkException` | `NetworkFailure` | No connection. Try again in a moment. |
| `UnauthorizedException` | `UnauthorizedFailure` | Your session expired. Sign in again. |
| `InvalidCredentialsException` | `InvalidCredentialsFailure` | Employee ID or password is incorrect. |
| `AccountLockedException` | `AccountLockedFailure` | Too many tries. The account is locked. |
| `ServerException` | `ServerFailure(statusCode)` | Couldn't finish. Try again. |
| `StorageException` | `StorageFailure` | Couldn't read this phone's data. |
| qualquer outra | `UnexpectedFailure` | Something went wrong. Try again. |

Os models de JSON são escritos à mão (`fromJson` / `toJson`), sem geração de código para JSON. O arquivo gerado do Drift é a única exceção permitida, registrada na configuração da auditoria.

**Design tokens e tema.** As cores ficam em `AppColors.light` e `AppColors.dark`, com os mesmos nomes de papel nos dois, lidas como `context.colors`. Espaçamento, raio, tamanhos e durações são tokens (`AppSpacing`, `AppRadius`, `AppSizes`, `AppDurations`), os estilos de texto estão em `AppTypography` (Inter 400, 500, 600 e 700), e os tamanhos escalam com a tela por meio do `flutter_screenutil_plus` sobre o frame de 390 x 844 do design, mas só dentro dos tokens: um widget escreve `AppSpacing.lg`, nunca `16.w`. O modo escuro difere só nas cores; nenhum widget projeta sombra, a profundidade é uma borda de 1 px. O tema segue o sistema e pode ser forçado nas Settings, e fica salvo em `shared_preferences`. `lib/core/widgets` reúne mais de 60 arquivos de widgets base (botões, cards, folhas, pills de status, a visão da câmera, o mapa do pátio, a visão de direção) com os quais toda tela é montada, e os textos para o usuário ficam em arquivos `*_strings.dart` por feature, nunca dentro de um widget.

### Offline-first em profundidade

Um pátio é um campo de metal e concreto, muitas vezes com sinal fraco. Um manobrista que estaciona um carro precisa conseguir tocar em "I parked here" e seguir em frente. Por isso o celular, e não o servidor, é o primeiro lugar onde uma alteração é escrita.

#### O banco local

O banco do próprio celular é um banco Drift (SQLite), o `OutboxDatabase`, schema versão 2, aberto no DI (os testes passam um em memória). Ele tem duas tabelas:

| Tabela | Colunas | Significado |
|---|---|---|
| `OutboxEntries` | `id` (texto, criado no celular), `type` (texto, como `check_in`), `payload` (texto, a alteração em JSON), `createdAt` (inteiro, milissegundos desde a época, UTC), `attempts` (inteiro, 0 por padrão), `nextAttemptAt` (inteiro, opcional), `lastError` (texto, opcional) | as alterações que esperam para ser enviadas, com chave primária `id` |
| `LocalRecords` | `id` (texto), `kind` (texto, como `check_in` ou `vehicle_status`), `payload` (texto), `at` (inteiro) | um registro local de cada alteração, por tipo |

```mermaid
erDiagram
  OUTBOX_ENTRIES {
    text id PK "microssegundos-aleatorio, criado no celular"
    text type "check_in, photos, vehicle_parked ..."
    text payload "JSON da alteracao, com o proprio horario at"
    int createdAt "ms, UTC"
    int attempts "envios que falharam ate agora"
    int nextAttemptAt "nulo significa que pode ir agora"
    text lastError "por que o ultimo envio falhou"
  }
  LOCAL_RECORDS {
    text id PK
    text kind "check_in, task_status, vehicle_place ..."
    text payload "JSON"
    int at "ms, UTC"
  }
  OUTBOX_ENTRIES ||..o| LOCAL_RECORDS : "check_in divide o id"
```

As duas tabelas têm funções diferentes. O **outbox** é a fila de alterações ainda por enviar, esvaziada conforme o servidor confirma. Os **local records** são o que o celular fez e guarda para mostrar de novo, enviado ou não, para que uma lista exiba uma alteração antes de o servidor saber dela. Os tipos são `check_in`, `vehicle_status`, `vehicle_place`, `vehicle_history`, `vehicle_keys` e `task_status`. Um repositório que lê dados sobrepõe esses registros à resposta do mock, e é por isso que uma tarefa recém-estacionada aparece como "Done" na hora. A migração da v1 para a v2 só cria `local_records` e deixa o outbox intacto.

#### Uma escrita é salva primeiro no celular, com a hora em que aconteceu

Um repositório chama `Outbox.enqueue(type, payload)`, que monta um id a partir do relógio e de um número aleatório, codifica o payload em JSON e insere a linha. Ele só resolve quando a linha está no disco, e só então a tela diz "Saved on this phone". O payload carrega tudo sobre a alteração no momento em que foi feita, inclusive `at`, a hora em que aconteceu, de modo que enviá-la horas depois nunca depende do que o app sabe naquele momento. O repositório de check-in faz exatamente isso: pega a hora `at` (a hora do check-in, ou agora, em UTC), enfileira uma alteração `check_in` com o VIN, o veículo, a área de triagem, o lugar e `at`, grava um registro local e, quando há fotos, enfileira uma alteração `photos` com o VIN, a quantidade de fotos e `at`.

Os tipos de alteração que o app escreve hoje são `check_in`, `photos`, `vehicle_parked`, `vehicle_status_changed`, `task_progress`, `vehicle_seen`, `vehicle_rechecked_in`, `spot_taken`, `vehicle_found_elsewhere` e `vehicle_reported_missing`. Duas diferenças do contrato: o app grava `photos` onde o contrato tem `photos_added`, e nunca grava `task_started` nem `task_late_reason`.

#### O motor de sincronização

Duas classes pequenas fazem o envio, ambas em `core/storage/outbox/`:

- **`OutboxScheduler`** dispara a cada 10 segundos e também sempre que a conexão volta, e apenas chama o syncer. Ele só funciona em primeiro plano: um app fechado envia quando abre. Não há WorkManager nem isolate em segundo plano.
- **`OutboxSyncer.drainOnce()`** faz uma passada. Ele retorna na hora se já há uma passada em andamento (a flag é ligada antes do primeiro `await`, então dois chamadores não conseguem começar juntos) ou se o celular está offline. Caso contrário, para cada `OutboxHandler` registrado (um por tipo de alteração) ele lê `due(type, limit: 100)`, da mais antiga para a mais nova, e entrega o lote ao handler.

O handler responde com um `OutboxOutcome` selado, e o syncer tira do outbox **somente o que o servidor confirmou**:

| Resultado | O que o syncer faz |
| --- | --- |
| `AcceptedAll` | Remove todas as entradas do lote |
| `AcceptedPartial(ids, reason)` | Remove as aceitas; as outras esperam uma nova tentativa |
| `RejectedRetryable(reason)` (sem rede, um 5xx ou uma exceção lançada) | Mantém o lote e agenda nova tentativa |
| `RejectedPermanent(reason)` (um 4xx que não é sobre a sessão) | Remove o lote e registra o motivo no log |

As novas tentativas usam backoff exponencial com jitter, guardado por entrada em `nextAttemptAt`, então `due()` devolve só as linhas cuja hora chegou. A espera começa em 5 segundos e dobra a cada tentativa. Ou seja, 5 s, 10 s, 20 s, até 5 minutos, mais até um segundo de jitter para que muitos celulares não batam juntos. Como o id da linha nasce no celular, ele pode servir também de chave do servidor contra duplicidade: enviar uma alteração duas vezes depois de uma resposta perdida não deve causar dano.

Duas coisas neste desenho não são o que o contrato descreve, e vale dizê-las com clareza. Primeiro, o syncer escoa **um tipo por vez** (um laço sobre os handlers), enquanto o contrato diz que as alterações vão "na ordem em que aconteceram". Com um servidor real, um `vehicle_parked` poderia ser enviado antes do `check_in` de que depende, porque estão em lotes diferentes; o sender real precisa enviar tipos misturados na ordem de criação. O substituto esconde isso porque aceita tudo. Segundo, os payloads são mapas planos próprios do celular (`{vin, vehicle, areaId, place, at}`), não o `Change` do contrato (`clientChangeId`, `type`, `occurredAt`, um `payload` tipado), e os bytes das fotos ficam em memória no Bloc e nunca são gravados no outbox, só a contagem. Um handler real precisa de uma camada de mapeamento por tipo.

Sobre conflitos, a regra está decidida na ADR-0078: o manobrista nunca vê um conflito, a alteração do celular vence quando o manobrista já mexeu no registro, e uma alteração tardia nunca é descartada. A metade do servidor dessa regra é trabalho do backend; do lado do celular, só se garante que uma alteração é mantida até ser confirmada e carrega o horário original.

#### O que a UI mostra

Os mesmos fatos chegam ao manobrista em quatro lugares: o **indicador de sync** ao lado do avatar em toda aba (verde "Synced", amarela "N pending" ou offline, vermelha quando uma alteração foi recusada, violeta enquanto algo está chegando ou saindo), o selo vermelho com a contagem no ícone da aba Sync, a **aba Sync** (card de status, a versão do mapa, a lista do que espera e do que foi enviado) e a linha "Saved on this phone, it syncs when signal returns" nas telas de conclusão. A contagem vem de `Outbox.watchCount()`, um stream do Drift, por meio do `PendingChangesBloc`, e por isso atualiza no instante em que uma linha é escrita ou removida.

```mermaid
stateDiagram-v2
  [*] --> Synced
  Synced --> Pending: alteração gravada no outbox
  Pending --> Pending: offline, o scheduler não tem o que enviar
  Pending --> Synced: o servidor aceita o lote
  Pending --> Retrying: o envio falha (5xx, timeout)
  Retrying --> Pending: o tempo de backoff passa
  Retrying --> Failed: o servidor recusa com um motivo
  Failed --> Synced: o manobrista toca em Try again e passa
```

A aba Sync mostra `Failed` quando uma linha tem `lastError`, e "Try again" chama o mesmo `drainOnce`. Eis um check-in feito sem sinal e enviado depois:

```mermaid
sequenceDiagram
  participant P as Manobrista
  participant R as FakeCheckInRepository
  participant O as Outbox (Drift)
  participant Sc as OutboxScheduler
  participant Sy as OutboxSyncer
  participant H as OutboxHandler
  P->>R: Concluir check-in (sem sinal)
  R->>O: enqueue check_in com at
  R->>O: put local record, enqueue photos
  O-->>R: linhas no disco
  R-->>P: Pronto, "Saved on this phone"
  Note over P: A aba Sync mostra 2 alterações esperando
  Sc->>Sy: tick a cada 10 s
  Sy-->>Sc: offline, nada enviado
  Note over Sc: o sinal volta
  Sc->>Sy: evento de conexão
  Sy->>O: due(check_in), mais antigas primeiro
  Sy->>H: send(lote)
  H-->>Sy: AcceptedAll
  Sy->>O: remove(ids)
  Note over P: A aba Sync passa para "synced today"
```

### Repositórios fake e o caminho até o backend real

A pasta `data/` de cada feature tem um `Fake...Repository` que implementa a interface do domínio. São 13 arquivos `fake_*.dart`, em `auth`, `tasks` (dois), `yard_map` (dois), `check_in`, `vehicles`, `move`, `profile`, `settings`, `sync`, `support` e `legal`. O padrão é sempre o mesmo: ler um mock com `MockData.read(operationId)`, transformá-lo em entidade por meio de um model escrito à mão, sobrepor o que o celular fez (local records) e enfileirar alterações no outbox.

Os dados de mock ficam em `assets/mocks/responses/`, 24 arquivos JSON nomeados pelo operation id do contrato (`listMyTasks`, `getOccupancy`, `getVehicle`, `porterSignIn` e assim por diante). Eles são copiados de `backend/api/mocks` pelo `scripts/sync_mocks.sh`, e um teste (`mocks_in_sync_test.dart`) falha se uma cópia se afastar da origem. O relógio é um `MockClock` fixado no instante do mock, 10 de dezembro de 2026, 10:52 no pátio, e depois correndo, para que "overdue" e "due 10:40" façam sentido. Alguns comportamentos são fakes de propósito: o `FakeAuthRepository` espera 600 ms, aceita **qualquer** Employee ID, trata uma senha com menos de 8 caracteres como errada e bloqueia a conta por 15 minutos após 5 erros, para que os estados de erro possam ser experimentados.

O que o app tem para a rede é real, mas não é usado: o `ApiClient` (`core/network`) é um cliente JSON fino sobre `package:http`, com o token bearer, timeout de 30 segundos e erros tipados (401 vira `UnauthorizedException`, outro não-2xx vira `ServerException`, socket e timeout viram `NetworkException`). Ele está registrado no DI e **nenhum repositório o usa**; tem só `get` e `post`, sem `PUT`, sem refresh de token, sem leitura de `problem+json`, e sua URL base padrão é um placeholder.

Também faltam, e o README diz que faltam: push (a notificação de nova tarefa é uma notificação local, só Android, disparada por uma chegada falsa só de debug iniciada com `--dart-define=FAKE_TASK_ARRIVAL_SECONDS`), lotes de posição GPS, upload de fotos, pull de alterações do servidor e cache de dados do servidor (o "map saved 3 hours ago" da aba Sync é calculado a partir de "agora"). O offline-first está provado para **escritas**; para leituras, "os mocks estão sempre disponíveis" não é a mesma coisa que um cache. A matriz de status está na seção [Como é construído e verificado](#como-é-construído-e-verificado).

Como a arquitetura isola isso, a troca é mecânica em alguns passos e trabalho real de desenho em outros:

```mermaid
flowchart LR
  A["Implementar cada repositório com o ApiClient"] --> B["Registrá-lo no lugar do Fake em register Feature"]
  B --> C["Trocar MockClock por SystemClock no DI"]
  C --> D["Trocar os handlers de mentira por um sender para POST /v1/sync/changes"]
  D --> E["Ler problem+json, adicionar PUT e refresh de token"]
  E --> F["Ligar AppRoutes.signInRequired"]
```

Os passos A a C trocam uma classe registrada sob uma interface, sem mexer em tela, Bloc ou usecase. Os passos D e E são onde está o trabalho: mapear os payloads do outbox para o contrato, ordenar entre tipos, códigos de erro e refresh. É também por isso que os mocks foram úteis e limitados ao mesmo tempo: permitiram construir as telas cedo contra o contrato, e são um único dia de caminho feliz, então nada dizem sobre como o celular se comporta diante de um servidor real.

### Mapas, escaneamento, câmera e permissões

**O pátio é dado, não um recurso do Google.** O escritório desenha uma **planta do pátio** no painel web (zonas, fileiras, vagas, ruas, obstáculos, áreas tipadas como triagem, oficina e leilão) e o app a desenha sobre as imagens de satélite do Google com o `google_maps_flutter`, por trás do `AppYardMap`, o único arquivo que importa o plugin. O `core/map/` guarda a lógica (cerca de 3.400 linhas): `YardPlan`, `PlanGeometry`, `PlanScene`, `StreetRoute`, os níveis de zoom e o Bloc de posição. Uma zona é colorida por uma faixa de ocupação (abaixo de 60%, de 60 a 89%, 90% ou mais).

O zoom decide o que é desenhado (ADR-0020), com os mesmos degraus no celular e na web:

| Zoom | `MapDetail` | O que é desenhado |
| --- | --- | --- |
| abaixo de 17 | `outline` | O contorno do pátio e um rótulo |
| 17 | `zones` | Zonas e áreas em cor |
| 17,5 | `streets` | Ruas e o contorno de cada vaga |
| 19 | `spots` | O estado de cada vaga, números de fileira, obstáculos |
| 20 | `cars` | Os carros, e um número a cada cinco vagas |
| 21 | `numbers` | Todos os números de vaga; um dedo pode escolher uma vaga |

Conforme a ADR-0024, a planta é desenhada com os próprios polígonos, polilinhas e marcadores do mapa, e não com um painter sobre o mapa: vagas vizinhas parecidas são fundidas em um só polígono, os rótulos são marcadores, os carros são pequenas imagens renderizadas uma vez em PNG. A cena só é refeita quando o nível de detalhe ou suas entradas mudam, não a cada quadro da câmera. Uma vaga é "taken", "free", "blocked" ou "reserved", e `PlanSpot.contains(point)` é o teste de ponto em polígono usado tanto para um toque quanto para a posição do GPS. A aba do mapa é uma única `YardMapPage` cuja folha inferior segue um `MapFocusBloc` local da tela (navegar, buscar, zona ou veículo), então o `GoogleMap` nunca é reconstruído quando o foco muda (ADR-0005). As chaves do mapa ficam em um `.env` fora do git, não no repositório, e um clone sem as chaves compila, mas mostra um mapa cinza.

**Localização.** `geolocator` por trás do `LocationPort`, com uma posição a cada 2 metros, a última posição conhecida primeiro e só a permissão "enquanto em uso", nunca "Sempre". No Android o stream pode rodar como serviço em primeiro plano. A regra de turno do design (amostrar a cada segundo e enviar em lotes) não está construída, e nada envia a posição para lugar nenhum.

**Escaneamento e câmera.** O `mobile_scanner` por trás do `AppCameraView` lê Code 39, Code 128, PDF417, Data Matrix e QR, e para a câmera quando o app vai para segundo plano. O `ScanVinBloc` é uma pequena máquina de estados (`checking`, `rationale`, `cameraOff`, `scanning`, `detected`, `cantRead`, `confirmed`) que pede a permissão de câmera por uma port, mostra uma explicação antes do diálogo do sistema e uma dica de "can't read" depois de um tempo ("glare, a bad angle"). As fotos de condição usam a câmera do sistema por meio do `image_picker` atrás de uma port; uma foto são bytes mantidos em memória.

**Permissões.** Câmera, localização e notificações têm cada uma uma port e um adapter sobre o `permission_handler`, e um Bloc que decide entre pedir, explicar antes ou mandar o manobrista para os ajustes quando está bloqueada. O design tem uma tela para cada estado (primeira abertura, negada, câmera desligada). O manifest declara câmera, localização fina e aproximada, serviço em primeiro plano de localização, wake lock e post notifications.

### Qualidade

O projeto não consegue iniciar um emulador nem um aparelho a partir do seu ferramental, então quase tudo é provado por testes automatizados e por scripts que verificam o que um compilador não verifica.

- **Testes.** 249 arquivos de teste, cerca de 38.000 linhas e cerca de 1.600 declarações de teste pela contagem (732 `test`, 667 `testWidgets` e 232 `blocTest`; contei declarações e não rodei a suíte). O `test/` espelha o `lib/`: entidades e objetos de valor, usecases contra repositórios falsos, models alimentados com JSON, os repositórios fake sobre os mocks embutidos, Blocs com `bloc_test` e `mocktail`, widgets nos dois temas, adapters de plugin com a plataforma simulada, o outbox em um Drift real em memória e um teste de fluxo do app com DI e router reais. O tempo é injetado em todo lugar (`now:`), então os testes o fixam; o scheduler é testado com `fake_async`, e os testes do syncer verificam o backoff e que duas passadas simultâneas rodam uma só. Um mapa e uma câmera não renderizam em um teste de widget, então os dois wrappers expõem um gancho `debugBuilder` e o teste inspeciona o objeto `GoogleMap` ou `MobileScanner` configurado. A ADR-0001 fixa a regra: escrever o teste primeiro e nunca enfraquecer um teste para fazer algo passar.
- **Análise estática.** `flutter analyze` com `strict-casts`, `strict-inference`, `strict-raw-types` e lints extras; o `scripts/analyze.sh` também falha em arquivos sem formatação. O `scripts/test.sh` imprime um resumo por feature e mantém o exit code real da suíte.
- **As golden rules e o verificador de camadas.** Dois scripts Python (só biblioteca padrão) rodam antes de um commit e no CI. O `check_layers.py` verifica a pureza do domain (inclusive por imports do `core`), presentation sem importar data, nenhuma importação entre features e `core` sem importar features, com `core/di` como a única exceção registrada. O `audit_rules.py` verifica o que o analyzer não pega: nada de Cubit, `provider` ou `ChangeNotifier`, nada de geração de código para JSON (Drift excetuado), plugins importados só no seu adapter, nenhum literal de texto de usuário em widgets, nenhum literal de cor, espaçamento ou raio e nenhum `double` para campos decimais. "Golden rules" aqui são regras de arquitetura, não testes de golden image: não há teste por diferença de pixels, e a fidelidade visual ao design é conferida por testes de widget e a olho.
- **CI e commits.** Um workflow de pull request roda format, analyze, testes com cobertura, a checagem de camadas e a auditoria de regras, cada um até o fim para que um único comentário relate todos os portões; um hook `commit-msg` faz cumprir o formato do commit.

### Decisões-chave e trade-offs

| Decisão | Por quê | Custo |
| --- | --- | --- |
| Clean Architecture por feature, verificada por scripts (ADR-0070) | Um fake vira um repositório real mudando um registro; as regras não se corroem | Mais arquivos e cerimônia por feature do que um app simples precisa |
| Bloc como único gerenciador de estado (ADR-0071) | Uma só forma de guardar estado, testável como eventos que entram e estados que saem | Boilerplate para estados locais pequenos |
| `Result` selado, usecases nunca lançam (ADR-0074) | O compilador obriga a tratar cada falha | Todo usecase envolve um `try/catch` |
| JSON escrito à mão, sem geração (ADR-0072) | Legível, sem etapa de build | Os models podem se afastar do contrato; só o teste de sincronia dos mocks protege |
| Outbox em Drift (ADR-0027) | Tabelas tipadas, transações e streams `watch()` que alimentam o selo | Geração de código, quatro pacotes, um schema a migrar; escolha sem motivo técnico registrado |
| Contrato primeiro com mocks embutidos (ADR-0084) | Telas construídas antes de o servidor existir, formatos já batendo | A integração fica para depois; os mocks são um dia de caminho feliz e vão no build |
| O check-in termina na triagem (ADR-0015) | Combina com a ordem real: chegar, inspecionar, estacionar | Duas viagens e duas tarefas por carro que chega; redesenho do fim do check-in |
| Planta desenhada com as formas do próprio mapa (ADR-0024) | Gestos e imagens de graça, cena refeita só na troca de nível | Um arquivo de cena muito grande; offline pode não haver tiles de base, o que a ADR-0004 sinaliza frente aos termos do Google |
| Sync só em primeiro plano | Simples e testável | Um app fechado não envia nada até abrir |

O que o código mostra que deve ser corrigido primeiro: enviar o outbox na ordem de criação entre tipos com um único handler, gravar as fotos em disco (não só a contagem) e escrever uma alteração e seu local record em uma só transação. Hoje uma queda entre as duas escritas pode deixar uma alteração sem seu registro ou o contrário, e as linhas do outbox não têm dono, então um celular compartilhado não é tratado.

## O painel do escritório (Angular)

O painel do escritório é o lado desktop do YardPilot: a tela onde despachantes, gerentes de pátio, visualizadores e um admin acompanham o pátio, enviam tarefas para os celulares dos manobristas, gerenciam o inventário de veículos e editam o mapa do pátio. Ele vive em `web/` como uma aplicação **Angular** (`yardpilot-office`) escrita com componentes standalone e signals.

O status vem primeiro. O painel está **construído**: cada área do design (W00 a W12) tem uma página, com layouts desktop, tablet e mobile web e um tema claro e um escuro. Por padrão ele roda com **dados mockados** (`npm start`). Também dá para apontá-lo para o backend real (`npm run start:backend`), mas ele **ainda não foi executado contra esse backend como um todo**. As seções abaixo dizem o que é real e o que é mockado.

### O que o painel faz, área por área

A barra lateral tem sete áreas mais Settings. Cada área é um trabalho: a visão geral só mostra o mapa ao vivo, os números ficam em Insights, as decisões ficam em Alerts. Toda área é uma rota lazy em `src/app/features/`.

| Rota | Área | O que faz |
|---|---|---|
| `/overview` | **Operations overview** (W01) | Um mapa ao vivo do pátio: imagem de satélite do Google sob a planta do pátio desenhada em SVG, zonas coloridas por ocupação, manobristas como marcadores em movimento, destinos de tarefa e áreas de saída. Menu de camadas, visões do mapa (satélite + planta, satélite, planta), painel da zona (fileiras, veículos, tarefas) e painel da vaga a partir do zoom 20. |
| `/dispatch` | **Dispatch board** (W02) | Tarefas de movimentação em três visões: **Board** (Pending, Assigned, In progress, Done, mais uma coluna "Porters on shift" para soltar a tarefa), **Table** (AG Grid) e **Vehicles** por etapa. Criar tarefas para uma vaga, uma área de saída, a oficina ou o leilão (diálogo New task com a planta das vagas), atribuir por arrastar e soltar, atribuir em lote, reatribuir, cancelar, gaveta de detalhe da tarefa. A atribuição "mais próximo" é, no backend real, o manobrista online com menos tarefas. |
| `/inventory` | **Vehicle inventory** (W03) | Um AG Grid com todos os veículos, chips de status, filtros, seletor de colunas, exportação CSV e troca de status em lote. Adicionar, editar e remover veículo, decodificação do VIN, um painel do veículo com Overview, Photos, History e Tasks, um visualizador de fotos e uma **etiqueta de VIN** imprimível (com QR code e código de barras no design; o backend real devolve só texto). |
| `/alerts` | **Alerts** (W04) | Decisões que o escritório precisa tomar: carro não encontrado, VIN já no pátio, tarefa atrasada, celular offline com mudanças pendentes, zona quase cheia. O backend só gera os alertas de relatos de campo; os de atraso, celular offline e zona cheia existem só como linhas de exemplo. Detalhe com um mapa pequeno e uma linha do tempo, "Ask porter to check", marcar como encontrado, resolver. |
| `/insights` | **Insights** (W06) | Abas Yard, Tasks e Porters, períodos Today, 7 days e 30 days, filtro de zona, cartões de KPI e gráficos ECharts (check-ins por hora, tarefas concluídas por hora no prazo versus atrasadas, dias no pátio). |
| `/map-editor` | **Yard map editor** (W07) | Desenha o pátio em versões: zonas, fileiras, vagas, ruas, portões, obstáculos, proibido estacionar, áreas de serviço e áreas de saída, com snap, preenchimento em bloco, desfazer e refazer, autosave do rascunho, diff contra a versão publicada e **Publish**. Só em desktop e tablet na horizontal. |
| `/operators` | **Porters** (W08) | A lista com status, tarefa atual, última sincronização e mudanças não sincronizadas, filtros, uma gaveta do manobrista e os fluxos de adicionar, editar, remover e redefinir senha. |
| `/settings/*` | **Settings** (W09) | Subpáginas `yard`, `tasks-alerts`, `notifications`, `team` e `security`, com uma barra de rascunho (salvar ou descartar). As páginas de equipe e segurança são limitadas ao gerente do pátio e ao admin. |
| `/account/*` | **Account** (W12) | Meu perfil (com a escolha de tema), Help & support, atalhos de teclado. A busca global, o painel de notificações, o menu do perfil e o seletor de pátio do admin (W10) são overlays abertos a partir do shell. |
| `/sign-in` | **Sign in** (W00) | E-mail e senha, SSO da empresa, esqueci a senha, falar com o suporte, documentos legais, e os estados "locked", "offline" e "session expired". |
| `/forbidden`, `/server-error`, `/maintenance`, `/offline`, `**` | **Páginas de sistema** (W11) | 403, 500, manutenção, offline e um 404 que mantém a navegação quando o usuário está logado. |

![Sign in (W00): e-mail e senha ou SSO da empresa, para gerentes de pátio e despachantes. Manobristas usam o app do celular.](/images/projects/yardpilot/web/sign-in.webp)
![Operations overview (W01): o mapa ao vivo com ocupação das zonas, marcadores de manobristas, o menu de camadas e o chip "Live" na barra superior.](/images/projects/yardpilot/web/overview.webp)
![Tablet (768): a sidebar vira um rail de ícones e o mapa ocupa a largura toda.](/images/projects/yardpilot/web/tablet-overview.webp)
![Mobile web (390): barra superior com menu, busca e notificações, o mapa em largura total e os totais em uma sheet embaixo.](/images/projects/yardpilot/web/mobile-overview.webp)
![Detalhe da zona (W01): um painel lateral com as fileiras de uma zona, as vagas livres por código e os veículos mais recentes.](/images/projects/yardpilot/web/zone-detail.webp)
![Dispatch board (W02): Pending, Assigned, In progress e Done, e a coluna de manobristas onde o cartão da tarefa é solto para atribuir.](/images/projects/yardpilot/web/dispatch-board.webp)
![Mobile web: o dispatch board vira uma lista de cartões com um botão New task em largura total.](/images/projects/yardpilot/web/mobile-dispatch-board.webp)
![Dispatch, visão de tabela (W02): as mesmas tarefas como um AG Grid, com motivo, rota, manobrista e horário limite.](/images/projects/yardpilot/web/dispatch-table.webp)
![Tablet: a visão de tabela do dispatch com o rail e menos colunas visíveis.](/images/projects/yardpilot/web/tablet-dispatch-table.webp)
![New task (W02): o diálogo escolhe veículo, motivo e destino (vaga, área de saída, oficina ou leilão) e mostra a zona como planta de vagas.](/images/projects/yardpilot/web/new-task.webp)
![Vehicle inventory (W03): chips de status com contagem, filtros, seletor de colunas e a grade.](/images/projects/yardpilot/web/inventory.webp)
![Mobile web: o inventário vira cartões, com os filtros atrás de um botão Filters.](/images/projects/yardpilot/web/mobile-inventory.webp)
![Painel do veículo (W03): localização em um mapa pequeno, chaves, fotos do check-in, histórico de movimentos e as ações "Create move task" e "Send to exit area".](/images/projects/yardpilot/web/vehicle-panel.webp)
![Tablet: o painel do veículo abre sobre a lista escurecida com 420 px de largura, atrás de um scrim que fecha com clique e com Esc.](/images/projects/yardpilot/web/tablet-vehicle-panel.webp)
![Alerts (W04): alertas abertos por tipo e o detalhe de que o despachante precisa para decidir.](/images/projects/yardpilot/web/alerts.webp)
![Insights (W06): cartões de KPI, ocupação por zona, check-ins por hora, tarefas concluídas por hora e dias no pátio.](/images/projects/yardpilot/web/insights.webp)
![Yard map editor (W07): camadas, ferramentas (zona, rua, fileira, preenchimento em bloco, vaga única, portão, área de serviço, obstáculo, proibido estacionar, medir), um resumo do rascunho contra a v214 e o botão Publish.](/images/projects/yardpilot/web/map-editor.webp)
![Porters (W08): quem está online, o que está fazendo, onde, e quais celulares têm mudanças ainda não sincronizadas.](/images/projects/yardpilot/web/porters.webp)
![Settings, Yard (W09): o formulário com uma barra de salvar ou descartar.](/images/projects/yardpilot/web/settings-yard.webp)

### Arquitetura

#### Stack

A stack é Angular com TypeScript, RxJS (só para streams: HTTP e o canal ao vivo), Angular CDK, AG Grid Community para as tabelas, ECharts para os gráficos, `@googlemaps/js-api-loader` para o mapa, Vitest pelo runner do `ng test`, Playwright para os testes de ponta a ponta, `ng-openapi-gen` para o cliente gerado e Prettier. Os componentes usam o prefixo `yp` e SCSS. O build de produção impõe budgets (aviso em 900 kB e erro em 1,5 MB no bundle inicial).

#### Estrutura do projeto

As pastas de `src/app`:

| Pasta | O que guarda |
|---|---|
| `app.config.ts`, `app.routes.ts` | os providers (router, HttpClient com interceptors, raiz da API, transporte ao vivo) e as rotas lazy sob o shell |
| `core/` | serviços sem tela: `api/` (o cliente gerado, nunca editado, mais helpers de problema e de página de erro), `auth/` (store, guard, interceptor, capacidades, sessão), `mock/` (interceptor e router), `live/` (serviço ao vivo, transportes WebSocket e de replay), `state/` (o estado carregável), `storage/` (store local e cookies) e helpers de tema, tempo, layout, navegação, chrome, teclado, tipos de área e vagas |
| `shared/` | `ui/` (ícone, gaveta, modal, scrim, painel de estado, toast), `charts/` (a diretiva do ECharts e a paleta) e `map/` (o componente do mapa do pátio, geometria, projeção e geometria das ruas) |
| `layout/` | o shell (sidebar, rail, barra superior, sheet mobile) e os itens de navegação |
| `features/` | uma pasta por área: overview, dispatch, inventory, alerts, insights, map-editor, operators, settings, account, auth e system; cada uma tem rotas, página, store, lógica, componentes e specs |

Duas regras moldam a árvore, e um script as faz valer (`check_web_layers.py`, executado pelo `verify.sh` e pelo CI). **Uma feature nunca importa outra feature**: se duas precisam da mesma coisa, ela vai para `shared/` (UI) ou `core/` (lógica). E `core` e `shared` nunca importam `features`. Dentro de uma feature, a lógica pura vive em arquivos `*.logic.ts` simples (filtrar, ordenar, geometria, mapeamento) para ser testada sem TestBed, e um `*.store.ts` guarda os signals e as chamadas à API.

#### Rotas e guards

Toda área é `loadChildren` ou `loadComponent`, então o código só é baixado na primeira vez que o usuário a abre. As páginas logadas ficam sob o `ShellComponent` e um guard. O caminho vazio redireciona para o overview, e qualquer caminho desconhecido vai para uma página 404 dentro do shell.

O `authGuard` manda o visitante deslogado para `/sign-in?returnUrl=...` e o `guestGuard` tira o usuário logado de `/sign-in`. O editor de mapa tem um guard `canDeactivate` que salva uma edição pendente antes de sair e só pergunta se não conseguir salvar. O `withComponentInputBinding()` liga parâmetros de rota e de query a inputs do componente; a página de dispatch, por exemplo, lê `?new=1` e `?task=<id>`.

#### Estado: signals e stores pequenos

Não há biblioteca de estado global. Cada tela tem um `*.store.ts` com um `Loadable<T>` (`core/state/loadable.ts`): uma classe pequena com signals `status` (`loading`, `ready`, `error`), `data` e `error`, um `load(silent)` que mantém os dados antigos visíveis durante o recarregamento e um `patch()` para atualizações otimistas e eventos ao vivo. A página troca o conteúdo conforme `status()` e usa `<yp-state-panel>` para carregando, vazio e erro. As escritas são otimistas: o store altera a lista primeiro, chama a API e restaura a lista anterior se a chamada falhar (veja `assign` e `cancel` em `dispatch.store.ts`). O tempo nunca vem de `new Date()`, e sim de um serviço `Clock`, formatado no fuso do pátio, o que permite aos mocks congelar o "agora" no momento dos dados.

#### Autenticação e papéis

A sessão (`OfficeSession`: tokens e `Me`) fica no `sessionStorage` via `BrowserStore`; sobrevive a um reload e some quando a aba fecha. Preferências como o tema usam `localStorage`, e o último e-mail fica em um cookie. Um teste e2e verifica que nenhum token vai parar em cookie. O `authInterceptor` adiciona `Authorization: Bearer` a toda chamada `/v1/`, exceto `/v1/auth/`, e marca a sessão como expirada num 401, que o shell mostra como "Session expired".

Os papéis vêm de `Me.role` e são mapeados para capacidades em `core/auth/capabilities.ts`:

- `porter` e `viewer` não têm nenhuma capacidade.
- `dispatcher` tem `task.write`, `vehicle.write`, `alert.resolve`, `map.edit` e `operators.write`.
- `yard_manager` tem as do despachante mais `settings.write`, `team.manage` e `security.manage`.
- `admin` tem as do gerente mais `yard.switch`.

Os componentes chamam `inject(AuthStore).can('task.write')` para esconder ou desabilitar o que um papel não pode usar. O comentário no código diz com clareza: o servidor aplica as mesmas regras e o painel apenas esconde. Existe um `roleGuard(capability)` que redireciona para `/forbidden` em `auth.guard.ts`, mas nenhuma rota o usa ainda; hoje o controle está dentro das páginas.

#### O cliente de API gerado a partir do contrato

O painel nunca monta uma URL à mão. O arquivo OpenAPI `backend/api/openapi.json` é o contrato único, e o `ng-openapi-gen` o transforma em funções e modelos tipados:

```mermaid
flowchart LR
  C["backend/api/openapi.json"] -->|"npm run generate:api"| G["ng-openapi-gen"]
  G --> M["core/api/generated/models: 216 arquivos"]
  G --> F["core/api/generated/fn: uma função por operação"]
  F --> S["stores chamam inject(Api).invoke(fn, params)"]
  C -->|"build_mocks.py"| K["backend/api/mocks"]
  C -->|"ADR-0055"| B["interfaces do backend"]
  CI["CI Web"] -->|"regera e compara"| G
```

O cliente é gerado pelo `ng-openapi-gen` a partir de `backend/api/openapi.json` para `src/app/core/api/generated`, com enums como type aliases.

Com `"services": false` não há classes de serviço por tag, só funções standalone (uma por operação, 124 operationIds no contrato) e um helper `Api` fino. Um store chama `await inject(Api).invoke(listVehicles, { yardId })` e recebe um resultado tipado; falhas viram texto com `toApiError(e)` (`core/api/problem.ts`, que entende o corpo Problem do contrato). A pasta gerada tem o cabeçalho "DO NOT EDIT", e o CI tem uma etapa "API client is up to date with the contract" que regera o cliente e falha se houver diferença. É também por isso que uma mudança na web que exige mudar a API só termina com o backend: contrato primeiro, depois mocks, serviço e cliente.

#### Modo mock versus modo serviços reais

Dois arquivos de ambiente e duas configurações do `angular.json` decidem para onde vai o `/v1`:

| | `npm start` | `npm run start:backend` |
|---|---|---|
| Configuração de build | `development` | `backend` |
| `environment.useMocks` | `true` | `false` |
| HTTP | o `mockInterceptor` responde a partir de `backend/api/mocks` | vai para a rede; o dev server faz proxy de `/v1` para `http://localhost:8080` (NGINX), WebSocket incluído (`proxy.conf.json`, `"ws": true`) |
| Canal ao vivo | `ReplayTransport` | `WebSocketTransport` |
| Sign in | qualquer senha é aceita | o backend confere a senha |

O servidor de desenvolvimento faz proxy de `/v1`, WebSocket incluído, para `http://localhost:8080` quando o painel roda contra os serviços reais.

**Como os mocks funcionam.** Em desenvolvimento, os arquivos de `backend/api/mocks` são servidos como `/mocks/*` (uma entrada `assets` na configuração `development`). Na partida, um app initializer carrega o `manifest.json` e alinha o `Clock` à data `asOf` dele. O interceptor casa cada requisição por método e caminho com o manifest (`matchOperation` em `mock-router.ts`), escolhe o arquivo de resposta da operação (alguns são indexados por um parâmetro de caminho, alguns dependem da persona), espera 120 ms para parecer rede e devolve o conteúdo. As variantes de erro (401, 404, ...) também são arquivos. Os arquivos de mock são lidos com `HttpBackend`, que pula os interceptors, então a camada de mock não intercepta a si mesma. As escritas devolvem o resultado de exemplo e não guardam estado: o store aplica a mudança de forma otimista, e um reload a esquece. Um e-mail que contenha `admin` ou `stone` recebe as respostas do admin (com o seletor de pátio); qualquer outro recebe as do despachante.

O manifest lista 124 operações, a mesma contagem do contrato, e os mocks são gerados a partir do `openapi.json` pelo `build_mocks.py` e validados pelo `validate_mocks.py`, de modo que o painel pôde ser construído, testado e desenhado sem esperar o backend.

#### Atualizações ao vivo por WebSocket

Esta é a parte para ler com cuidado. O que existe é um **cliente** completo do canal ao vivo `GET /v1/yards/{yardId}/live`:

- O `LiveService` mantém um signal de status (`connecting`, `live`, `paused`), o último número de sequência e um stream `events$`. Numa queda, ele reconecta com backoff exponencial de 1 s, 2 s, 4 s e assim por diante, nunca mais que 30 s, pedindo ao servidor para reenviar o que veio depois de `since=<lastSeq>`.
- Depois de uma lacuna, ou quando o servidor manda `resync_required`, ele emite `resync$` e as telas recarregam o snapshot.
- O shell inicia o canal para o pátio atual e mostra "Live" ou "Live updates paused" com a hora do último evento.
- O `WebSocketTransport` abre `ws(s)://host/v1/yards/{id}/live?since=N&access_token=...`. Navegadores não conseguem definir headers num WebSocket, então o token vai na query string.
- Os stores que o seguem: o dispatch aplica eventos `task.*` ao board, a visão geral aplica `porter.*` e `occupancy.zone`, os alertas aplicam eventos de alerta, os contadores da navegação seguem `counts.updated` e o painel de notificações segue `notification.created`.

O transporte é substituível (um injection token, ADR-0037). No modo mock, o `ReplayTransport` toca os 14 eventos gravados de `backend/api/mocks/live/events.json` (tipos como `porter.position`, `task.assigned`, `occupancy.zone`, `counts.updated`), um a cada 4 segundos, e depois fica em silêncio. Contra o backend real a conexão abre, mas **o backend ainda não tem um publisher ao vivo**, então o canal não carrega eventos. O comportamento ao vivo é portanto provado por testes unitários e pelo replay, não por um servidor real. As posições dos manobristas também foram projetadas para chegar em lotes a cada cinco minutos, então o mapa mostra a última posição conhecida com a hora dela.

#### Tabelas e gráficos

O **AG Grid Community** move as duas tabelas grandes: o inventário de veículos (`vehicle-grid.component.ts`) e a visão de tabela do dispatch (`task-table.component.ts`). Os renderizadores de célula e as regras de coluna são funções simples em `grid-cells.ts` e `task-table.cells.ts`, testadas sem navegador, e a visão de tabela do dispatch é carregada com `@defer`. No mobile, o inventário e as tarefas viram cartões (`vehicle-cards.component.ts`).

O **ECharts** desenha os gráficos de Insights por uma única diretiva, `[ypChart]`, que recebe uma função da paleta do tema para uma option do ECharts. A biblioteca é importada no primeiro uso (`import('echarts/core')`, só gráficos de barra e linha, grid, tooltip, mark line e o renderer canvas), então fica fora do bundle principal, e o gráfico é redesenhado quando o tema muda (ADR-0035).

O **mapa do pátio** não é uma biblioteca de gráficos: a planta é SVG (zonas, fileiras, vagas, ruas) projetada sobre a imagem de satélite do Google Maps (`@googlemaps/js-api-loader`, usado só dentro de `shared/map`). Sem um `GOOGLE_MAPS_API_KEY` em `web/.env`, a planta é desenhada sobre um fundo liso e um aviso explica. O `scripts/sync-env.mjs` grava a chave no `src/environments/maps-key.ts` (ignorado pelo git) antes do start, do build e dos testes, porque o Angular não lê o `.env` sozinho.

### Design responsivo: desktop, tablet e mobile web

São três layouts e dois temas. O `BreakpointService` (`BreakpointObserver` do CDK) expõe `size()` como signal: **desktop** a partir de 1280 px, **tablet** de 768 a 1279, **mobile** até 767. O design foi desenhado em 1440, 768 e 390.

| | Desktop (1280+) | Tablet (768 a 1279) | Mobile web (até 767) |
|---|---|---|---|
| Navegação | Sidebar de 240 de largura, sempre aberta, com o seletor de pátio para o admin | Rail de ícones de 72 de largura | Barra superior com botão de menu, busca e sino; o menu abre como uma sheet de altura total |
| Painéis de detalhe | Painéis laterais (tarefa, veículo, manobrista, zona) ao lado do conteúdo | Os mesmos painéis abrem sobre o conteúdo com 420 de largura e um scrim | Páginas em tela cheia com botão de voltar |
| Tabelas | AG Grid | Menos colunas, o resto no menu Columns | Cartões: título, chip de status, dois ou três campos |
| Dispatch board | Quatro colunas mais a coluna de manobristas | Duas colunas, o resto rola para o lado | Abas com contagem; uma coluna por vez |
| Formulários e diálogos | Modal | Modal | Página em tela cheia com rodapé fixo; confirmações continuam diálogos |
| Editor de mapa | Editor completo | Só na horizontal; em pé mostra um aviso "gire o tablet" com um mapa somente leitura | Um aviso "Drawing zones and rows needs a desktop or a tablet in landscape", com mapa somente leitura |
| Alvos de toque | Normais | 44 px | 44 px |

As abas **Tablet** e **Celular** do carrossel de telas, na seção do painel, mostram esses layouts nas mesmas telas.

Nota sobre o arquivo de design: os frames de tablet e mobile das telas de lista são rascunhos curtos com três linhas de exemplo, desenhados para fixar as regras de layout, não o conteúdo completo do desktop. O painel construído segue as regras, e o `e2e/layout.spec.ts` o verifica nas três larguras.

**Claro e escuro.** O `ThemeService` guarda a escolha (`light`, `dark` ou `system`) no `localStorage` e define `data-theme` no `<html>`. Todas as cores são variáveis CSS de `src/styles/_tokens.scss` (`--yp-background`, `--yp-surface`, `--yp-accent`, as famílias success, warning, error e info), tiradas da coleção "Color" do arquivo de design com seus modos Light e Dark. Os componentes nunca usam cor literal, então o tema só troca os valores das variáveis; a paleta do ECharts é lida das mesmas variáveis. O layout não muda entre os temas. As telas do carrossel mudam para a versão escura quando o blog está no modo escuro: o layout é o mesmo, só mudam os valores dos tokens, os chips de status mantêm um fundo suave com texto legível e as colunas do quadro mantêm o seu tom por status.

### Qualidade

**Teste primeiro.** A ADR-0028 diz: nenhum código de produção sem um teste falhando antes. Escreve-se um teste pequeno, vê-se falhar pelo motivo certo, escreve-se o mínimo de código e refatora-se no verde. Os testes verificam comportamento e só substituem a borda (`Api`, `LIVE_TRANSPORT`, `BreakpointService`).

| Camada | Ferramenta | Tamanho | O que cobre |
|---|---|---|---|
| Unitário | Vitest pelo `ng test` (jsdom) | **165** arquivos `*.spec.ts`, cerca de 1.900 casos `it` e `test` (contados no código, não numa execução) | Lógica pura (`*.logic.ts`: filtrar, ordenar, geometria, numeração de vagas, diff de rascunho), stores, guards, interceptors, o serviço ao vivo e seu backoff, o mock router, capacidades, o tema e componentes |
| Ponta a ponta | Playwright no Chromium contra o dev server com mocks, um worker | **5 arquivos de spec**, 10 declarações de `test` (alguns rodam em três larguras) | Veja abaixo |

Os cinco specs do Playwright:

- `panel.spec.ts`: um visitante deslogado é enviado ao sign in e volta para a página que pediu; o último e-mail fica em um cookie e a sessão no `sessionStorage`, sem token em cookie; um endereço desconhecido mostra o 404 dentro do shell; a escolha de tema é salva e aplicada; cada área (overview, dispatch, inventory, alerts, insights, map editor, porters, settings, account) abre com seus dados e **sem erro no console** em 1440, 768 e 390; no mobile o menu abre como sheet e um link a fecha.
- `layout.spec.ts`: a regra "nada se sobrepõe a outro elemento no mesmo plano e nenhum texto é cortado". O `layout-probe.ts` mede cada elemento em 11 rotas nas três larguras e falha com a lista de sobreposições e textos cortados.
- `sign-in.spec.ts`: a página de sign in e seus diálogos de suporte e legais, sem sobreposição em três larguras.
- `font.spec.ts`: o painel carrega a própria Inter nos quatro pesos que usa.
- `favicon.spec.ts`: todo link de ícone é servido e o vetorial é o pino.

**Gates.** O `bash scripts/verify.sh` roda a verificação de camadas, o `prettier --check`, o `tsc --noEmit` e toda a suíte unitária, uma depois da outra, parando na primeira falha. O `scripts/test.sh` envolve `ng test` e `tsc` em um lock para a máquina inteira com limite de memória, porque o notebook usado no projeto tem 16 GB e travava quando vários processos pesados rodavam juntos (ADR-0039). O workflow **CI Web** roda nos pull requests: instalação, regeneração do cliente de API com comparação, verificação de formato, verificação de tipos, testes unitários, fronteiras de camadas, build de produção com budgets, um comentário de resumo e um scan OSV do `package-lock.json`. O Playwright tem seu próprio workflow (`ci-web-e2e.yml`).

**Acessibilidade.** Não há uma varredura automática estilo axe no repositório. O que existe é um conjunto de regras escritas, verificadas por testes unitários e e2e: todo controle tem nome, ícones ao lado de texto são decorativos, o estado nunca é só cor, o foco é visível, diálogos e gavetas prendem o foco e fecham com Esc, todo overlay tem um scrim, a troca de rota move o foco para o `<main>` e anuncia o novo título em uma região live visualmente oculta, e os atalhos de teclado têm página própria. Chamar este painel de acessível certificado seria errado.

### Decisões importantes e trade-offs

- **Contrato primeiro, cliente gerado (ADR-0030).** O painel foi construído contra o arquivo OpenAPI e seus mocks, sem esperar o backend. O preço: toda mudança na API é uma mudança no contrato, nos mocks, no serviço e no cliente juntos, e o CI falha quando o cliente se desvia.
- **Mocks como interceptor HTTP (ADR-0032).** O mesmo caminho de código (funções geradas, `HttpClient`) roda nos dois modos, então trocar para o backend é configuração, não reescrita. O trade-off é que os mocks não guardam estado, então um fluxo como "adicionar um veículo e depois encontrá-lo" não pode ser demonstrado ponta a ponta com mocks.
- **Pastas por feature com dependências em mão única (ADR-0029)**, garantidas por um script e não por convenção. Aceita-se alguma duplicação para manter as features independentes.
- **Signals e stores pequenos (ADR-0031)** em vez de uma biblioteca de estado: menos cerimônia, suficiente para telas que carregam um snapshot e o ajustam com eventos ao vivo.
- **Um transporte ao vivo substituível (ADR-0037).** O canal pôde ser testado e demonstrado antes de existir um publisher.
- **A sessão no `sessionStorage` (ADR-0036)** e a mudança planejada para um cookie httpOnly para o refresh token (ADR-0048). O painel ainda não renova tokens, então as sessões são curtas.
- **A planta em SVG sobre o Google Maps (ADR-0040)** substituiu um mapa só em SVG (ADR-0033). Exige uma chave de navegador restrita e degrada para a planta lisa sem ela.
- **AG Grid Community e ECharts lazy (ADR-0034, ADR-0035)**: uma grade madura para milhares de linhas com estado de colunas, e uma biblioteca de gráficos fora do primeiro bundle.
- **O arquivo de design é a verdade (ADR-0038).** Os PNGs em `design/screens/` estão velhos; o arquivo FigCraft vivo é o que o painel usa como comparação, e todo popover tem um scrim.
- **O editor de mapa é só desktop e tablet na horizontal**, por decisão: desenhar com precisão no celular é uma experiência ruim, então o mobile recebe um mapa somente leitura.

### Status honesto: o que é mockado

| Peça | Estado |
|---|---|
| Todas as áreas W00 a W12, três layouts, dois temas | Construídas e cobertas por testes |
| Dados no `npm start` | Arquivos de mock; escritas são aceitas e esquecidas no reload; qualquer senha entra |
| Cliente gerado para 124 operações | Real, em sincronia com o contrato (verificado pelo CI) |
| `npm run start:backend` | Ligado (proxy, sem mocks), mas **não executado contra o backend como um todo**; alguns serviços respondem com dados semeados ou simplificados (ocupação, insights, notificações) |
| Canal ao vivo | Cliente completo; replay de 14 eventos gravados no modo mock; **sem publisher no backend**, então sem eventos no modo real |
| Fotos | O painel não envia nenhuma para um storage; o backend ainda não tem object storage |
| SSO | Simulado pelo backend |
| Alertas | A resolução é real; só relatos de campo criam alertas, os de atraso, offline e zona cheia são de seed |
| Renovação de token | Ainda não existe no painel |
| Imagem do Google | Precisa de uma chave própria; sem ela, uma planta lisa com um aviso |
| Papéis | Escondidos na UI por `can()`, aplicados pelo servidor; o `roleGuard` está definido mas ainda não foi aplicado às rotas |
| Pequenas lacunas conhecidas | `?zone=` é enviado ao editor mas não é lido; presets do mapa são salvos no navegador, não compartilhados; os gráficos oferecem só os três períodos; "Preview in app" de um rascunho não tem backend |

A matriz de status completa do sistema está na seção [Como é construído e verificado](#como-é-construído-e-verificado), e o que o backend ainda deve ao painel está em `docs/backend-contract-gaps.md`.

## A landing page

**Primeiro o status, para que nada aqui seja lido como mais do que é: a landing page está desenhada e documentada, não construída.** Ela existe em duas páginas do arquivo FigCraft (`Landing Page - Light Mode` e `Landing Page - Dark Mode`) e em `design/landing.md`. Uma busca no repositório inteiro por `landing`, `hero` e `marketing`, incluindo `web/src`, `backend/`, `mobile/lib`, `database/` e a cópia irmã `YardPilot-ci`, não acha site de marketing, rota Angular nem componente para ela. Não há site de marketing, rota Angular nem componente para ela. Os únicos resultados em código não têm relação (um spec de busca, texto de mock, arquivos do projeto iOS). O endpoint de que o formulário de demo precisa, `POST /v1/public/demo-requests`, está descrito em `design/changes-data.md`, mas não está em `backend/api/openapi.json` nem nos mocks. Tudo abaixo descreve um design, com seus textos e decisões, e as imagens são exportações desse design.

### Propósito e público

A página é a face pública do produto: precisa explicar em uma tela o que é o YardPilot e levar o visitante a **Book a demo**. O público é quem toca um pátio de veículos (grupo de concessionárias, pátio de recondicionamento, locadora ou frota, depósito e sucata, os quatro segmentos da página Solutions) e que avalia uma ferramenta pelo quanto ela substitui rádios, pranchetas e planilhas. O produto é um app de celular para os manobristas e um painel web para o escritório, então a página fala com os dois: o gestor que compra e o manobrista que vai usar.

A estrutura se baseou em dois produtos reais, Limble e Fleetio: navegação com botão de demo, hero com uma promessa e dois botões, linhas de funcionalidade que juntam uma captura do produto com um texto curto, blocos de resultado, um bloco por papel, uma chamada final e um rodapé com colunas de links. As notas do design registram que a primeira versão copiou só a estrutura e o dono achou sem graça. A segunda versão ganhou um ponto de vista, descrito abaixo.

### O que existe no design

A página clara tem 23 frames de landing mais dois componentes compartilhados. Cada página desktop tem layout próprio de propósito, porque a regra do design é que nenhum layout se repita.

| Frame | Tamanho | Conteúdo |
|---|---|---|
| L01 Home | 1440 x 5698 | a página principal, descrita seção a seção abaixo |
| L02 Pricing | 1440 | três planos, tabela comparativa, dúvidas de cobrança |
| L03 Solutions | 1440 | grupos de concessionárias, pátios de recondicionamento, locadoras e frotas, depósito e sucata |
| L04 Contact, L05 Book a demo, L06 Demo requested | 1440 | formulário de mensagem; formulário de demo (nome, e-mail de trabalho, nome do pátio, veículos por dia); confirmação |
| L07 Live yard map, L08 Porter app, L09 Dispatch board | 1440 | uma página de produto cada |
| L10 About, L11 Resources | 1440 | manifesto, valores e time; busca, artigo em destaque, seis cards de artigo, lista de versões |
| L12 a L22 | 390 | versões mobile em uma coluna das páginas acima (L12 é a home) |
| L23 Home Tablet | 768 | rascunho da home em largura de tablet |

Cabeçalho e rodapé são dois componentes, `Landing / Header` e `Landing / Footer`, e cada página e cada gêmea escura tem uma instância, então o menu ou os links do rodapé mudam em um só lugar. A página escura espelha os frames: gêmeas desktop L01 a L11 e mobile L12 a L22, mais um tablet escuro L23 (as notas dizem que ele não existe, mas o arquivo o tem).

### Arquitetura de informação da home

A home (L01) tem onze blocos. A ordem é o argumento da página.

| # | Seção | O que diz | Por que está ali |
|---|---|---|---|
| 1 | Header | Product, Solutions, Pricing, Resources, Company, Sign in, **Book a demo** | Sign in leva quem já usa ao painel; o botão rosa é a única ação do site |
| 2 | Hero | "Know where every car is. Before anyone asks." Um app de celular que nunca para de funcionar e um mapa ao vivo para o escritório. Botões: Book a demo, See how it works. Abaixo: "Android and iOS", "Web panel for the office", "No hardware to install" | Uma promessa, dois botões e a Operations overview real com cards flutuantes (um carro em movimento, um manobrista offline, uma tarefa atrasada) |
| 3 | As três perguntas que todo pátio faz o dia todo | "Where is the 2019 Camry?", "Who is moving what, and are they late?", "Did that phone sync?" | O texto parte da dor diária do visitante, e cada pergunta aponta para uma funcionalidade (busca e mapa, tarefas e alertas, sincronização offline) |
| 4 | One platform, three ways to work the yard | Abas: Porter app, Dispatch board, Live map, Alerts and insights, com o quadro de despacho e o celular montados a partir de telas reais | O tour, com o link "Explore the porter app" |
| 5 | A day in the yard | Seis passos, do check-in das 7:00 ao "See how the day went" das 17:30 | Mostra o produto como uma história, não como uma lista de recursos |
| 6 | Offline first | "A lot with no signal is still a lot with no lost cars": salvo primeiro no celular, enviado quando o sinal volta, o escritório sempre sabe | A promessa técnica mais forte, com a tela real de navegação offline |
| 7 | Radios, clipboards and spreadsheets, or YardPilot | Tabela de sete linhas (achar um carro, passar uma movimentação, prova de condição, onde estão as chaves, zonas sem sinal, trabalho atrasado, histórico do carro) | Nomeia o concorrente que o visitante realmente tem |
| 8 | Built for everyone who touches a car | Porters (celular), Dispatchers, Yard managers, Viewers (painel web) | Espelha os quatro papéis do produto |
| 9 | Questions we hear | Seis perguntas frequentes (offline, hardware ou tags, desenhar o pátio, quem vê o quê, exportação, tempo para começar) | Tira as objeções antes da chamada final |
| 10 | Faixa final | "See your yard live in 30 minutes": uma amostra dos veículos do visitante é carregada e apresentada no mapa, no app e no quadro | Mais um Book a demo, sobre o rosa cheio |
| 11 | Footer | Quatro colunas de links, slogan "Every car, every spot, live." | Componente compartilhado |

![Home completa da landing, tema claro, 1440 px de largura](/images/projects/yardpilot/landing/home-desktop-light.webp)

*L01 Home, claro: hero, as três perguntas, o tour, um dia no pátio, offline, a tabela comparativa, papéis, FAQ e a faixa final.*

![Home completa da landing, tema escuro](/images/projects/yardpilot/landing/home-desktop-dark.webp)

*L01 Home, gêmea escura: mesmo layout com o modo Dark das variáveis de cor.*

### Detalhes das seções

![Hero com a visão geral do produto e cards flutuantes](/images/projects/yardpilot/landing/section-hero.webp)

*O hero: uma promessa, dois botões e a Operations overview real com cards flutuantes.*

![Tour do produto com o quadro de despacho e o app de celular](/images/projects/yardpilot/landing/section-tour.webp)

*O tour: quadro de despacho e app compostos a partir das telas reais W01, W02 e do app.*

![Um dia no pátio em seis passos](/images/projects/yardpilot/landing/section-day-in-the-yard.webp)

*Um dia no pátio, do primeiro caminhão no portão até a última saída da noite.*

![Bloco offline first com a tela de navegação offline](/images/projects/yardpilot/landing/section-offline.webp)

*Offline first: três promessas numeradas ao lado da tela real de navegação offline.*

![Tabela comparando as ferramentas de hoje com o YardPilot](/images/projects/yardpilot/landing/section-comparison.webp)

*Rádios, pranchetas e planilhas contra o YardPilot, uma linha por problema diário.*

### Texto e tom

O texto é curto, simples e concreto. Os títulos são frases completas ou perguntas na voz do pátio ("Know where every car is. Before anyone asks.", "Colors that say where the next car goes", "Three taps from the gate to the spot"). O vocabulário segue o produto: vagas, fileiras, zonas, "Exit area" (a regra do dono de que leilão é só um status do veículo). Os cards da página Porter app estão na primeira pessoa ("I see my tasks and my yard, not the whole company").

A página também tem cuidado com o que não afirma. As notas do design listam os placeholders a trocar antes de publicar: imagens de segmento e fotos do time (blocos cinza), o card de história de cliente (nenhum cliente é citado nos documentos do produto) e os preços. Os três planos dizem "Talk to us" porque nenhum preço foi dado, e nenhuma quantidade de clientes ou carros é afirmada. Os números de demonstração que aparecem (1.284 veículos, número antigo dos mocks, hoje 924, Camry em C-R4-S17) são dados de mock das telas do produto, não alegações de marketing.

### Linguagem visual

- **Cor.** A cor primária do site é o rosa `color/accent` (`#E41665`, decisão registrada em 2026-12-19), não o azul-marinho do produto: botões, links, a faixa final e o rodapé no rosa pressionado. O marinho (`#093352`) segue no texto e nas faixas escuras, e os títulos continuam na cor de texto escura. Os fundos de hero se alternam entre rosa claro, branco, cinza claro e marinho.
- **Tipografia.** Inter em tudo, a mesma família do app e do painel.
- **Imagens.** As imagens de produto são cópias reduzidas de frames reais (W01, W02 e as telas Tasks e Move do app), então a página mostra a solução como ela é. A ilustração se limita a ícones e aos círculos rosa dos passos.
- **Claro e escuro.** Cada página desktop tem uma gêmea escura, feita ajustando a coleção de variáveis `Color` para Dark no frame. A home escura troca o hero rosa claro por um bordô profundo e as faixas cinza por quase preto, mantendo a faixa final rosa.
- **Responsivo.** A regra: de 1024 para cima, as páginas desktop; abaixo, as páginas de uma coluna. Os frames mobile (390) empilham as seções, põem o menu em uma gaveta (um link "Menu" no frame) e reduzem a home a hero, as três perguntas, três formas de trabalhar, a faixa final e um rodapé curto. O frame de tablet (768) é explicitamente um rascunho: é a página mobile alargada, com cards na largura do celular à esquerda; um desenvolvedor limitaria a coluna a 560 e a centralizaria.

![Home com 390 px de largura](/images/projects/yardpilot/landing/home-mobile-light.webp)

*L12 Home, mobile: uma coluna, link de menu, três cards e a faixa final.*

![Home com 768 px de largura](/images/projects/yardpilot/landing/home-tablet-light.webp)

*L23 Home, rascunho de tablet: a página mobile alargada, com o conteúdo ainda na largura do celular, à esquerda.*

### As páginas de produto

![Página Live yard map](/images/projects/yardpilot/landing/live-yard-map-light.webp)

*L07 Live yard map: hero marinho com mapa em largura total, três faixas de cor de ocupação (abaixo de 60%, 60 a 89%, 90% ou mais) e o editor de mapa do pátio.*

![Página Live yard map, escura](/images/projects/yardpilot/landing/live-yard-map-dark.webp)

*L07, gêmea escura.*

![Página Porter app](/images/projects/yardpilot/landing/porter-app-light.webp)

*L08 Porter app: três celulares (ler o VIN, seguir a rota, confirmar a vaga), uma faixa marinho sobre offline e quatro cards de detalhe.*

![Página Pricing](/images/projects/yardpilot/landing/pricing-light.webp)

*L02 Pricing: Starter, Yard (mais escolhido) e Enterprise, todos "Talk to us", depois uma tabela comparativa e dúvidas de cobrança.*

A página de preços diz "Up to 5 porters" para o Starter e "Up to 3 yards" para o Yard, e que o plano segue o tamanho do time e o número de pátios, não de carros. Esses limites são texto do design e nenhum código os aplica. As outras páginas seguem o mesmo padrão: Dispatch board tem um kanban ao lado do título, a tabela em uma faixa escura e três passos numerados; About tem um manifesto em tipografia de destaque, quatro valores numerados e uma chamada rosa.

### Como se liga ao produto

- **Book a demo** aparece no cabeçalho, no hero, na faixa final e em cada página de produto. Leva à L05, cujo formulário pede nome, e-mail de trabalho, nome do pátio e veículos por dia, e depois à L06, que diz que a resposta vem em um dia útil.
- **Sign in** no cabeçalho é o único link para o produto em si, a tela de entrada do painel.
- O formulário precisa de um endpoint público que não existe: `POST /v1/public/demo-requests`, sem login, com limite de taxa, `201` em sucesso e `422 validation_failed` com o campo em caso de erro. A lista de mudanças cita os mocks `createDemoRequest.json` e `createDemoRequest.422.json`, mas eles não estão nos mocks do repositório.
- A página reaproveita as telas reais do produto, então uma mudança no painel ou no app chega às imagens.

### Decisões e trade-offs

| Decisão | Escolha e motivo |
|---|---|
| Cor primária | Rosa para o site de marketing, marinho mantido no texto e nas faixas, para separar o site da interface do produto |
| Rosa sobre faixas marinho (2026-12-19, dono) | Usar o tom suave (`color/accent-tint`) em vez do rosa de destaque, por contraste |
| Cabeçalho e rodapé | Um componente cada, compartilhado por todas as páginas, por regra do design |
| Layouts | Cada página difere em estrutura, não só em texto, por regra do design |
| Preços e números | Nenhum inventado: "Talk to us", sem contagem de clientes |
| Tablet | Uma regra escrita e um frame de rascunho; as outras páginas seguem o mesmo alargamento |

Lacunas conhecidas, registradas nos documentos ou visíveis nas exportações:

- No tema escuro, o rosa usado como texto sobre `#1E1E1E`, `#0A0A0A`, `#31302F` e `#3A0D20` chega a apenas 2,9 a 4,3 para 1, abaixo dos 4,5 para 1 do WCAG AA, em 45 lugares da landing. Um rosa mais claro para texto escuro foi proposto e não aplicado, porque também afeta as telas escuras do app.
- O mesmo contraste fraco aparece nas exportações claras: rótulos em pílula e títulos de card em rosa sobre marinho ("Offline first", as três perguntas) ficam fracos.
- Imagens de segmento, fotos do time e logos não foram desenhados; alguns cards de detalhe da página Porter app usam emoji como ícone.
- Foi feita uma limpeza de 37 frames cortados nas páginas da landing, e a varredura agora não aponta nenhum.

## O backend (Kotlin e Spring Boot)

O backend é a parte do YardPilot que o app do celular e o painel do escritório devem compartilhar: **cinco serviços Spring Boot escritos em Kotlin, em um único build Gradle, atrás de um único endereço NGINX, sobre PostgreSQL com PostGIS**.

Ele implementa o contrato OpenAPI inteiro, as **124 operações**, e tem **77 testes de integração que rodam em um PostGIS real** dentro de um container.

Também é um backend que ainda não encontrou seus clientes: o app roda em repositórios falsos, o painel roda em mocks por padrão, e dentro do backend os serviços não conversam entre si, nada publica no canal ao vivo e várias respostas são seed ou simplificadas.

Esta seção explica como ele é construído, o que é real e o que não é.

A stack, lida nos arquivos de build: **Kotlin, Java e Spring Boot** (Spring MVC, Spring Security como resource server OAuth2, JDBC, Actuator, Bean Validation), Jackson para JSON, **Flyway** para o schema, **OpenAPI Generator** para a API, **PostgreSQL com PostGIS** para os dados, NGINX como gateway e Testcontainers para os testes.

São cerca de 4.000 linhas de Kotlin em `main` e cerca de 1.400 nos testes.

### Os cinco serviços

Os serviços vivem em um único projeto Gradle, uma pasta por serviço, mais três bibliotecas (`backend/settings.gradle.kts`): `contract`, `platform` e `test-support` em `libs/`, e `identity`, `yard`, `operations`, `notify` e `insights` em `services/`.

Contei as operações cruzando cada `operationId` de `backend/api/openapi.json` com o `override fun` que a implementa.

Os números somam 124 e diferem da tabela de planejamento de `docs/architecture.md` (35, 23, 47, 4 e 4, que somam 113), escrita antes do código.

| Serviço | Porta | Responsabilidade | Operações | Web / app / ambos |
|---|---|---|---|---|
| `identity` | 8081 | Contas, login (senha, Employee ID, SSO simulado), tokens e o JWKS, sessões, configurações de segurança, perfil e preferências, a equipe (usuários do escritório), textos de suporte e jurídicos | 36 | 23 / 7 / 6 |
| `yard` | 8082 | O pátio, as versões e pacotes de mapa publicados, o editor de mapa (rascunho, validar, diff, publicar), configurações do pátio e de tarefas e alertas | 28 | 25 / 0 / 3 |
| `operations` | 8083 | Veículos, consultas de check-in, vagas e ocupação, tarefas, alertas, manobristas, dispositivos e posições, sync, a visão geral e os contadores | 52 | 34 / 6 / 12 |
| `notify` | 8084 | As notificações do usuário do escritório e o canal ao vivo por WebSocket | 4 | 4 / 0 / 0 |
| `insights` | 8085 | As três abas de KPI e a exportação CSV | 4 | 4 / 0 / 0 |

No contrato todo, 90 operações são só do painel web, 13 só do app e 21 dos dois.

**Como a divisão foi decidida.**

O `docs/architecture.md` dá uma regra: o lote de sync de um manobrista deve ser aplicado em uma única transação de banco, então tudo que um sync toca (veículos, tarefas, alertas, vagas) fica em `operations`, e o resto é dividido por quem é dono do dado.

Cada serviço tem **seu próprio banco e seu próprio usuário PostgreSQL** em um servidor só: o `database/init/01-databases.sql` cria cinco roles, cinco bancos e revoga o `connect` de `public`, de modo que um serviço nem consegue abrir o banco de outro.

Falando com franqueza, um projeto de uma pessoa em um notebook de 16 GB não precisava de cinco programas.

A divisão foi escolhida como estudo de microsserviços e tem custos, que as últimas seções listam.

**Um endereço só.**

Os clientes conhecem apenas `http://localhost:8080`.

O NGINX é gerado, não escrito à mão: o `backend/scripts/gen_nginx.py` lê os caminhos do contrato, descobre qual serviço implementa cada operação procurando `override fun <operationId>` e falha se um caminho fosse para dois serviços.

O CI regenera o arquivo e falha se ele diferir do que está commitado.

O NGINX é a única entrada (`backend/infra/nginx/nginx.conf`, gerado a partir do contrato). Em linguagem simples:

- Ele escuta na porta 80 e encaminha para os cinco serviços nas portas 8081 (`identity`), 8082 (`yard`), 8083 (`operations`), 8084 (`notify`) e 8085 (`insights`).
- Cada grupo de caminhos do contrato tem uma regra que manda exatamente esses caminhos para o serviço dono deles.
- O `/health` responde `ok` sozinho, e o `/.well-known/jwks.json` vai para o `identity`.
- Os headers de upgrade são repassados e o timeout de leitura é de uma hora, porque o canal ao vivo fica aberto.
- Qualquer outro caminho recebe um `404` com corpo `problem+json` e o código `not_found`.

Os 98 caminhos do contrato se dividem em 29 para `identity`, 18 para `yard`, 43 para `operations`, 4 para `notify` e 4 para `insights`.

O NGINX não confere tokens: cada serviço confere o JWT por conta própria.

```mermaid
flowchart LR
  App["App Flutter"] --> N["NGINX :8080"]
  Web["Painel Angular"] --> N
  N --> ID["identity :8081"]
  N --> YD["yard :8082"]
  N --> OP["operations :8083"]
  N --> NT["notify :8084"]
  N --> IN["insights :8085"]
  ID --> D1[("identity db")]
  YD --> D2[("yard db")]
  OP --> D3[("operations db + PostGIS")]
  NT --> D4[("notify db")]
  IN --> D5[("insights db")]
  YD -. "JWKS" .-> ID
  OP -. "JWKS" .-> ID
  OP -.-> MQ["RabbitMQ, planejado"]
  OP -.-> S3["Object storage, planejado"]
```

As linhas contínuas rodam hoje.

A única chamada em tempo de execução entre serviços é a tracejada do JWKS: `yard`, `operations`, `notify` e `insights` leem a chave pública do `identity` em `jwk-set-uri` (`http://localhost:8081/.well-known/jwks.json`) para verificar os tokens.

Todas as outras linhas tracejadas são planejadas, não construídas.

#### Módulos compartilhados e convenções

Três bibliotecas são compartilhadas, e um serviço nunca lê o banco de outro serviço nem importa o código dele.

- **`libs/contract`** gera a API a partir de `api/openapi.json` no build (gerador `kotlin-spring`, `interfaceOnly`, para Spring Boot e Jackson).

  A spec é dividida pelo campo `x-clients` em três grupos de interfaces, `api.web`, `api.app` e `api.shared`, então a divisão entre painel e celular está no código, não só em uma tabela.

Ela também gera o `ContractRegistry`, uma lista de toda operação com método, caminho, clientes, papéis e se é pública, lida do próprio texto do contrato (`**Roles:** M, D.` e `security: []`).
- **`libs/platform`** é o que todo serviço precisa e não tem regra de negócio: o document store, os erros `problem+json`, a segurança JWT, o interceptor de papéis, o CORS e o carregador de seed.
- **`libs/test-support`** é uma configuração de Testcontainers com PostGIS e uma fábrica de JWT para os testes.

As convenções do backend: o contrato decide (muda o `openapi.json` primeiro, depois os mocks, depois o código); um controller implementa a interface de exatamente um grupo (`web`, `app` ou `shared`); **nenhuma checagem de papel dentro de um controller**; um serviço é dono dos seus dados; um recurso novo precisa de uma tabela e de um teste que peça ao banco para quebrar cada regra.

### Como um serviço é construído

Os cinco serviços têm o mesmo formato, então descrevo uma vez e depois o que difere.

**Pacotes.**

No `operations`: `app.yardpilot.operations` guarda a classe da aplicação, os services (`Vehicles`, `Tasks`, `Sync`, `Geo`, `Ops`), as definições de tabela e o seed; os subpacotes `web`, `app` e `shared` guardam os controllers que implementam as interfaces geradas, por exemplo `web/WebTasksController.kt`, `app/AppSyncController.kt` e `shared/SharedVehiclesController.kt`.

**Camadas.**

A divisão é controller, service, store, com uma diferença de um projeto Spring típico: não há entidades JPA nem repositórios Spring Data.

O store é o `Documents`, em `libs/platform`.

Um recurso é salvo como JSON no formato do contrato (uma coluna `jsonb`), e uma **`TableSpec`** copia os campos que o banco precisa garantir ou indexar para colunas reais a cada escrita, mais tabelas filhas para listas (a atividade de uma tarefa, as avarias de um veículo).

As constraints, chaves estrangeiras e índices ficam nas migrações Flyway, que outra parte deste estudo de caso cobre; aqui basta saber que os controllers enxergam maps e modelos gerados, e o banco recusa o que o código poderia esquecer.

Um `TableSpec` descreve a tabela de um recurso: o nome da `collection`, o nome da `table` (a collection com underscores no lugar de hífens, por padrão), as `columns` copiadas do JSON para poderem ser consultadas (por exemplo `status`), a `scopeColumn` (`yard_id` por padrão) e as tabelas filhas.

**Como o contrato é implementado.**

Um controller são poucas linhas que implementam uma interface gerada; as anotações do Spring, os caminhos e as constraints de validação vêm da interface.

Tome o `assignTask`. A interface dele é gerada em `libs/contract/build/generated/...` (nunca editada) e traz o método HTTP, o caminho, os tipos de conteúdo e o tipo de retorno. A linha dele no registry traz o id da operação, o método, o caminho, quem chama (`web`) e os papéis que podem escrever e ler (M e D).

Uma mudança de contrato que um serviço não acompanha quebra o build, porque a interface muda e o `override` deixa de casar.

#### Validação e o modelo de erro

Os erros são `application/problem+json` com um `code` estável, montados em `libs/platform/.../Problems.kt`.

A `ProblemException` carrega o status e o código do contrato (`not_found`, `forbidden_role`, `stale_version`, `validation_failed`, `invalid_credentials`, `account_locked`, `vin_in_yard`, `porter_offline`, `max_open_tasks`, `map_invalid` e outros), e um único `@RestControllerAdvice` transforma toda falha no mesmo corpo:

- O Bean Validation nos modelos de requisição gerados vira **400 `validation_failed`** com um mapa `fields`.
- Um corpo ilegível ou um parâmetro de tipo errado também é 400.
- As regras de negócio lançam `ProblemException` (um VIN ruim é `ProblemException.invalid("vin" to "A VIN has 17 letters and digits, with no I, O or Q.")`).
- Uma chave única que o banco recusa vira **409**, e uma chave estrangeira ou check vira 400 com o nome da constraint, então uma regra do schema chega ao cliente como um problem limpo e não como 500.
- Os filtros de segurança, que rodam antes de qualquer controller, escrevem o mesmo corpo de problem para 401 e 403.

O bloqueio de conta acrescenta dados ao problem, como o contrato pede: `attemptsLeft` em senha errada e `lockedUntil` em conta bloqueada.

**Concorrência otimista.**

Toda linha tem uma `version`, e o `Documents.put` faz a checagem parte do próprio `update`, então duas requisições que leram a mesma versão não podem vencer as duas. O update soma 1 à `version` e só casa quando a versão guardada é igual à enviada; quando nenhuma linha é atualizada, a resposta é `412 stale_version`.

As operações `PATCH` leem o `If-Match` e respondem com um `ETag`.

Nem toda escrita carrega versão: por exemplo, `assignTask` não tem.

#### Autenticação, papéis e o que é seed

**Real.** O `identity` assina tokens de acesso com **RS256**, 900 segundos de vida, com as claims `sub`, `name`, `kind` (escritório ou manobrista), `role`, `yardId` e `sid` (a sessão).

A chave RSA é gerada uma vez e guardada no banco (`SigningKeyConfig`), e a metade pública é servida em `/.well-known/jwks.json`.

As senhas usam hash **BCrypt**.

Os refresh tokens têm 32 bytes aleatórios; só o hash SHA-256 é guardado, e eles **rotacionam**: um refresh token funciona uma vez e a resposta traz o próximo.

O sign-out revoga a sessão, e "sair das outras sessões" revoga todas as sessões do usuário menos a atual.

O bloqueio é real: as configurações de segurança do pátio dão as tentativas (padrão 5) e os minutos (padrão 15); uma senha errada responde `401 invalid_credentials` com `attemptsLeft`, e a última responde `423 account_locked` com `lockedUntil`.

Toda tentativa de login, boa ou ruim, vai para o histórico de logins.

**Os papéis vêm do contrato.**

O contrato descreve os papéis de cada operação em texto (`**Roles:** M, D.`).

O `ContractRegistry` transforma isso em dados, e um interceptor em `libs/platform` aplica a todas as requisições, com duas regras. Quando a operação lista papéis, a letra do papel de quem chama precisa estar entre eles (os papéis de leitura para um `GET`, os de escrita nos demais), a menos que quem chama seja o admin, e um manobrista nunca é permitido. E um caminho com `{yardId}` precisa ser o pátio de quem chama, a menos que seja o admin. Caso contrário, a resposta é `403 forbidden`.

As letras são M (gerente do pátio), D (despachante), V (visualizador) e A (admin).

Um visualizador pode chamar todo `GET` e nada além, o admin conta como todas as letras, e o manobrista não tem letra, então um token de manobrista é recusado em toda operação do escritório.

As operações públicas (`security: []`) são abertas na cadeia de segurança lendo o mesmo registry.

O WebSocket é o único caminho que pode carregar o token como `?access_token=`, porque um navegador não consegue definir header em um socket.

**Seed ou simplificado.**

Toda pessoa do seed tem a mesma senha de desenvolvimento (`yardpilot-dev`).

O seed cria cinco usuários do escritório (a gerente R. Patel, o despachante Lee Park, o visualizador C. Wu, que está "convidado", o visualizador S. Grant e o admin Avery Stone, que pode abrir qualquer pátio) e os manobristas do cenário dos mocks, incluindo `por_10418` Jordan Miles, que entra com o Employee ID `10418`.

**O SSO é simulado.**

O `officeSsoStart` acha o domínio ligado nas configurações de segurança, mas o callback não confere assinatura SAML: a "assertion" é o base64 de um e-mail, e quem enviar um entra.

O código diz isso em um comentário.

Serve para testar o fluxo e seria um buraco em produção.

Além disso, a checagem de papel só olha caminhos com `{yardId}`: um recurso endereçado pelo próprio id, como `/v1/tasks/{taskId}`, não é comparado com o pátio de quem chama (o seed tem um pátio só, então nada mostra isso ainda).

### Os dados com que os serviços começam

Cada serviço tem um `Seed` que roda na inicialização quando `yardpilot.seed.enabled` está ligado e as tabelas estão vazias.

O seed lê **as mesmas respostas de mock que os clientes usam** (`backend/api/mocks/responses`, empacotadas no jar), então o painel e o app veem o cenário dos mocks na API real: o pátio **Orlando · Longwood** (`yrd_0412`), mapa versão 214, **924 veículos, 49 tarefas, 10 alertas, 9 manobristas com celulares, 7 zonas e 1.200 vagas**.

Os mocks são datados de 2026-12-10; o `Mocks` desloca todo date-time pelo número de dias inteiros entre aquele dia e hoje, mantendo a hora do dia, então "vence hoje" é hoje no dia em que o banco recebe o seed.

É também por isso que o dado é um cenário e não uma simulação: ele fica parado até alguém escrever nele.

### O serviço operations em detalhe

O `operations` é o maior serviço (52 operações), então os fluxos interessantes estão aqui.

#### Check-in, o lote de sync e a idempotência

Todas as escritas do app passam por um endpoint, `POST /v1/sync/changes`: um lote de mudanças tipadas que o celular salvou antes, cada uma com um `clientChangeId` (um UUID) e a hora em que aconteceu.

O `AppSyncController` aceita no máximo 100 mudanças e dá **a cada mudança o seu resultado**, então uma mudança ruim nunca derruba o lote.

O `Sync.apply` primeiro procura o `clientChangeId` em um store de resultados, e uma repetição devolve o primeiro resultado sem aplicar a mudança de novo. Uma mudança que quebra uma regra é guardada como resultado `failed`, com um código e `retryable` falso, então o resultado de toda mudança fica salvo sob o `clientChangeId` dela.

O handler conhece **12 tipos de mudança**: `check_in`, `task_started`, `task_progress`, `task_late_reason`, `vehicle_parked`, `vehicle_status_changed`, `vehicle_seen`, `photos_added`, `vehicle_rechecked_in`, `vehicle_reported_missing`, `vehicle_found_elsewhere` e `spot_taken`.

Os três relatos de campo abrem um alerta (`applied_with_alert`).

Um `check_in` cria o veículo com o código de etiqueta `YP-<vin>`, status `in_triage`, ainda sem vaga e uma linha de histórico, ou devolve o veículo que já tem aquele VIN.

O `vehicle_parked` resolve o destino (uma vaga, uma área de saída ou uma área), põe o veículo em `parked` ou `staged`, fecha a tarefa e escreve o histórico.

```mermaid
sequenceDiagram
  participant P as App do manobrista
  participant N as NGINX
  participant O as operations
  participant D as operations db
  P->>N: POST /v1/sync/changes (Bearer, 2 mudanças)
  N->>O: encaminha
  O->>O: confere o JWT
  loop cada mudança, em ordem
    O->>D: busca change-result pelo clientChangeId
    alt já aplicada
      D-->>O: primeiro resultado
    else nova
      O->>D: grava veículo, tarefa, histórico e alerta
      O->>D: salva o resultado
    end
  end
  O-->>P: 200 resultados, applied, applied_with_alert ou failed
```

Dois limites.

**O lote não é atômico**: cada escrita é uma transação pequena própria, não uma para o lote todo, o contrário da razão que a arquitetura deu para pôr o sync no `operations`.

E a regra de conflito do README (um registro que o manobrista tocou mantém os dados do celular) **não está implementada**: uma mudança simplesmente sobrescreve os campos que cita.

O `Idempotency-Key` é respeitado em algumas criações (`createTask`, `createVehicle`, `createPorter` e o convite do escritório guardam a primeira resposta sob a chave), não em toda escrita.

O `GET /v1/sync/pull` devolve as tarefas abertas do manobrista e os veículos nelas, com um cursor que é um timestamp; ainda não há delta por tempo, o conjunto aberto inteiro vai a cada vez.

#### O quadro de tarefas e a lógica de atribuição

O painel cria, edita, atribui e cancela tarefas pelo `WebTasksController` e pelas regras de `Tasks.kt`.

O `createTask` recusa um veículo removido, recusa uma segunda tarefa aberta no mesmo veículo (409), resolve o destino (`spot`, `exit_area` ou `area`) e, se um manobrista foi escolhido, confere esse manobrista.

A tarefa recebe um código (`T-1001` em diante), um prazo padrão de uma hora, e o veículo recebe um selo `open_task` e uma linha de histórico `move_requested`.

**Quem pode pegar uma tarefa** é uma checagem só: o manobrista precisa existir, estar `online` ou `idle` (senão `422 porter_offline`) e ter menos tarefas abertas que o máximo (senão `422 max_open_tasks`).

O `MAX_OPEN` é a constante 5.

O serviço `yard` tem uma configuração `maxOpenTasksPerPorter`, mas o `operations` não a lê, então mudar a configuração não muda o limite.

O `assignTask` recusa uma tarefa fechada ou já em andamento (422) e aceita um `porterId`, ou `nearest: true`, ou nenhum dos dois (o que desatribui a tarefa).

**"Mais próximo" não é o mais próximo.**

O contrato e o painel dizem "manobrista livre mais próximo", mas o `leastLoadedPorter` escolhe o manobrista online ou ocioso com **menos tarefas abertas**.

O `suggestPorters` devolve os cinco menos carregados com `distanceM: null`.

O código de distância do PostGIS existe, mas só para vagas (abaixo); ainda não é usado para manobristas.

O endpoint em lote suporta `split_evenly` (rodízio entre os manobristas escolhidos), `nearest_first` (a mesma regra do menos carregado) e `set_due`, `set_priority` e `cancel`, e informa de cada tarefa pulada o motivo (`task_closed`, `in_progress`, `porter_offline`, `max_open_tasks`).

```mermaid
sequenceDiagram
  participant W as Despachante (painel)
  participant O as operations
  participant D as operations db
  W->>O: POST /v1/yards/yrd_0412/tasks (Idempotency-Key)
  O->>D: veículo existe, sem tarefa aberta nele
  O->>O: destino, depois checkPorter
  O->>D: salva a tarefa T-10xx e atualiza selo e histórico do veículo
  O-->>W: 201 tarefa (pending ou assigned)
  W->>O: POST /v1/tasks/{id}/assign {nearest: true}
  O->>D: lê os manobristas online ou ociosos
  O->>O: escolhe o de menos tarefas abertas, 422 se offline ou com 5
  O->>D: salva assignee, status assigned, assignedAt
  O-->>W: 200 tarefa
```

#### Vagas, ocupação e PostGIS

O `operations` guarda sua própria cópia das zonas e vagas do pátio como **geometria PostGIS** (`zone.geom`, `spot.geom` e `spot.center`, SRID 4326), carregada pelo `Geo.replaceMap` a partir do pacote de mapa publicado; um índice GiST cobre as zonas e os centros das vagas.

O PostGIS responde a três perguntas no código:

1. **Em que zona o manobrista está?**

   No heartbeat, a última posição é conferida com `st_covers`, e a resposta é guardada como `lastZone`, ou nula quando o ponto está fora de toda zona.

2. **Qual vaga livre está mais perto de uma área de saída?**

   O `suggestSpot` pega as vagas livres, ordena com o operador de distância que usa índice e mede a distância real em metros no tipo geography.

O primeiro resultado é a sugestão e os três seguintes são as alternativas, com um motivo como "Closest free spot to <exit area>: <n> m away.".

Sem área de saída, a sugestão é a vaga livre da zona com mais espaço.
3. **Duas zonas se sobrepõem, e uma fileira está dentro da sua zona?**

   Isso está na validação de mapa do serviço `yard` (abaixo).

**A ocupação é seed.**

`getOccupancy`, `getZoneDetail`, `getRowSpots` e a lista de vagas livres leem documentos carregados dos mocks, com apenas o `computedAt` atualizado.

Estacionar um carro por uma mudança de sync não os altera, então os números de ocupação são um retrato, não uma contagem.

A lista de vagas livres que o `suggestSpot` lê é o mesmo retrato.

#### Alertas

O escritório lê alertas agrupados em relatos de campo, tarefas atrasadas, sync e pátio, com contadores.

A resolução está implementada: `resolveAlert` fecha um alerta de revisão, `markVehicleFound` confere se a vaga escolhida está livre, move o veículo para `parked`, escreve o histórico, retoma a tarefa e fecha o alerta, e `resolveVinDuplicate` resolve um VIN duplicado.

O que cria alertas é limitado: só os três relatos de campo no handler de sync abrem um, e eles **copiam um alerta existente do mesmo tipo como modelo**.

Alertas de atraso, de celular offline ou de zona cheia existem só no seed, porque não há timer nem regra que os levante.

O `askPorterToCheck` monta a mensagem e o destinatário mas não envia nada: não há push.

### Os outros serviços

**`identity`** (36 operações) é o serviço mais completo.

Além dos fluxos acima, implementa o perfil e as preferências de colunas, as preferências de notificação, a equipe (convidar com chave de idempotência, editar com `If-Match`, remover com prévia do impacto, restaurar em até 30 dias, resetar a senha com uma senha temporária de 12 caracteres e `mustChangePassword`), as configurações de segurança, o histórico de logins e o pedido público à central de ajuda.

Ele também é dono da `signing-key` e das sessões de refresh.

**`yard`** (28 operações) é dono do mapa e do **editor de mapa**.

O painel cria um rascunho por pátio a partir da versão publicada, edita peça por peça (zonas, fileiras, áreas de saída, áreas, ruas, obstáculos, portões, contorno), pede uma validação e um diff, e publica.

O código de uma zona é feito a partir do nome e mantido único no pátio (`EAS` ocupado vira `EA2`), e as vagas de uma zona são numeradas linearmente pelas fileiras.

A validação acha letras e códigos duplicados, zonas vazias, menos vagas que carros estacionados, números de vaga repetidos, zona fora do contorno, fileira que sai da zona e **zonas sobrepostas**, que pergunta ao PostGIS com `st_intersection` e `st_covers` em geometria válida.

A publicação é uma transação só. Ela é recusada como desatualizada quando o rascunho não parte da versão atual, e com `422 map_invalid` quando a validação tem erros. Fora isso, grava o pacote, a versão e o rollout, atualiza o `currentMapVersion` do pátio, escreve um evento de outbox `map.published` e apaga o rascunho.

```mermaid
sequenceDiagram
  participant W as Gerente (painel)
  participant Y as yard
  participant D as yard db
  W->>Y: POST /maps/draft/validate
  Y->>D: PostGIS, checagens de sobreposição e contenção
  Y-->>W: válido, ou uma lista de problemas
  W->>Y: POST /maps/draft/publish (basedOnVersion 214)
  Y->>Y: valida de novo, 412 se a base é antiga
  Note over Y,D: uma transação
  Y->>D: pacote, versão, rollout, pátio e evento outbox map.published
  Y->>D: apaga o rascunho
  Y-->>W: 200 versão 215 e rollout
```

Um teste (`a publish that fails half way leaves nothing behind, not even the event`) confere a parte do tudo ou nada no banco real.

O **padrão outbox está pela metade**: o evento é escrito na mesma transação dos dados, que é a parte segura, mas **nada lê a tabela do outbox**, então o `operations` nunca fica sabendo da versão 215 e mantém as zonas com que recebeu o seed.

É o exemplo mais claro de por que o broker que falta importa.

**`notify`** (4 operações) lista e marca as notificações do usuário logado, e é dono do **canal ao vivo**, um WebSocket em `/v1/yards/{yardId}/live` mapeado antes dos controllers.

O `LiveHub` guarda, por pátio, um `seq` crescente e um buffer dos últimos 500 eventos.

Um painel que reconecta com `?since=<seq>` recebe o que perdeu, ou um evento `resync_required` quando perdeu mais do que o buffer guarda, e então recarrega por REST.

Só o escritório do mesmo pátio (ou um admin) pode escutar, a origem é conferida com a lista de CORS, e um GET comum recebe `426 Upgrade Required`.

**Nada chama `LiveHub.publish` fora dos testes**, então um painel real conecta, fica aberto e não recebe eventos.

As notificações em si são linhas de seed, uma cópia por usuário do escritório do seed, e nenhuma é criada por um evento.

**`insights`** (4 operações) devolve as três abas de KPI (pátio, tarefas, manobristas) e uma exportação CSV.

Os dados são o cenário dos mocks guardado como read models, atualizados só em `computedAt`; `range` e `zone` são aceitos e ignorados.

Ele deveria ser alimentado por eventos e não é.

### Rodando localmente

O script `scripts/run.sh` sobe o banco, o NGINX, o build e os cinco serviços. Os subcomandos `status`, `stop` e `down` mostram qual serviço responde em qual porta, param os serviços mantendo o banco, e param tudo e liberam a memória da VM.

O `run.sh` faz três passos.

Primeiro o `scripts/infra.sh up` sobe o **Colima** (uma VM Linux, 2 CPUs, 3 GB, 20 GB de disco) se ele não estiver rodando, e então o `docker compose` sobe o PostgreSQL com PostGIS e o NGINX.

Segundo, ele gera os jars com `scripts/gradle.sh bootJar` e então para o daemon do Gradle para devolver a memória.

Terceiro, sobe cada serviço como um jar simples com `java -Xmx320m -jar` e espera até dois minutos por serviço o `/actuator/health` responder `UP`.

Os serviços rodam no host e o NGINX os alcança por `host.docker.internal`, porque a rede padrão do Colima não roteia para o Mac; por isso o compose usa `network_mode: bridge` no NGINX.

O RabbitMQ está no compose atrás de um profile `messaging` e nenhum serviço o usa.

**A memória é uma restrição de projeto.**

Os documentos citam um notebook de 16 GB que travou uma vez, então os limites estão escritos (ADR 0053): o container do PostgreSQL tem 512 MB (`shared_buffers=96MB`, 60 conexões), o NGINX 64 MB, o PostGIS do Testcontainers 512 MB, o Gradle `-Xmx1g` com dois workers, a JVM de teste 512 MB com um fork, e cada serviço cerca de 300 MB.

Isso dá uns 1,5 GB para as cinco JVMs.

O `scripts/gradle.sh` também segura um lock da máquina inteira, para que dois processos pesados do Gradle não rodem juntos.

**Flyway na inicialização.**

As migrações ficam na pasta `database/` do repositório, não nos serviços.

No build, o Gradle copia `database/common/migrations` e `database/<service>/migrations` para dentro de cada jar em `db/migration`, e o Flyway as aplica quando o serviço sobe.

O `database/init/01-databases.sql` roda uma vez, quando o volume do Postgres é criado: roles, bancos e a extensão PostGIS, que um usuário comum não pode criar, nos bancos que precisam dela.

Depois o seed preenche um banco vazio.

**O que o painel consegue fazer contra ele** (conferido nos testes, não em uma sessão gravada do painel): entrar como qualquer usuário do escritório do seed com `yardpilot-dev`; listar, filtrar, buscar e exportar os 924 veículos; adicionar um veículo (um VIN repetido é `409 vin_in_yard`); criar, editar, atribuir, editar em lote e cancelar tarefas; ler e resolver alertas; gerenciar manobristas e a equipe; editar as configurações; criar rascunho, validar, comparar e publicar um mapa como versão 215; ler as abas de insights; e abrir o socket ao vivo, que fica em silêncio.

### Testes

Os testes são **testes de integração em um banco real**.

O `libs/test-support` sobe um container PostGIS da **mesma imagem** do `compose.yaml` (uma imagem PostGIS, com limite de 512 MB) e conecta o serviço a ele com `@ServiceConnection`, então nenhuma URL é escrita em teste.

Um teste de serviço é um `@SpringBootTest` com `MockMvc`: o Flyway roda todas as migrações, o seed carrega o cenário, e as requisições passam pela cadeia de segurança real com tokens feitos pelo `TestJwt` (uma chave RSA descartável; os serviços sob teste a aceitam em vez de chamar o `identity`).

| Serviço | Testes | O que cobrem |
|---|---|---|
| `identity` | 24 | Login e a contagem regressiva do bloqueio, rotação do refresh, sign-out, corpo de problem do 401, papéis (visualizador não edita, versão velha recusada), idempotência do convite, fluxo de SSO, CORS, central de ajuda, o banco recusando dado ruim |
| `yard` | 15 | O mapa, a validação que acha a sobreposição real do cenário, publicação recusada com 422, base velha, zona com carros não pode ser apagada, códigos e numeração de zona, um rascunho limpo publicado como 215, uma publicação tudo ou nada |
| `operations` | 24 | Veículos e filtros, regras de VIN, o ciclo da tarefa, ações em lote, alertas, manobristas, dispositivos e heartbeat, sync aplicado uma vez com repetição, exportações, PostGIS (7 zonas, 1.200 vagas, polígonos válidos, toda vaga dentro da sua zona), a zona de um heartbeat, a vaga livre mais próxima com a distância que o PostGIS calcula |
| `notify` | 8 | Notificações, um `seq` crescente, reconexão com `since` e `resync_required`, recusa de requisição comum, de outro pátio e de um manobrista, origens |
| `insights` | 6 | As três abas, CSV, outro pátio recusado, sem token recusado |

São **77 funções de teste** (24 + 15 + 24 + 8 + 6); os últimos resultados salvos na pasta de build mostram 77 testes, nenhum falhou nem foi pulado.

Outros documentos dizem 75 e 78; o código e os resultados salvos dizem 77, e não foram executados de novo para este texto.

Todo serviço tem ainda dois **testes de schema**: a antiga tabela compartilhada `document` sumiu, e **nenhuma tabela fica solta**, ou seja, cada uma tem uma chave estrangeira entrando ou saindo, exceto a infraestrutura (`flyway_schema_history`, as tabelas do outbox, `spatial_ref_sys`).

Vários testes pedem ao banco para quebrar uma regra de propósito (uma tarefa sem veículo, um VIN repetido, um status que não existe) e conferem que ele recusa.

O GitHub Actions (`ci-backend.yml`) roda na JVM: os mocks devem bater com o contrato, o `nginx.conf` deve bater com o que o `gen_nginx.py` escreve, e então o `gradle build` com os testes.

### O que é simplificado, seed ou falta

| Área | Estado |
|---|---|
| Serviços conversando entre si | Só a busca do JWKS. Nenhuma chamada HTTP, nenhum evento, nenhum cliente RabbitMQ. O broker está no compose atrás de um profile |
| Outbox | Escrito na mesma transação dos dados (a publicação do `yard`), mas nenhum relay o lê |
| Canal ao vivo | O `LiveHub` é real e testado, mas nada publica nele |
| Notificações push | Nenhuma. "Pedir ao manobrista" e "tarefa atribuída" não enviam nada, e o app ainda não tem FCM |
| Fotos e object storage | O `createUpload` devolve uma URL inventada de `localhost:9000`; nenhum storage roda, e o servidor nunca vê uma foto |
| Decodificação de VIN | A NHTSA vPIC não é chamada. O ano vem do décimo caractere do VIN, e marca e modelo vêm de um carro que já está no pátio, ou são `Unknown` |
| Etiqueta do VIN | Um SVG com o código da etiqueta e o VIN como texto; o QR code e o código de barras não são desenhados |
| Ocupação e detalhe da zona | Retratos do seed, não recalculados quando um carro é estacionado |
| Manobrista mais próximo | O manobrista menos carregado, não o mais perto por distância |
| Alertas | Criados só por três tipos de mudança de sync; sem regra para atraso, offline ou zona cheia |
| Sync | Não atômico como lote; a regra de conflito do README não está implementada |
| Insights | Read models de seed |
| SSO | Simulado: a assertion é um e-mail em base64 |
| Pátio único | `yrd_0412` está escrito em vários lugares do `operations` (sync, dispositivos, alertas), então um segundo pátio exigiria trabalho ali |
| Deploy | Sem Dockerfile, sem imagem e sem configuração de produção; roda em um notebook |
| Ligação com os clientes | O app e o painel não rodaram de ponta a ponta contra ele em uma sessão gravada |

**Evolução planejada**, de `docs/architecture.md` e dos ADRs, nada disso construído: RabbitMQ com um relay para o outbox e consumidores idempotentes, para que `notify` e `insights` sejam alimentados por eventos e o `operations` saiba de mapas novos; object storage (MinIO local, S3 depois) com URLs de upload assinadas; push por FCM e APNs; a decodificação real de VIN; uma sessão por cookie HttpOnly para o painel (ADR 0048); observabilidade com Micrometer e OpenTelemetry; imagens Docker, um cluster Kubernetes local e a AWS (EKS, RDS, S3) depois, criada e destruída com Terraform.

### Decisões e trade-offs

- **Contrato primeiro, servidor por último.** Os clientes foram feitos contra mocks e o servidor foi gerado do mesmo arquivo OpenAPI, então uma mudança de contrato quebra o build e o CI mantém os mocks e o roteamento honestos. O preço é que o servidor foi provado só pelos próprios testes e os clientes só por mocks: a junção entre eles é a prova que falta.
- **Cinco serviços em vez de um.** Segue o estudo de arquitetura e dá bancos, portas e roles separados. Custa cinco JVMs, um arquivo de roteamento gerado e uma cola que ainda não existe: hoje o dado que os serviços compartilham já divergiu (a cópia do mapa no `operations`, o limite de manobrista no `yard`). Um monolito modular com cinco pacotes teria dado a regra de uma transação de graça. O veredito do próprio projeto sobre essa escolha é "discutível".
- **Documentos mais colunas reais.** Os recursos são guardados como JSON no formato do contrato, com os campos que importam copiados para colunas e restringidos pelo banco. Isso fez as 124 operações rápidas de implementar e manteve o JSON igual ao contrato, ao custo de entidades tipadas: os serviços passam maps de um lado para o outro e filtram em memória. O ADR saiu de uma tabela única `document` para uma tabela por coleção, com chaves estrangeiras e testes que falham se uma tabela não tem relação.
- **Papéis do contrato, em um lugar só.** Mudar um papel é mudar o contrato, e nenhum controller consegue esquecer uma checagem. O limite é que a checagem de pátio só enxerga `{yardId}` no caminho.
- **Seed a partir dos mocks.** O painel e o app veem o mesmo cenário na API real, com datas movidas para hoje. Isso facilita a demonstração e facilita confundir um retrato com um cálculo, e por isso esta seção lista toda resposta que é seed.
- **Testes na imagem real.** O Testcontainers no mesmo PostGIS do compose pega o que um banco em memória esconderia (índices únicos parciais, índices GiST, `st_covers`). O custo é o Docker em toda execução de teste, o que em um notebook de 16 GB significa um processo Gradle por vez.

## Modelo de dados e contrato da API

O YardPilot foi construído com o contrato primeiro: a API é descrita em um único arquivo OpenAPI, o banco em migrações SQL numeradas, e todo o resto (mocks, cliente Angular, interfaces Kotlin) é derivado dessas duas fontes. Esta parte cobre as duas. Um aviso logo de início: o banco e as 124 operações existem e têm testes de integração em um PostGIS de verdade, mas o app do celular e o painel ainda não chamam essas operações por padrão (rodam em mocks), e os serviços ainda não trocam eventos entre si.

### O banco: cinco bancos em um servidor

Um servidor PostgreSQL com PostGIS guarda **cinco bancos**, um por serviço do backend, cada um com seu próprio papel de login. O script `database/init/01-databases.sql` roda uma vez, quando o volume é criado, cria os cinco papéis e bancos e revoga `connect` de `public`, então um serviço nem consegue abrir o banco de outro.

| Banco | Serviço dono | O que guarda | PostGIS |
|---|---|---|---|
| `identity` | identity | contas (usuários do escritório e manobristas), pátios que a pessoa pode abrir, sessões de refresh (só o hash), configurações de segurança, histórico de logins, preferências, termos aceitos, ajuda, feedback, pedidos de suporte, a chave RSA `signing_key` | não |
| `yard` | yard | o pátio, pacotes de mapa publicados e seu histórico, o rascunho do mapa (um por pátio), contadores de rollout, configurações do pátio e de tarefas e alertas | extensão habilitada |
| `operations` | operations | veículos, tarefas, alertas, manobristas, dispositivos, resultados das mudanças do celular, chaves de idempotência, zonas e vagas como geometria, e os read models (ocupação, visão geral) | **usado** |
| `notify` | notify | destinatários e notificações | não |
| `insights` | insights | os números das três abas de Insights (pátio, tarefas, manobristas) | não |

Por que separar: a arquitetura dá a cada serviço seus próprios dados, então nenhum serviço lê as tabelas de outro, e uma chave estrangeira nunca atravessa um banco. O preço é real e aparece no esquema: `operations` guarda uma tabela `yard` própria (copiada do serviço `yard`), `notify` guarda uma tabela `recipient` em vez de apontar para `identity.account`, e `insights` guarda seu próprio `yard`. O manobrista em `operations` e a conta em `identity` deveriam ser ligados por eventos, não por chave; hoje nenhum evento é trocado.

```mermaid
flowchart TB
  subgraph PG["PostgreSQL + PostGIS :5432"]
    DI[("identity")]
    DY[("yard")]
    DO[("operations")]
    DN[("notify")]
    DX[("insights")]
  end
  INIT["init/01-databases.sql"] -->|"uma vez, como postgres"| PG
  MIG["database/service/migrations"] -->|"Flyway ao iniciar o serviço"| PG
  CHK["check_database.py"] -->|"lint, immutable, apply"| MIG
  ER["er_diagram.py"] -->|"lê o catálogo"| PNG["diagrams/*.png"]
```

### Migrações com Flyway

As migrações ficam em `database/<service>/migrations/` mais `database/common/migrations/`, que todo serviço aplica. O build Gradle de cada serviço copia `common` e a própria pasta para dentro do jar e o Flyway aplica o que é novo ao iniciar; os testes aplicam os mesmos arquivos em um PostGIS iniciado pelo Testcontainers. São 22 arquivos no total.

| Número | O que é |
|---|---|
| `V1` | `outbox_event` e `processed_event`, idênticas em todos os bancos |
| `V2` | `create extension if not exists postgis` (só yard e operations; o script de init já criou como superusuário) |
| `V3`, `V4` | a antiga tabela compartilhada `document` (um documento JSON por linha) e sua remoção |
| `V10` | as tabelas relacionais do serviço, com chaves, constraints e índices (ADR-0066) |
| `V11` em diante | por serviço: identity `V11` termos aceitos, `V12` chaves estrangeiras, `V13` pedidos de suporte; operations `V11` tabelas de listas, `V12` zonas e vagas em PostGIS, `V13` chaves estrangeiras; notify `V11` recipient; insights `V11` yard; yard não tem |

A regra é numerar por faixa: common usa `V3` a `V9`, e cada serviço começa suas tabelas em `V10`, então os números nunca colidem. Uma migração que já rodou nunca é editada, porque o Flyway guarda um checksum e se recusa a iniciar; mudar é criar um novo `V<n>`.

#### O outbox, mesmo sem nada publicando ainda

Todo banco tem o par de tabelas do outbox transacional, gravado na mesma transação dos dados, para que um relay possa depois enviar os eventos a um broker (ADR-0054). Em cada banco, a `outbox_event` tem `id`, `aggregate_type`, `aggregate_id`, `event_type`, `payload` (JSON), `created_at` e `published_at`, que fica nulo até um relay enviar o evento, com um índice nas linhas ainda não publicadas. A `processed_event` tem `event_id` e `processed_at`, para que um consumidor ignore um evento que já tratou.

O README do backend diz que o outbox ainda não tem relay e que nada é publicado no canal ao vivo. As tabelas e a tabela do consumidor idempotente estão prontas; o relay não foi construído.

### Convenções do esquema

Vêm das migrações V10 e da ADR-0066 (e de sua antecessora, a ADR-0056, que guardava cada recurso como um documento JSON em uma única tabela).

| Convenção | O que as migrações fazem |
|---|---|
| Ids | chaves primárias `text` que são os próprios ids do contrato com um prefixo legível (`veh_48213`, `tsk_1032`, `por_10418`, `spt_C79`, `zn_C`, `yrd_0412`); o outbox usa `uuid` |
| Linhas híbridas | toda tabela de recurso tem `id`, uma coluna de escopo (`yard_id`; `user_id` em notify), `data jsonb` com o recurso inteiro no formato do contrato, `version bigint default 1` e `updated_at timestamptz default now()`, mais colunas reais para o que o banco garante ou filtra |
| Colunas copiadas do JSON | um `TableSpec` em Kotlin por serviço lista as colunas e o caminho do JSON de onde cada uma vem; `Documents.put` grava a linha e as colunas em um único comando. Uma coluna também está em `data`, então um `update` escrito à mão as dessincroniza (o README avisa) |
| Bloqueio otimista | `version` cresce a cada escrita; um `PATCH` com `If-Match` compara e uma gravação desatualizada vira `412 stale_version` |
| Datas e horas | sempre `timestamptz`; a API fala UTC e o fuso do pátio vem das configurações |
| Enums | colunas `text` com `check (... in (...))`, não tipos enum do PostgreSQL, então acrescentar um valor é uma migração de uma linha |
| Exclusão lógica | por status ou data, sem apagar: `vehicle.status = 'removed'`, `account.removed_at`; a unicidade ignora os removidos por meio de índices parciais |
| Auditoria | `created_at`, `completed_at`, `resolved_at`, `by_id` nas linhas de histórico, e tabelas filhas `history_entry`, `task_activity`, `alert_timeline` (uma linha por evento, com `position`); `sign_in_entry` registra cada tentativa de login |
| Tabelas filhas | listas que vale consultar viram linhas (`vehicle_damage`, `account_yard`, `account_legal`) com `on delete cascade`, refeitas a partir do JSON a cada escrita |
| Regras no banco | índices únicos e únicos parciais, checks e chaves estrangeiras (o arquivo do ERD conta 59 nos cinco bancos) |

Regras que o próprio banco recusa, tiradas das migrações:

- Um e-mail é usado uma vez, ignorando maiúsculas, entre contas que não foram removidas (`identity`, `V10`).
- Um Employee ID é usado uma vez por pátio (`identity`, `V10`).
- Um VIN é usado uma vez por pátio entre veículos que não foram removidos (`operations`, `V10`).
- As listas de tarefas por responsável têm um índice para os estados abertos `pending`, `assigned` e `in_progress`.

Uma `account` também tem dois checks de tabela (`office_has_email`, `porter_has_employee_id`) e os contadores de bloqueio (`failed_attempts`, `locked_until`) que ficam privados no identity. Como o formato das respostas vem do contrato, os testes de integração mapeiam uma chave duplicada para `409 validation_failed` e uma violação de chave estrangeira, check ou not-null para `400 validation_failed`.

### PostGIS: zonas e vagas como geometria

Só `yard` e `operations` habilitam o PostGIS. Em `operations`, a migração `V12__zones_and_spots.sql` torna o desenho do pátio consultável (ADR-0067):

| Tabela | Colunas | Regras |
|---|---|---|
| `zone` | `id`, `yard_id`, `letter`, `code`, `name`, `geom` (um polígono, SRID 4326) | `letter` e `code` únicos por pátio; um índice GiST em `geom` |
| `spot` | `id`, `zone_id` (apagada junto com a zona), `row_number`, `number`, `code`, `geom` (um polígono), `center` (um ponto) | fileira e número de pelo menos 1; `number` único por zona; um índice GiST em `center` |

As coordenadas são `[longitude, latitude]` em SRID 4326, a ordem do PostGIS e dos polígonos do contrato. A classe `Geo.kt` do serviço operations tem quatro métodos, e o seed carrega o mapa publicado (versão 214) nessas tabelas por `replaceMap`:

| Método | Ideia do SQL | Quem usa |
|---|---|---|
| `replaceMap` | apaga as zonas do pátio e insere zonas com `st_geomfromtext(..., 4326)` e vagas com `st_centroid` como `center` | `Seed.kt` |
| `zoneAt` | `st_covers(geom, st_setsrid(st_makepoint(lng, lat), 4326))` em `zone` | o heartbeat do dispositivo, para preencher `lastZone` do celular |
| `nearest` | `order by center <-> ponto limit n`, com `st_distance(center::geography, ponto::geography)` para os metros | `suggestSpot` em `SharedVehiclesController`: as 4 vagas livres mais próximas da área de saída de destino (sem área de saída, usa as zonas menos cheias) |
| `facts` | junta `spot` e `zone` para remontar um `SpotRef` (zona, fileira, número, código) | respostas que levam uma vaga |

O operador `<->` é o que um índice GiST consegue atender, e por isso `spot.center` é um `Point` com índice próprio e a distância em metros só é calculada para as linhas que sobraram. Um limite dito no README: zonas e vagas são preenchidas pelo seed, e uma versão recém-publicada só chega a elas quando os serviços passarem a trocar eventos.

O id da vaga é `spt_` mais a letra da zona e o número, e o número é **linear na zona** (a fileira 1 fica com 1..n, a fileira 2 continua), decisão da ADR-0041. O código visível é `<código da zona>-<número>`, em que o código da zona são as três primeiras letras e dígitos do nome (`North Lot` vira `NOR`, uma vaga `NOR-27`).

### O verificador: `check_database.py`

Um script Python (187 linhas, só biblioteca padrão) roda as mesmas verificações localmente e no workflow `.github/workflows/ci-database.yml`, que também roda os testes do próprio script (`test_check_database.py`).

| Comando | O que verifica |
|---|---|
| `lint` | os nomes dos arquivos seguem `^V(\d+)__([a-z0-9]+(?:_[a-z0-9]+)*)\.sql$` (minúsculas, dois underscores); uma versão não se repete entre `common` e a pasta do serviço; `V1` (o outbox) existe em todo serviço; só arquivos `.sql` ficam em uma pasta de migrações |
| `immutable --base REF` | `git diff --name-status` contra a branch base: qualquer migração modificada, apagada, renomeada ou com tipo trocado falha ("add a new `V<n>` instead") |
| `apply --scratch` | cria bancos descartáveis `ci_<service>`, aplica todas as migrações em ordem numérica, roda as verificações de estrutura e apaga os bancos |
| `apply --init` | em um servidor novo, roda o script de init de verdade e depois conecta como o usuário de cada serviço, como os serviços fazem |

As verificações de estrutura depois do apply são três consultas ao catálogo: nenhuma tabela em `public` sem chave primária (exceto `spatial_ref_sys`), nenhuma tabela sem chave estrangeira entrando ou saindo (assim uma relação esquecida é pega) e a antiga tabela `document` não pode existir de novo. As tabelas que podem ficar soltas são uma lista explícita: `outbox_event`, `processed_event`, `spatial_ref_sys` e `signing_key` no identity. O `lint` passa na árvore atual.

### Diagramas ER

As relações abaixo vêm de `database/ERD.md` e das migrações. Toda tabela também tem `id`, `data`, `version` e `updated_at`, deixados de fora para os desenhos continuarem legíveis. O repositório também tem um PNG por banco em `database/diagrams/`, desenhado a partir do catálogo vivo por `er_diagram.py` (precisa da infraestrutura no ar e do Graphviz).

#### identity

```mermaid
erDiagram
    yard ||--o{ account : "pátio atual"
    account ||--o{ account_yard : "pode abrir"
    yard ||--o{ account_yard : "aberto por"
    account ||--o{ account_legal : aceitou
    legal ||--o{ account_legal : "é"
    account ||--o{ refresh_session : tem
    account ||--o{ sign_in_entry : "tentou entrar"
    yard ||--|| security_settings : tem
    account ||--o{ support_request : pediu
    account {
        text id PK
        text kind "office ou porter"
        text email "único, ignorando maiúsculas"
        text employee_id "único por pátio"
        text role "5 valores"
        text status "active, invited, deactivated"
        int failed_attempts
        timestamptz locked_until
        timestamptz removed_at
    }
    refresh_session {
        text token_hash "único, só o hash"
        timestamptz expires_at
        boolean revoked
    }
    security_settings {
        int session_hours "1 a 720"
        int lockout_attempts "1 a 20"
        int lockout_minutes "1 a 1440"
    }
```

Também no identity: as preferências (`prefs_inventory`, `prefs_tasks`, `notification_preferences`, com a pessoa como chave), `help_article`, `help_feedback`, `feedback`, `problem_report`, `support`, `idempotency` e a `signing_key`, que fica sozinha.

#### yard

```mermaid
erDiagram
    yard ||--o{ map_package : "pacotes publicados"
    yard ||--o{ map_version : histórico
    yard ||--o{ map_rollout : rollouts
    yard ||--o| map_draft : "no máximo um"
    yard ||--|| settings_yard : tem
    yard ||--|| settings_tasks_alerts : tem
    yard {
        text id PK
        text name
        text time_zone
        int current_map_version "pelo menos 1"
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
        int max_open_tasks_per_porter "pelo menos 1"
    }
```

#### operations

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
        text letter "única por pátio"
        text code "único por pátio"
        geometry geom "Polygon 4326, GiST"
    }
    spot {
        int row_number
        int number "único por zona"
        geometry geom "Polygon 4326"
        geometry center "Point 4326, GiST"
    }
    vehicle {
        text vin "único por pátio se não removido"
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
        text status "open ou resolved"
    }
```

Os read models (`overview`, `occupancy`, `yard_spots`, `zone_detail`, `row_spots`) são uma linha JSON cada, ligados ao pátio ou à zona com `on delete cascade`. `change_result` guarda o resultado de cada mudança do celular sob seu `clientChangeId`; `idempotency` guarda as respostas mantidas sob um `Idempotency-Key`.

#### notify e insights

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

#### Os enums que importam

| Onde | Coluna | Valores |
|---|---|---|
| `vehicle` | `status` (14) | veja a tabela do ciclo de vida em [Produto e arquitetura](#produto-e-arquitetura) |
| `task` | `status` | `pending`, `assigned`, `in_progress`, `done`, `cancelled` |
| `task` | `priority` | `normal`, `high` |
| `alert` | `type` (7) | `reported_missing`, `found_elsewhere`, `spot_taken`, `vin_duplicate`, `task_overdue`, `phone_offline_pending`, `zone_almost_full` |
| `alert` | `alert_group` | `field_reports`, `overdue_tasks`, `sync`, `yard` |
| `porter` | `status` | `online`, `offline`, `idle`, `signed_out`, `invited` |
| `change_result` | `result` | `applied`, `applied_with_alert`, `failed` |
| `account` | `role` | `porter`, `yard_manager`, `dispatcher`, `viewer`, `admin` |
| `account` | `status`, `sign_in_method` | `active`, `invited`, `deactivated`; `password`, `sso` |
| `support_request` | `topic` | `password_reset`, `account_access`, `bug`, `other` |

Os status de veículo depois de `ready_to_leave` só são definidos pelo servidor no fim de uma etapa simulada (ADR-0016): o check-in de chegada termina em `in_triage`, e o design (ADR-0016 e ADR-0017, ambas propostas) faz o servidor encerrar a etapa e criar o Move para uma vaga, mas esse job não existe.

### O contrato da API

O contrato é `backend/api/openapi.json`, **OpenAPI**, título "YardPilot API", versão **`0.2.1-proposal`** (a descrição ainda chama os caminhos de proposta). Os servidores são `https://api.yardpilot.app` (marcado como placeholder) e `http://localhost:8080`. Contei com um script que carrega o arquivo e percorre `paths`: **98 caminhos, 124 operações** (chaves `get`, `post`, `put`, `patch`, `delete`), 216 schemas em `components` e 19 tags. Pela extensão `x-clients`, cada operação diz quem a chama (`app`, `web`), e a descrição lista os papéis web permitidos (M gerente, D despachante, V visualizador, A admin).

| Grupo (tag) | Operações | Grupo (tag) | Operações |
|---|---|---|---|
| Map editor | 21 | Alerts | 6 |
| User | 12 | Auth | 6 |
| Vehicles | 12 | Security | 4 |
| Tasks | 10 | Insights | 4 |
| Operators | 10 | Settings | 4 |
| Yard & map | 8 | Devices | 3 |
| Support | 7 | Notifications | 3 |
| Team | 7 | Sync | 3 |
| Overview | 2 | Live | 1 |
| Check-in | 1 | **Total** | **124** |

#### Convenções

| Tema | O que o contrato diz |
|---|---|
| Autenticação | um único esquema, `bearerAuth` (HTTP bearer, JWT), aplicado globalmente. Sete operações o anulam e são públicas: `porterSignIn`, `officeSignIn`, `officeSsoStart`, `officeSsoCallback`, `refreshToken`, `getLegalDocument`, `createSupportRequest`. Tokens de manobrista vêm de `/v1/auth/porter/sign-in`, tokens do escritório de `/v1/auth/office/sign-in` ou do SSO. O WebSocket recebe `access_token` como parâmetro de query porque o navegador não consegue definir headers nele |
| Um pátio por usuário | o pátio vem do token; só o admin abre outros (`GET /v1/me/yards`, `PUT /v1/me/current-yard`) |
| Caminhos | base `/v1`; dados do pátio em `/v1/yards/{yardId}/...`; itens com id global também podem ser lidos por id (`/v1/tasks/{taskId}`) |
| Paginação | por cursor: parâmetros `cursor` e `limit`, resposta `{ items, nextCursor }` (`VehicleList` também traz `counts` por aba de status e `total`). Nos mocks as listas vêm inteiras com `nextCursor: null` e o cliente filtra |
| Filtros e ordenação | `q`, `status`, `statusGroup`, `zone`, `minDays`, `checkedInFrom/To`, `checkedInBy` (um id de manobrista ou `me`), `keys`, `hasOpenTask`, `sort` e `order`; só `listVehicles` tem 14 parâmetros de query desse tipo |
| Erros | `application/problem+json` (RFC 9457) com um `code` estável em que as telas se baseiam: `max_open_tasks`, `porter_offline`, `no_published_map`, `invalid_credentials` (com `attemptsLeft`), `account_locked` (com `lockedUntil`), `sso_required`, `sso_not_linked`, `session_expired`, `vin_in_yard` (com `existingVehicle`), `employee_id_taken`, `map_invalid` (com `problems`), `forbidden_role`, `stale_version`, `validation_failed` (com `fields`), `not_found`, `unauthorized`, `sso_managed`. `errorRef` é uma referência para mostrar ao usuário |
| Idempotência | as criações da web (`createTask`, `createVehicle`, `createPorter`, `inviteOfficeUser`) aceitam um header opcional `Idempotency-Key`; o celular usa um UUID `clientChangeId` por mudança |
| Conflitos de edição | 7 das 8 operações `PATCH` exigem `If-Match` com o ETag do último `GET`; `412` se alguém salvou antes |
| Datas e horas | ISO 8601 em UTC (`date-time`); cada mudança do celular traz `occurredAt`, e o servidor acrescenta `receivedAt` |
| Ids | strings opacas com prefixo: `veh_`, `tsk_`, `por_`, `usr_`, `spt_`, `zn_`, `yrd_`, `dev_`, `alr_`, `upl_`, `ara_`, `gt_`; os códigos humanos são campos à parte (`T-1032`, `NOR-27`, `stockNumber`) |
| Canal ao vivo | `GET /v1/yards/{yardId}/live` é um WebSocket; o OpenAPI não descreve frames, então um schema `LiveEvent` os documenta: `seq` (crescente por pátio, reconecta com `since`), `type` (17 valores como `task.updated`, `occupancy.zone`, `resync_required`), `at`, `data` |

#### Sete schemas, resumidos

**Vehicle** (`VehicleSummary` tem o mesmo formato nas listas; 31 chaves obrigatórias, aqui as principais):

| Campo | Tipo | Notas |
|---|---|---|
| `id`, `vin`, `stockNumber`, `tagCode` | string | `tagCode` é `YP-<vin>`, o que o QR code da etiqueta deve codificar |
| `year`, `make`, `model`, `trim`, `color`, `plate`, `mileage` | variados, vários anuláveis | |
| `status` | enum de 14 | veja a tabela acima |
| `location` | `SpotRef` ou null | última vaga registrada, mantida enquanto `missing`, null enquanto `staged` |
| `exitArea`, `area`, `reservedSpot` | objetos ou null | preenchidos quando em área de saída, em uma área, ou quando há vaga guardada para o retorno do carro |
| `keys` | `Keys` | `box`, `hook`, `set`, `inBox`, e `location` opcional (`box`, `with_vehicle`, `with_porter`) |
| `checkedInAt`, `daysOnLot`, `lastMovedAt`, `lastMovedBy`, `lastSeen`, `parkedAt`, `parkedBy`, `checkedInBy` | campos de auditoria | `PersonRef` tem `id`, `name` e `source` (`app`, `office`, `system`) |
| `badges`, `damages`, `openTask`, `photoCount`, `notes` | | `openTask` é um `TaskSummary` |

**SpotRef** e **Zone**. Um `SpotRef` tem `spotId`, `zone` (a letra), `zoneName`, `row`, `spot` e `code` (por exemplo `EAS-79`).

`Zone` tem `id`, `letter`, `code` (3 primeiros caracteres do nome, único por pátio), `name`, `polygon` (anel fechado de pontos `[lng, lat]`) e `rows` (`RowLayout`, com as vagas e seus quatro `corners`).

**Task** (`code`, `type` sempre `move` por enquanto, `status`, `priority`, `vehicle` como `VehicleMini`, `from` como `SpotRef` ou null, `to` como `TaskDestination`, `dueAt`, `overdue`, `minutesLate`, `assignee`, `reason`, `fieldReport`, `activity`):

| Campo | Valores |
|---|---|
| `status` | `pending`, `assigned`, `in_progress`, `done`, `cancelled` |
| `reason` | a lista da seção "Uma tarefa, de ponta a ponta" (o escritório só pode escolher alguns; o servidor define os demais nas movimentações que cria) |
| `to.kind` | `spot`, `exit_area`, `area`, um `oneOf` com discriminador |

**Alert** (`type`, `group`, `status`, `openedAt`, `vehicle`, `task`, `reportedBy`, `note`, `timeline`, `resolvedAt`, `resolution`) leva `details`, um `oneOf` de sete formatos discriminados por `kind`, igual ao tipo do alerta (por exemplo `AlertDetails_VinDuplicate` tem `existing` e `newScan`).

**Porter** (`employeeId`, `firstName`, `lastName`, `displayName`, `mobile`, `shift`, `startsOn`, `usualArea`, `permissions`, `status`, `active`, `tasksDoneTotal`) e **Me** (`kind` `porter` ou `office`, `role`, `permissions`, `monthActivity`, `currentYardId`, `yards`, `acceptedLegal`).

**Problem** (o corpo de erro, mostrado inteiro nos exemplos abaixo).

**SyncRequest** e suas mudanças (próxima seção).

#### O lote de sync e seus doze tipos de mudança

O celular escreve tudo por `POST /v1/sync/changes`, online ou offline, como uma fila FIFO. A requisição é `{ deviceId, changes[] }`; cada mudança tem um `clientChangeId` (UUID gerado no celular), um `type`, `occurredAt` e um `payload`. `Change` é um `oneOf` com discriminador `type`:

| `type` | O payload leva |
|---|---|
| `check_in` | `vin`, `decoded` (decodificação do VIN), `stockNumber`, `gateId`, `color`, `mileage`, `plate`, `keys`, quatro `photos` por ângulo (ids de upload), `damages`, `checkedInAt`, `vinDuplicateAcknowledged`, `triageAreaId` |
| `task_started`, `task_progress`, `task_late_reason` | o id da tarefa, o progresso ou o motivo do atraso |
| `vehicle_parked` | `vehicleId`, `taskId`, `destination` (vaga, área de saída ou área), `keys` opcional |
| `vehicle_status_changed`, `vehicle_seen`, `vehicle_rechecked_in` | o veículo e o que mudou |
| `vehicle_reported_missing`, `vehicle_found_elsewhere`, `spot_taken` | relatos de campo que abrem alertas |
| `photos_added` | ids de upload de um veículo |

A resposta traz um `ChangeResult` por mudança: `applied`, `applied_with_alert` (aplicada, mas algo deixou de caber, então um alerta é aberto para o escritório) ou `failed` com um `ChangeError` (`server_error`, `validation_failed`, `not_found`, `forbidden`, `conflict`) e `retryable`. O contrato diz que o servidor processa as primeiras `maxBatchSize` mudanças e nunca responde 413, mas o backend (ADR-0063) recusa um lote com mais de 100 mudanças com 400, então o celular precisa cortar os lotes em 100. A ADR-0063 também diz que o resultado de um `clientChangeId` é guardado, então uma mudança repetida devolve o primeiro resultado. Regra do contrato (ADR-0078, ainda não implementada pelo backend): se o manobrista já interagiu com um registro, o celular vence e a mudança da web é descartada; não há tela de conflito para o manobrista. `GET /v1/sync/pull?cursor=` devolve `tasks`, `vehicles`, `occupancy` e `map` com `upserted` e `removedIds`, mais `cursor` e `hasMore`.

#### Exemplos reais dos mocks

**Check-in e um lote de sync.** Não existe `POST /check-in`: um check-in é a mudança `check_in` do lote. O exemplo do `openapi.json` (e do mock `responses/uploadChanges.json`) é um lote do dispositivo `dev_jm14` com três mudanças: um `check_in` (VIN, ano, marca, modelo e versão decodificados, número de estoque, portão, cor, quilometragem, chaves, fotos, avarias, hora do check-in e área de triagem), um `vehicle_parked` (veículo, tarefa e vaga de destino) e um `vehicle_seen` (veículo e vaga). Cada mudança tem o próprio `clientChangeId` (um UUID criado no celular), o `type`, a hora em que aconteceu (`occurredAt`) e um `payload`.

A resposta mock tem `receivedAt`, um resultado por mudança (`clientChangeId`, `result`, que no exemplo é `applied`, `entityId`, `alertId`, `retryAfterSec` e `error`) e `maxBatchSize`, que é 100.

**Criar uma tarefa.** `POST /v1/yards/{yardId}/tasks`, com um header `Idempotency-Key`, papéis M e D. O corpo tem o `type` (`move`), `vehicleId`, `priority`, `dueAt`, `assigneeId`, `notes`, o `destination` (uma vaga ou uma área), o `reason` (por exemplo `rotation`) e `returnSpotId`.

A resposta `201` (`responses/createTask.json`) é a `Task` inteira, com o veículo, as duas pontas da movimentação e a atividade já escrita: o `id` e o `code` (`T-1045`), o `status` (`assigned`), a `priority`, o resumo do veículo, `from`, `to`, `dueAt`, `overdue`, o responsável e quem criou (cada um com uma `source`, `app` ou `office`) e a lista `activity` (criada, atribuída).

**Um erro.** `errors/createTask.409.json` é o corpo com código estável em que a tela se baseia: `status` 409, `code` `validation_failed`, um título ("Spot is no longer free") e `fields`, que nomeia o campo e o motivo (aqui o `destination`: a vaga foi ocupada há pouco).

### Contrato primeiro: mocks, validação e clientes gerados

O contrato é a única fonte, e quatro coisas são derivadas dele.

```mermaid
flowchart LR
  C["openapi.json"] --> B["build_mocks.py"]
  B --> M["mocks: 124 operações"]
  M --> V["validate_mocks.py"]
  C --> V
  M --> A["app: repositórios falsos"]
  M --> W["painel: interceptor de dev"]
  C --> N["ng-openapi-gen: tipos Angular"]
  C --> K["libs/contract: interfaces Kotlin"]
  K --> S["cinco serviços Spring Boot"]
```

**Construindo os mocks.** `backend/api/mocks/build_mocks.py` (cerca de 1.900 linhas, biblioteca padrão) lê o contrato e escreve tudo em `mocks/`: `responses/` (um corpo de sucesso para 113 operações, 117 arquivos com as variantes por perfil), `errors/` (288 corpos de erro como `errors/porterSignIn.401.json`), `live/events.json` (uma sequência curta de WebSocket que começa depois do `liveSeq` da visão geral) e `manifest.json`. O manifesto tem 124 entradas; 36 corpos são montados a partir de um conjunto de dados, 77 vêm do exemplo do `openapi.json` com pessoas, veículos, vagas e tarefas trocados pelos do conjunto de dados, e 11 não têm corpo. O build é determinístico e o JSON nunca é editado à mão. O `yard_plan.py` guarda ruas, fileiras, zonas e obstáculos em pixels da foto de satélite e confere o desenho sozinho (uma vaga sobre uma rua ou sobre outra vaga é apontada).

Todos os dados descrevem um único cenário: **Orlando, Longwood (`yrd_0412`), em 2026-12-10 às 15:52 UTC**, com mapa na versão 214, 7 zonas (A a G), 1.200 vagas, 924 veículos, 9 manobristas, 49 tarefas do dia e 7 alertas abertos, além de histórias nomeadas (T-1032 está atrasada, T-1040 está pausada porque um carro foi reportado como não encontrado, o alerta `alr_897` é um VIN duplicado no portão, um manobrista está offline com duas mudanças sem sincronizar). As operações de escrita devolvem o resultado do exemplo e não guardam estado.

**Validando.** `validate_mocks.py` confere cada corpo do manifesto contra o schema de resposta no `openapi.json` (com `jsonschema` quando instalado, senão um validador embutido que trata `$ref`, arrays de tipo, `const`, `enum`, `required`, `additionalProperties`, `items`, `allOf`, `anyOf` e `oneOf` com discriminador; `format` não é verificado). Depois o `check_story` confere que as respostas concordam entre si: a mesma zona tem os mesmos números em todo arquivo, as três respostas sobre vagas batem, os números das vagas são lineares por zona, o rascunho, seu diff e o mapa publicado fecham a conta, e todo papel confere. Código de saída 0 ou 1.

**Como os clientes consomem.**

- O app do celular lê os arquivos mock como assets por meio de repositórios falsos, escolhidos pelo manifesto. O `mobile/scripts/sync_mocks.sh` copia os arquivos de que precisa de `backend/api/mocks/responses` (o Flutter não empacota arquivos de fora do projeto) e um teste falha se uma cópia difere da origem. Passar para a API real é registrar outro repositório na injeção de dependência.
- O painel web tem, em desenvolvimento, um interceptor HTTP que responde cada requisição a partir do manifesto e um WebSocket falso que reproduz `live/events.json`.
- O cliente Angular é gerado, não escrito: `npm run generate:api` roda `ng-openapi-gen -c ng-openapi-gen.json` com entrada `../backend/api/openapi.json` e saída `src/app/core/api/generated`, com `services: false` (só os tipos; os serviços do próprio painel fazem as chamadas), `enumStyle: "alias"` e `skipJsonSuffix`.
- O backend gera Kotlin a partir do mesmo arquivo. `backend/libs/contract` usa o plugin Gradle do OpenAPI Generator para produzir os modelos uma vez e as interfaces em três pacotes por `x-clients`: `api.web`, `api.app` e `api.shared` (ADR-0055). Um campo renomeado no contrato quebra o build. Uma etapa de preparo faz cópias da spec que transformam discriminadores constantes em strings simples (o gerador não consegue compilá-los) e dá a cinco operações da tag "Yard & map" uma tag própria, porque uma interface gerada não pode pertencer a dois serviços (ADR-0058). O `openapi.json` nunca é editado.

Segundo o README do backend, as 124 operações estão implementadas (90 só para a web, 13 só para o app, 21 compartilhadas) por cinco serviços com 77 testes de integração em um PostGIS de verdade (o README do backend ainda diz 75). O que ainda não é real: os serviços não trocam eventos, nada chega ao canal ao vivo a partir do outbox, algumas respostas são simplificadas, e o banco de desenvolvimento é populado a partir dos mocks movidos para hoje (ADR-0065).

### O que o contrato ainda deve

O `docs/backend-contract-gaps.md` lista o que o painel precisou e o contrato ou o modelo de dados não dão, conferido contra o `openapi.json` em 2026-12-20. Tem 30 lacunas numeradas (G01 a G30) mais uma seção sobre a central de ajuda da tela de login, acrescentada em 2026-12-22 (ADR-0069, `createSupportRequest`). Cada linha diz quem precisa mudar: contrato, mocks, backend, app ou painel.

| Área | Exemplos da lista |
|---|---|
| Mapa e planta do pátio (G01 a G10, G24 a G30) | o código de vaga `<código da zona>-<número>` está no contrato, mas o backend precisa derivá-lo, garantir a unicidade e numerar as vagas ao publicar (G01); não há endpoint para presets de mapa compartilhados (G02) nem para fileiras como recursos (G04); `SpotPlace` não tem id estável (G05); não há veículo por vaga na leitura de ocupação (G06); não há "prévia no celular" (G07); obstáculos, portões e tipos de área não têm os campos que o editor desenha (G03, G26 a G30) |
| Configurações, conta, sessão (G11 a G17) | sem `officePhone` (G11), sem o evento `task_due_soon` (G12), o painel fixa 15 minutos de bloqueio em vez de ler `lockedUntil` (G13), tokens no corpo hoje e cookie `HttpOnly` planejado (G14, ADR-0048), sem endpoint de esqueci a senha (G15), sem telefone nem idioma em `Me` (G16), opções de turno inventadas (G17) |
| Veículos, tarefas, alertas (G18 a G22) | `VehicleUpdate` não tem `status` (G18), o alerta de VIN duplicado não traz o VIN (G19), `VehicleMini` não tem chaves nem status (G20), a tarefa não tem `cancelledAt` (G21), os insights não têm "moves by reason" (G22) |
| Canal ao vivo (G23) | o replay dos mocks manda um evento a cada 4 segundos; o servidor real não passou por teste de carga e as regras de `resync_required` não estão documentadas |

O mesmo arquivo também registra o impacto do código de vaga no app: cerca de 60 arquivos em `mobile/lib` e `mobile/test` ainda usam a forma antiga `C·R4·S17`, então o app não foi alterado de propósito. O `docs/backend-contract-gaps.md` diz que as cópias de mock do app diferem das do backend, mas hoje as cópias são idênticas (o teste de sync passa), então o app precisará de uma nova sincronização quando o código de vaga mudar.

### Decisões e trade-offs

| Decisão | Por quê | O que custa |
|---|---|---|
| Um único arquivo OpenAPI como fonte (ADR-0055) | mocks, tipos Angular e interfaces Kotlin não se afastam; um renome quebra um build | o contrato é grande (216 schemas) e ainda se chama proposta; um limite do gerador obrigou as cópias preparadas da spec |
| Mocks primeiro, a partir do contrato | app e painel foram construídos antes de existir qualquer backend, e os mocks são validados contra os schemas | os mocks não guardam estado, e o app mantém uma cópia própria que precisa ser sincronizada por script |
| Tabelas híbridas: colunas reais mais `data jsonb` (ADR-0066, depois da ADR-0056) | o banco recusa e-mails e VINs duplicados, status inválidos e tarefas órfãs, enquanto 124 controllers continuam devolvendo o formato do contrato | uma coluna vive duas vezes (coluna e JSON), mantidas iguais só pelo `Documents.put` |
| Cinco bancos, cinco papéis | nenhum serviço lê as tabelas de outro; o init revoga `connect` | cópias do pátio e das pessoas (`yard`, `recipient`, `porter`), e as ligações entre bancos são eventos, que ainda não estão ligados |
| `text` mais `check` em vez de tipos enum | um status novo é uma migração de uma linha | a lista fica duplicada no contrato e no SQL, então contrato e migrações precisam mudar juntos |
| PostGIS só em `yard` e `operations`, com GiST em `spot.center` | as duas perguntas espaciais reais (qual zona, vaga livre mais próxima) são respondidas pelo banco | as vagas chegam às tabelas pelo seed, ainda não por um evento de mapa publicado |
| Toda escrita do celular é um lote de sync, aplicado uma a uma e uma vez (ADR-0063) | um único caminho de código para online e offline; uma mudança que falha não bloqueia as outras | o celular precisa manter uma fila e o servidor precisa guardar o resultado de cada `clientChangeId` |
| Lint e imutabilidade das migrações no CI | uma migração que já rodou nunca pode ser reescrita; toda tabela precisa de chave e de relação | `--base` precisa do histórico do git no CI, e a lista de tabelas soltas permitidas é mantida à mão |

Alguns números no repositório não concordam entre si. As ADRs mais antigas e algumas linhas de README citam 123 operações, 1.284 veículos e 1.808 vagas, enquanto o `openapi.json` tem 124 operações e os mocks têm 924 veículos e 1.200 vagas. A ADR-0066 diz 68 tabelas; uma contagem dos `create table` nas migrações atuais dá 66 sem a tabela `document`. Este estudo de caso segue o código e os mocks, que valem mais que o texto.

## Como é construído e verificado

O YardPilot é um repositório com uma pasta por parte. Esta seção descreve como ele é construído e verificado: as regras de arquitetura de cada parte, os scripts que as verificam, os pipelines que rodam em todo pull request, os testes e como foram contados, e um status honesto do que funciona. Os fatos vêm do estado do repositório em 2026-12-22. Os workflows, scripts e configs foram lidos nos arquivos; os pipelines não foram executados.

### Um repositório, uma stack por parte

| Pasta | Stack | Pipeline |
|---|---|---|
| `mobile/` | Flutter, Bloc, Clean Architecture | CI Mobile |
| `web/` | Angular, signals, Vitest, Playwright | CI Web, CI Web E2E |
| `backend/` | Kotlin, Spring Boot, cinco serviços | CI Backend |
| `database/` | PostgreSQL + PostGIS, migrations Flyway | CI Database |
| `design/`, `docs/` | Arquivo FigCraft, Markdown | nenhum |

As regras que mais pesam:

- **Contrato primeiro.** App e web são construídos contra `backend/api/openapi.json` e seus mocks, e o backend implementa o mesmo arquivo.
- **Uma mudança, todas as partes que ela toca** (regra registrada em 2026-12-22). Uma correção no web ou no app que exige mudar a API só termina quando contrato, mocks, serviço, migration, testes, clientes gerados e docs também mudam.
- **Teste primeiro.** No web, nenhum código de produção é escrito sem um teste falhando antes (regra datada de 2026-12-20), e um teste nunca é enfraquecido para passar. O backend segue a ADR-0001 ("write the test before the code").
- **Memória primeiro** no backend: Gradle só por `bash scripts/gradle.sh`, nunca dois processos pesados juntos, porque o notebook de 16 GB travou uma vez (ADR-0039 e ADR-0053).

O app acrescenta as próprias regras de arquitetura: camadas (`domain` é Dart puro, `presentation` nunca importa `data`, features nunca importam umas às outras), Bloc para todo estado (sem Cubit, provider ou ChangeNotifier), usecases devolvem `Result<T>` e nunca lançam exceção, `fromJson` e `toJson` escritos à mão sem geração de código, e nenhum literal de texto, cor, espaçamento ou asset nos widgets.

### Convenções de commit

Os commits são `type(scope): message`, em inglês, no imperativo, com um escopo por commit.

### Verificações automáticas de arquitetura

Pequenos scripts Python, que usam só a biblioteca padrão, verificam as regras de forma mecânica. Eles saem com 0 quando está limpo, 1 quando há achados e 2 num erro de uso.

| Verificador | O que impõe | Onde roda |
|---|---|---|
| `check_layers.py` | Limites da Clean Architecture em `mobile/lib`: `domain` importa só `equatable` e `meta` e nenhum `dart:ui`; `core/` nunca importa features, exceto `core/di` (permitido em `check-layers.json` com justificativa) | CI Mobile |
| `audit_rules.py` | Nove ids de regra: `no-cubit`, `no-json-codegen`, `no-provider-changenotifier`, `no-forbidden-import` (HTTP, armazenamento, mapas e pacotes parecidos só atrás de `core/`), `no-literal-user-strings`, `no-colour-literals`, `no-spacing-literals`, `no-radius-literals`, `decimal-fields-not-double` | CI Mobile |
| `check_web_layers.py` | Uma feature nunca importa outra feature; `core` e `shared` nunca importam `features` | CI Web, `web/scripts/verify.sh` |
| `check_database.py` | `lint` (nomes `V<n>__what_it_does.sql`, número não repetido, todo serviço tem a migration do outbox), `immutable --base REF` (nenhuma migration existente editada ou apagada), `apply` (aplica todas as migrations num PostGIS novo e confere que cada tabela tem chave e relação) | CI Database |
| `build_mocks.py`, `validate_mocks.py`, `gen_nginx.py` | Os mocks e o roteamento do NGINX são gerados a partir do contrato, e os arquivos gerados precisam ser iguais aos commitados | CI Backend |

A maioria dos verificadores tem testes unitários ao lado (`test_check_layers.py`, `test_audit_rules.py`, `database/test_check_database.py` e outros). A razão desse desenho é que gente esquece e um script não: uma regra que dá para checar de forma mecânica sai da prosa para um script e depois para o CI.

### Decisões ficam escritas

91 ADRs em `docs/adr/` (0001 a 0091) registram as decisões, e `docs/open-questions.md` guarda as que ainda não foram tomadas. Algumas ADRs estão aceitas mas não foram construídas, ou são contrariadas pelo código. Das 91, 70 estão aceitas, 16 propostas e 5 substituídas.

### CI/CD: dez arquivos de workflow

O repositório principal tem dez arquivos em `.github/workflows/`: quatro pipelines, seus workflows de comentário, um pipeline Playwright e o release.

| Workflow | Gatilho | Verificações |
|---|---|---|
| `ci.yml` (CI Mobile) | pull request, push em `main` ou `homolog` | Job `checks`: `dart format`, `flutter analyze`, `flutter test --coverage`, `check_layers`, `audit_rules`, e os testes unitários dos verificadores. Jobs `secrets` (gitleaks, histórico completo) e `osv-scan` (`mobile/pubspec.lock`) |
| `ci-web.yml` (CI Web) | igual | Job `checks`: o cliente de API gerado é igual ao contrato (`npm run generate:api` e depois `git diff --exit-code`), `prettier --check`, `tsc --noEmit`, `ng test`, `check_web_layers`, build de produção com budgets. Job `osv-scan` (`package-lock.json`) |
| `ci-web-e2e.yml` (CI Web E2E) | igual | Playwright no Chromium contra o servidor de desenvolvimento na porta 4300 com os mocks, timeout de 30 minutos; screenshots de falha ficam como artefato |
| `ci-backend.yml` (CI Backend) | igual | Mocks iguais ao que o contrato gera (`build_mocks.py`, `validate_mocks.py`, depois nenhum diff), config do NGINX igual ao `gen_nginx.py`, `gradle build` em um JDK Temurin com timeout de 45 minutos, que compila e roda os testes contra um container PostGIS real. Um passo conta os testes pelo XML do JUnit |
| `ci-database.yml` (CI Database) | igual | Um service container PostGIS: `lint`, testes unitários dos verificadores, `immutable` (só em pull request, contra a base), `apply --init`, que roda `init/01-databases.sql` e todas as migrations como o usuário de cada serviço |
| `ci-comment.yml`, `ci-web-comment.yml`, `ci-backend-comment.yml`, `ci-database-comment.yml` | `workflow_run` do CI correspondente | Baixam o artefato `comment.md` e publicam um comentário fixo no pull request |
| `release.yml` | push em `homolog`, `main` ou tag `v*.*.*`; execução manual | O job `plan` escolhe a tag; `build-android` gera o APK; `release` publica um GitHub Release |

```mermaid
flowchart LR
  PR["Pull request ou push em main, homolog"] --> M["CI Mobile"]
  PR --> W["CI Web"]
  PR --> E["CI Web E2E"]
  PR --> B["CI Backend"]
  PR --> D["CI Database"]
  M --> C["Workflows de comentário"]
  W --> C
  B --> C
  D --> C
  C --> S["Comentário fixo no PR"]
  H["Push em homolog ou main"] --> R["Workflow de release"]
  R --> A["APK assinado ou debug"]
  A --> G["Pre-release ou release no GitHub"]
```

Escolhas de desenho que se repetem em todos os pipelines:

- **Todo gate roda até o fim.** Cada verificação tem `continue-on-error: true`, e um último passo falha o job se algum resultado não foi `success`. O comentário de resumo lista, assim, todos os gates, não só a primeira falha.
- **Token só de leitura para código de pull request.** O pipeline tem `permissions: contents: read` porque roda código de pull requests, inclusive de forks. O comentário é publicado por um workflow `workflow_run` separado, que roda o arquivo confiável da branch padrão e tem `pull-requests: write`.
- **Actions fixadas.** Todo `uses:` está fixado num SHA de commit. O `dependabot.yml` atualiza `pub`, `npm`, `gradle` e `github-actions` toda semana, em grupos; ele segura um salto major de TypeScript porque o build do Angular ainda não o aceita.
- **Concorrência.** Um push novo cancela a execução em andamento da mesma ref.
- **Cobertura é reportada, não é gate** (mobile): sem limite arbitrário.
- **Fluxo de release** (`docs/release-flow.md`): branches `feature/*` para `homolog` (tag de pre-release `v<version>-rc.<run>`), `homolog` para `main` (tag `v<version>`, ignorada se a tag já existe), versão lida de `mobile/pubspec.yaml`, notas cortadas da seção correspondente de `mobile/CHANGELOG.md`, APK com checksum em `SHA256SUMS.txt`. Ele é assinado com a chave do dono só se existirem quatro secrets `ANDROID_KEYSTORE_*`, senão com a chave de debug, "serve para testadores, nunca para loja". A proteção de branch não pôde ser configurada porque o GitHub recusou para repositório privado em conta gratuita, então o fluxo é uma convenção. Não há build de imagem, deploy nem release do web.

#### O repositório irmão `YardPilot-ci`

`/YardPilot-ci` é uma cópia usada para construir o CI. Está na branch `ci/homolog-release` com 801 commits (o repositório principal tem 1.396) e o último commit é de 2026-12-19. Tem só três workflows: `ci.yml` (chamado "CI", as verificações do mobile), `ci-comment.yml` e `release.yml`, além de um `dependabot.yml` com apenas parte dos ecossistemas. Mostra de onde o pipeline partiu: só mobile, com SHAs de actions mais antigos (por exemplo a action do OSV-Scanner). Web, backend, database e o pipeline Playwright foram acrescentados depois no repositório principal, com a regra no cabeçalho de cada workflow de que um pull request para `main` deve mostrar os quatro pipelines.

### Estratégia de testes nas partes

As contagens são do estado do repositório em 2026-12-22 e as suítes não foram executadas. **Como contei:** arquivos de teste com `find`, casos com um `grep` de declarações (`test(`, `testWidgets(`, `blocTest(`, `testBothThemes(` em Dart; `it(` e `test(` nos specs do painel; `@Test` em Kotlin; `def test_` em Python). Um grep conta declarações, não execuções, então testes parametrizados ou em laço rodam mais vezes do que o contado.

| Parte | Tipo | Arquivos | Casos (declarados) | Notas |
|---|---|---|---|---|
| `mobile/test/` | unitário, Bloc, widget, fluxo do app | 249 `*_test.dart` | cerca de 1.630 | Espelha `lib/`; os dois temas via `testBothThemes`; DI real com armazenamento em memória |
| `web/src/` | unitário e de componente (Vitest via `ng test`) | 165 `*.spec.ts` | cerca de 1.910 | Só a borda é stub (`Api`, `LIVE_TRANSPORT`, `BreakpointService`); lógica pura em `.ts` simples |
| `web/e2e/` | Playwright | 5 arquivos de spec | 10 declarações | Vários repetem em 1440, 768 e 390 px |
| `backend/services/*/src/test` | integração num PostGIS real | 5 | 77 | identity 24, operations 24, yard 15, notify 8, insights 6 |
| `database/` | testes unitários Python do verificador | 1 | 9 | Mais o `apply` do CI num servidor novo |
| `tool/` e as pastas dos verificadores | testes unitários Python dos verificadores | 8 | com os do database, 102 `def test_` no total | Rodam no CI Mobile |

Todas as contagens vêm do código-fonte, não da execução das suítes. O backend tem 77 testes de integração, que é também o que os resultados salvos nas pastas de build mostram (nenhum falhou); o README do backend diz 75, então está um pouco desatualizado. O app mobile tem cerca de 1.630 casos declarados em 249 arquivos e o painel cerca de 1.910 em 165 specs. As decisões por parte:

- **Mobile.** Testes unitários por camada, `bloc_test` para Bloc, testes de widget nos dois temas, helpers em `test/helpers/` (`pumpApp`, `testBothThemes`, armazenamento seguro, outbox e preferências em memória). Um teste nunca é enfraquecido para passar. Não existe pasta `integration_test/`, então não há testes automatizados em dispositivo.
- **Web.** TDD é a regra. O `e2e/layout.spec.ts` roda uma sonda de layout (`layout-probe.ts`) num navegador real que procura dois defeitos que o design nunca permite: elementos sobrepostos no mesmo plano e texto cortado, em três larguras. O `panel.spec.ts` confere que toda área abre com dados e sem erro de console, o redirecionamento do login, que nenhum token fica em cookie, o 404, o tema e o menu em folha no mobile. Specs separados conferem a fonte e o favicon.
- **Backend.** Cada serviço tem uma classe de teste de integração (`<Service>ApplicationTests`) com Testcontainers via `@ServiceConnection`, usando a mesma imagem PostGIS do `infra/compose.yaml`, limitada a 512 MB, e um helper `TestJwt` em `libs/test-support`. Os nomes dos testes dizem comportamento: "a zone that still has cars cannot be deleted", "the database refuses a second package for a version, a version of zero, a limit of zero and a yard that does not exist", "no table of the service floats alone, every one has a relation except the plumbing". O Flyway roda todas as migrations nesses testes, então o schema é verificado duas vezes: aqui e no CI Database.
- **O construtor e o validador de mocks.** Os dois scripts em `backend/api/mocks/` (`build_mocks.py` e `validate_mocks.py`) são descritos em [Modelo de dados e contrato da API](#modelo-de-dados-e-contrato-da-api); o CI refaz a validação.
- **O que nenhum teste faz.** Nenhum teste atravessa duas partes. O contrato mantém as partes alinhadas no formato, e as checagens de geração pegam deriva do cliente gerado, dos mocks e do roteamento, mas um payload do celular nunca é enviado ao servidor real num teste.

### A matriz honesta de status

Este é o status condensado do projeto. Nele, "Real" quer dizer código que faz o trabalho contra armazenamento real, "Stub" aceita tudo, "Seed" são dados carregados uma vez dos mocks e devolvidos como se fossem calculados.

| Parte | Funciona hoje | Em mock | Falta |
|---|---|---|---|
| App do celular | Telas reais de check-in, tarefas, movimentação, mapa e aba de sync; outbox local real, testado; VIN lido e validado no aparelho (a decodificação é um mock) | Todo repositório é um fake sobre arquivos de mock embutidos (24 operações com mocks embutidos); o sender do sync é um stub; o login do porter aceita qualquer ID | Refresh de token, qualquer chamada ao backend, polling ou push de tarefas |
| Painel web | Chamadas reais no modo backend para login, inventário, quadro de tarefas (criar, atribuir, cancelar, em lote), alertas, configurações, equipe, editor de mapa, help desk; 92 operações importadas por código que não é teste | Por padrão roda nos mocks; o canal ao vivo reproduz um arquivo em desenvolvimento; presets, tipos de área e parâmetros de bloco ficam no `localStorage` | Refresh de token, um publisher ao vivo para escutar, caixa de entrada de pedidos de suporte, caminho de deploy |
| Backend | As 124 operações implementadas sobre bancos PostgreSQL com seed; login com BCrypt, bloqueio e tokens; matriz de papéis vinda do contrato; endpoint de sync com repetições; consultas de vaga em PostGIS; 77 testes de integração | Ocupação, visão geral, insights, notificações e a maioria dos alertas são linhas de seed; o SSO é simulado e loga qualquer um por e-mail em base64; fotos devolvem uma URL inventada `localhost:9000`; a decodificação de VIN é emprestada | Sem push, sem publisher ao vivo, sem timers ou regras de alerta, sem object storage, sem multi-pátio (o literal `"yrd_0412"` aparece em 34 linhas fora do seed), `Idempotency-Key` honrada só em poucas criações, sync não atômico |
| Banco de dados | Cinco bancos num servidor PostGIS, um por serviço; migrations Flyway (`V10` tabelas, `V11` a `V13` por serviço); 59 chaves estrangeiras; tabelas de outbox e de eventos processados | Dados de seed carregados dos mocks na primeira subida | O outbox não tem leitor: publicar um mapa grava uma linha que ninguém consome |
| Entre as partes | Painel para serviços em leituras e escritas simples; os testes de cada parte | | Celular para servidor (todo o sync), servidor para celular (entrega de tarefa), servidor para painel ao vivo, mapa publicado até os celulares; zero testes que atravessem duas partes; deploy, TLS, backups, observabilidade |

O que uma demo pode mostrar com verdade: o painel nos mocks, o painel contra os serviços reais (a demonstração mais forte), o celular nos mocks e o servidor sozinho com seus testes. O que ela não pode mostrar: uma mudança do celular aparecendo no painel, uma tarefa chegando a um celular, um evento ao vivo de uma ação real, um mapa publicado chegando a um celular. Outros dois descompassos são apontados: o outbox do celular e o endpoint de sync do servidor discordam em ids, formato do lote, um tipo de mudança e dois payloads; e várias ADRs estão accepted mas não foram construídas.

### Lacunas do contrato e roadmap

`docs/backend-contract-gaps.md` é a lista corrente do que o painel precisou e o contrato ou o modelo de dados não deu (G01 a G30, conferidas contra o `openapi.json` em 2026-12-20). Uma linha é apagada quando o contrato a fecha. Exemplos:

| Id | Lacuna | Quem muda |
|---|---|---|
| G01 | Código de vaga `<zone code>-<number>` (NOR-27): o contrato descreve, mas o backend ainda deve derivar o código, garantir unicidade por pátio e numerar as vagas ao publicar | B, M, A |
| G02 | Presets de mapa compartilhados pela equipe: sem endpoint, ficam no navegador | C, M, B, W |
| G13 | O tempo de bloqueio do login é uma constante no painel, enquanto a API já manda `lockedUntil` e `lockout.minutes` | W, M |
| G14 | Tokens no corpo da resposta e em session storage hoje; cookie `HttpOnly` planejado (ADR-0048) | B, W |
| G15 | Sem endpoint de esqueci a senha, sem reautenticar no lugar | C, M, B, W |
| G21 | `Task` não tem horário nem motivo de cancelamento | C, M, B |
| G29 | Tipos próprios de área de serviço do pátio: `Area.kind` é um enum fixo de quatro valores | W, M, B |

A última seção trata do help desk do login de 2026-12-22 (ADR-0069): `createSupportRequest` (`POST /v1/support/requests`, público) guarda o pedido numa tabela `support_request`, sem e-mail enviado e ainda sem caixa de entrada para os gerentes.

Os próximos passos, ordenados por valor de integração e não por tela:

```mermaid
flowchart TD
  A["1 Teste de contrato dos payloads do celular"] --> B["2 Uma fatia: check_in até a linha do inventário"]
  B --> C["3 Refresh de token nos dois clientes"]
  C --> D["4 Sync seguro: uma transação por mudança"]
  D --> E["5 Serviços publicam eventos ao vivo"]
  E --> F["6 Tarefas chegam aos celulares: pull, depois push"]
  F --> G["7 Corrigir cópias entre serviços"]
  G --> H["8 Segurança e prontidão para deploy"]
```

Um pátio maior quebraria algumas coisas (coleções filtradas em memória, `pullChanges` reenviando toda tarefa aberta, um único hub ao vivo em memória), e um segundo pátio exigiria isto (pegar o pátio do token num só lugar e filtrar toda consulta por ele). Um broker como o RabbitMQ fica de fora de propósito: para um pátio, uma chamada direta ou `LISTEN/NOTIFY` bastam, e as tabelas de outbox existem para o dia em que não bastarem.

### Lições e trade-offs visíveis no histórico

O repositório tem 1.396 commits entre 2026-12-10 e 2026-12-22, treze dias corridos, onze com atividade (sem commits em 13 e 14/12), com pico de 287 commits em 2026-12-19. Por tipo, o histórico é `feat` 540, `docs` 448, `fix` 217, `refactor` 67, `build` 43, `chore` 36, `test` 17, `ci` 5. Os escopos mais frequentes são `design` (299), `web` (146), `widgets` (77), `adr` (75), `yard_map` (66), `core` (64), `mobile` (57) e `backend` (44). As contagens vêm só do `git log`.

- **Documentação é quase um terço dos commits.** 448 commits `docs` mais o escopo de ADR mostram o hábito de especificar e registrar que as regras pedem. Também custa: um número escrito uma vez envelhece (o README do backend conta 75 testes de integração, o código tem 77).
- **O design veio primeiro e é o maior escopo.** 299 commits em `design` contra 44 em `backend`. O painel e o app são fiéis a um arquivo de design, e por isso as regras do web incluem uma sonda de sobreposição.
- **Contrato primeiro, integrar por último.** Clientes e servidor foram construídos em paralelo a partir de um arquivo. Isso é discutível: tudo está perto de funcionar e nada foi provado junto. Um walking skeleton, uma fatia por todas as partes, teria exposto antes o descompasso do sync.
- **Read models com seed fazem as telas parecerem vivas** e escondem o que não é calculado. Isso é fraco, a menos que a demo os rotule.
- **As contagens são reais, e nenhum teste atravessa uma parte.** 77 + cerca de 1.630 + cerca de 1.910 casos declarados são citados junto com a frase de que nenhum deles atravessa duas partes.
- **Microsserviços para um pátio foi uma escolha de estudo,** não uma necessidade. Um monólito modular bastaria, e a regra por trás da escolha (um lote de sync numa transação) não está implementada. O que vale manter é o contrato e o roteamento gerado.
- **Escrito não é imposto.** A regra "uma mudança, todas as partes que ela toca" não tem checagem mecânica. Os pipelines são a parte que não depende de memória, e por isso o repositório segue movendo regras para scripts e depois para o CI.
