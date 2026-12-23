---
title: "Trinner"
order: 10
featured: true
category: "Mobile"
icon: "pin"
description: "Um app Flutter de planejamento de viagens: você escolhe os lugares e ele monta um roteiro dia a dia agrupado por bairro, com rotas reais pelas ruas, horários de funcionamento e um modo viagem ao vivo que acompanha você durante o passeio."
year: 2026
type: "Projeto pessoal"
stack: ["Flutter","Dart","BLoC","Clean Architecture","drift","Google Maps","OSRM","Nominatim","go_router","get_it"]
previewScreens: ["/images/projects/trinner/screens/my-trips.webp","/images/projects/trinner/screens/trip-overview-top.webp","/images/projects/trinner/screens/live-trip.webp"]
cover: "/images/covers/project-trinner-pt.webp"
banner: "/images/banners/trinner.webp"
linkGithub: "https://github.com/Anderson-Andre-P/trinner"
---

## Visão geral

O Trinner ("Plan. Travel. Enjoy.") é um app de planejamento de viagens para Android e iOS, feito com Flutter. Você cria uma viagem, escolhe os lugares que quer visitar e o app monta um roteiro dia a dia com rotas reais pelas ruas. Durante a viagem ele acompanha você ao vivo: mostra a próxima parada, avisa quando você está atrasado e sugere lugares próximos que estavam planejados para outros dias.

**Em resumo**

- **Plataformas:** Android e iOS.
- **Planejamento:** um fluxo de nova viagem em oito passos e um roteiro gerado no próprio aparelho.
- **Rotas:** rotas reais pelas ruas via OSRM, com cache persistente e alternativa offline.
- **Viagem ao vivo:** próxima parada, aviso de atraso, sugestões próximas e rota a partir da posição atual.
- **Dados:** tudo o que a pessoa cria fica no aparelho, sem servidor de contas e sem telemetria.
- **Idiomas e temas:** português e inglês, claro e escuro.
- **Qualidade:** mais de 900 casos de teste automatizados.
- **Situação:** em desenvolvimento. Ainda não há backend: o login, o gerador de roteiro, a compra do Trip Pass e os relatos de ajuda são simulações atrás de portas, prontas para serem trocadas por serviços reais.

## O problema

Planejar uma viagem a uma cidade costuma significar uma lista de lugares em um app, um mapa em outro e muito palpite sobre o que cabe em um dia. O resultado são dias que cruzam a cidade de um lado para o outro e visitas que chegam depois de o lugar fechar.

O objetivo era juntar os três: uma viagem, um mapa e um plano que é calculado, não apenas listado. Os lugares são agrupados por bairro para que um dia nunca volte a uma região já visitada, cada dia é ordenado para reduzir o deslocamento, e os horários de funcionamento, o almoço e o começo e o fim do dia entram na conta.

## Como funciona

A viagem passa por um conjunto fixo de estados: começa como rascunho, vai para "gerando" quando você pede o roteiro e fica pronta quando os dias foram distribuídos e roteirizados. Uma geração que falha devolve a viagem ao status anterior, e uma viagem conta como concluída quando é marcada assim ou quando o último dia passa.

```mermaid
stateDiagram-v2
  [*] --> draft: Fluxo de nova viagem (8 passos)
  draft --> generating: Gerar roteiro
  generating --> ready: Dias distribuídos e roteirizados
  generating --> draft: Erro (volta ao status anterior)
  ready --> generating: Gerar de novo
  ready --> completed: Marcada como concluída, ou último dia passou
```

![Minhas viagens](/images/projects/trinner/screens/my-trips.webp)
![Destino da viagem](/images/projects/trinner/screens/new-trip-destination.webp)
![Datas da viagem](/images/projects/trinner/screens/new-trip-dates.webp)
![Preferências do roteiro](/images/projects/trinner/screens/new-trip-preferences.webp)
![Escolher lugares](/images/projects/trinner/screens/new-trip-places.webp)
![Revisão](/images/projects/trinner/screens/new-trip-review.webp)

## O que ele faz

### Criar uma viagem

- **Oito passos guiados:** destino, viajantes, datas, hospedagem, preferências, orçamento, lugares e revisão.
- **Preferências:** meio de transporte, ritmo, início e fim do dia (das 09:00 às 19:00 por padrão), uma pausa opcional para o almoço (12:30 por 60 minutos por padrão) e interesses como museus, gastronomia, praias, natureza, pontos turísticos e trilhas.
- **Busca de lugares** pelo Nominatim e um seletor no mapa para a hospedagem.
- **Pular o passo de lugares** usa todo o catálogo do destino, ranqueado por interesses, orçamento e quem está viajando.

### O roteiro

- **Agrupado por bairro:** os lugares são divididos em um grupo por dia com k-means (inicialização pelo ponto mais distante, então não há aleatoriedade), e um dia nunca volta a uma região já visitada.
- **Ordenado para reduzir o deslocamento:** os dias com lugares imperdíveis vêm primeiro, e dentro do dia as paradas seguem o vizinho mais próximo seguido de 2-opt.
- **Ritmo e tempo:** o ritmo define as paradas por dia (tranquilo 2-3, moderado 3-4, intenso 5-6), limitadas pelos minutos que sobram depois do almoço.
- **Horários de funcionamento:** janelas semanais que podem passar da meia-noite, com um aviso para a parada fechada na chegada ou que fecha antes de a visita terminar.
- **Edição:** adicionar, remover, mover para outro dia e reordenar, além de ajustes da viagem e gerar de novo. Ao mover uma parada, o app mostra quanto deslocamento o dia de origem economiza e se o dia de destino está cheio, equilibrado ou com folga.
- **Reotimizar um dia** com tempos reais de deslocamento do serviço de matriz do OSRM, mantendo as paradas fixadas no lugar e pesando os imperdíveis e as paradas fechadas.

![Visão geral da viagem](/images/projects/trinner/screens/trip-overview.webp)

### Rotas pelas ruas, online e offline

- **Rotas reais do OSRM,** com o perfil de pedestre para caminhada e misto, o de bicicleta para ciclismo e o de carro para carro e transporte público (o OSRM não tem dados de transporte público, então os tempos de transporte público são otimistas).
- **Um cache persistente** na memória e no banco, para que uma rota conhecida seja desenhada no primeiro quadro, e uma requisição em andamento é compartilhada em vez de repetida.
- **Alternativa offline:** uma linha reta com tempo estimado, marcada como estimada e tentada de novo depois.
- **Educado com servidores públicos:** uma requisição por vez, com pelo menos 400 ms entre elas, e com um `User-Agent`.

### Viagem ao vivo

- **Próxima parada** com o tempo de deslocamento e o horário de chegada.
- **Um cartão de "você está atrasado"** quando a chegada atrasa 15 minutos ou mais.
- **Sugestões "perto de você":** a parada mais próxima planejada para outro dia, a até 1,5 km.
- **Rota a partir daqui:** a rota até a próxima parada é pedida de novo depois de 100 m de movimento, e o resto do dia pode ser replanejado a partir da posição atual.
- **Rotas do Google Maps** com no máximo nove pontos intermediários. O progresso sobrevive a sair da tela.

![Modo viagem ao vivo](/images/projects/trinner/screens/live-trip.webp)

### Explorar e o resto do app

- **Explorar:** destinos, explorar por tipo, melhor época para ir agrupada por estação e lugares populares.
- **Artigos, Hoje e Salvos:** artigos de viagem, o dia da viagem em andamento (ou as viagens prontas que ainda virão) e lugares, destinos e artigos salvos.
- **Viagens:** roteiros de exemplo recomendados que podem ser copiados, além de duplicar ou excluir uma viagem e definir uma foto de capa.
- **Perfil e ajuda:** tema, idioma, notificações, um Trip Pass (hoje uma compra simulada), central de ajuda, contato, relatar um problema, termos e privacidade.

![Explorar](/images/projects/trinner/screens/explore.webp)
![Detalhe do destino](/images/projects/trinner/screens/destination-detail.webp)

## Destaques técnicos

- **Um algoritmo de planejamento, não uma lista:** o ranking de lugares, o agrupamento, a ordenação dos dias, o cálculo de horários e o otimizador de dia são Dart puro na camada de domínio, então são testados sem o framework.
- **Um ranking determinístico:** cada lugar recebe uma pontuação por interesses, orçamento e viajantes, e os empates mantêm a ordem do catálogo, então a mesma viagem sempre dá o mesmo resultado.
- **Uma função de custo do dia:** o otimizador soma o tempo de deslocamento, uma penalidade grande para um imperdível visitado depois de uma parada comum e penalidades menores para paradas fechadas ou que fecham cedo, e mantém qualquer mudança que reduza o custo.
- **Um único widget de mapa:** o Google Maps fica atrás de um só widget, `AppMap`, e uma superfície em Flutter puro desenha os mesmos pinos, linhas e gestos nos testes de widget.
- **Um banco drift local** para viagens, lugares, artigos, itens salvos, o perfil e o cache de rotas. O catálogo do design é gravado só na primeira abertura, e os dados da pessoa nunca são sobrescritos depois.

## Arquitetura e qualidade

- **Clean Architecture por funcionalidade,** com `domain`, `data`, `application` e `presentation`. O domínio importa só o SDK do Dart e alguns arquivos puros do `core`, e nenhuma funcionalidade importa outra.
- **BLoC é o único gerenciador de estado,** com `get_it` para injeção de dependência, `go_router` para navegação e um `Result` nos casos de uso em vez de exceções.
- **Regras verificadas por scripts:** os limites entre camadas e as regras de ouro do projeto são conferidos por scripts Python antes de o trabalho ser entregue.
- **Mais de 900 casos de teste** em cerca de 180 arquivos de teste que espelham a pasta `lib`, com `flutter_test`, `bloc_test` e `mocktail`.
- **Design primeiro:** cada tela foi desenhada em versão clara e escura, incluindo os estados de carregamento, vazio, offline e erro.

## Bom saber

- **Em desenvolvimento:** ainda não há backend, e o fluxo de login está desligado (`AppFlow.loginEnabled` é `false`). Também não há migrações de banco, então uma mudança de tabela exige reinstalar o app.
- **Só Android e iOS** são suportados. As pastas de web e desktop existem porque o Flutter as criou, mas não estão configuradas.
- **O mapa precisa de uma chave da API do Google Maps,** que nunca vai para o repositório. Sem ela a área do mapa fica em branco e todo o resto funciona. O OSRM e o Nominatim não precisam de chave.
- **Servidores públicos têm limites,** e o app os respeita com um atraso na busca e uma pausa entre as requisições de rota.
