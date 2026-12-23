---
title: "SPECTRA"
order: 11
featured: true
category: "Mobile"
icon: "signal"
description: "Um app Android que mostra o que há dentro do seu celular: leituras reais de hardware e sistema vindas do Android, desenhadas como gráficos ao vivo, mais uma suíte de testes interativos de hardware. Sem conta e sem backend."
year: 2026
type: "Projeto pessoal"
stack: ["Flutter","Kotlin","BLoC","Clean Architecture","fl_chart","go_router","get_it"]
previewScreens: ["/images/projects/spectra/screens/home-top.webp","/images/projects/spectra/screens/battery.webp","/images/projects/spectra/screens/tests-top.webp"]
cover: "/images/covers/project-spectra-pt.webp"
banner: "/images/banners/spectra.webp"
linkGithub: "https://github.com/Anderson-Andre-P/spectra"
---

## Visão geral

O Spectra mostra o que há dentro do seu celular. Ele lê o hardware e o sistema direto do Android, em detalhe, e desenha os valores ao vivo como gráficos: CPU e seus núcleos, GPU, memória, armazenamento, bateria, tela, câmeras, estado térmico, sensores, rede, conexões sem fio e os apps instalados.

**Em resumo**

- **Plataforma:** Android, feito com Flutter e uma camada nativa em Kotlin. O iOS ainda não tem lado nativo.
- **Leituras reais:** um coletor em Kotlin pede cada valor ao Android. Quando o celular não fornece um valor, o app mostra "—" em vez de inventar um número.
- **Painel ao vivo:** gráficos em períodos de 1 min, 5 min, 30 min ou 1 h.
- **Histórico em segundo plano:** um serviço em primeiro plano do Android mantém o histórico com o app fechado.
- **Testes de hardware:** testes interativos de tela, som, botões, sensores, conectividade, câmera e segurança.
- **Idiomas e temas:** português (Brasil), inglês (EUA) e espanhol, com temas claro e escuro.
- **Privacidade:** sem conta e sem backend. Nada sai do celular.

## Como funciona

O app abre em uma splash com a marca e depois mostra quatro abas: **Dashboard**, com os gráficos ao vivo, **Hardware**, com os componentes do celular, **Sensores**, com os sensores atualizados ao vivo, e **Sistema**, com o software, a rede e as verificações.

O lado Dart nunca chama o Android diretamente. Um único canal de plataforma é a única porta, e o contrato com o lado Kotlin está escrito: o nativo envia números, booleanos e textos curtos crus, e o Dart formata as unidades e os textos. Cada área do celular tem seu próprio coletor (CPU, bateria, câmera e assim por diante), e um stream ao vivo alimenta os sensores.

Os casos de uso nunca lançam exceções: eles devolvem um `Result`, e o repositório transforma as exceções em falhas tipadas que o Bloc mostra.

```mermaid
flowchart LR
  A[Bloc no app] --> B[Usecase<br/>devolve um Result]
  B --> C[DeviceRepository]
  C --> D[DeviceChannel<br/>MethodChannel]
  D --> E[Coletores Kotlin]
  E --> F[APIs do Android]
  G[HistoryService<br/>serviço em primeiro plano] --> H[HistoryStore]
  H --> D
```

## O que ele faz

- **Dashboard:** um cartão do aparelho com CPU, RAM e bateria, um gráfico de carga da CPU e cartões de temperatura, armazenamento, GPU, rede, tela e movimento.
- **Hardware:** CPU e seus núcleos, GPU, memória, armazenamento, bateria, tela, câmeras e estado térmico, cada um com sua tela de detalhes.
- **Sensores:** os sensores do celular, atualizados ao vivo.
- **Sistema:** software, aparelho, rede, conexões sem fio, apps instalados e verificações de capacidades.
- **Testes de hardware:** a aba Sistema lista mais de vinte testes em grupos (tela, som, botões, sensores, conectividade, câmera e segurança), com um botão "Testar tudo" e a contagem de aprovados. Alguns terminam quando você confirma, outros decidem sozinhos.
- **Histórico em segundo plano:** um serviço em primeiro plano guarda as leituras com o app fechado. Ele é ligado e desligado nos ajustes, e a notificação tem um botão para parar.
- **Ajustes:** tema (claro, escuro ou do sistema), idioma, histórico em segundo plano, termos, privacidade, uma central de ajuda com FAQ pesquisável e a tela Sobre.

![Início](/images/projects/spectra/screens/home.webp)
![Hardware](/images/projects/spectra/screens/hardware.webp)
![CPU](/images/projects/spectra/screens/cpu.webp)
![Bateria](/images/projects/spectra/screens/battery.webp)
![Térmico](/images/projects/spectra/screens/thermal.webp)
![Sistema](/images/projects/spectra/screens/system.webp)
![Testes de hardware](/images/projects/spectra/screens/tests.webp)
![Teste de multitoque](/images/projects/spectra/screens/multi-touch-test.webp)

O tema escuro segue o mesmo layout:

![Início, escuro](/images/projects/spectra/screens/dark/home.webp)
![CPU, escuro](/images/projects/spectra/screens/dark/cpu.webp)
![Bateria, escuro](/images/projects/spectra/screens/dark/battery.webp)
![Testes de hardware, escuro](/images/projects/spectra/screens/dark/tests.webp)

## Destaques técnicos

- **Sem dados inventados:** um valor que o aparelho não fornece é `null` no canal e "—" na tela, nunca um número inventado.
- **Carga da CPU sem `/proc/stat`:** o Android 8 e posteriores negam esse arquivo aos apps, então o coletor recorre a uma estimativa a partir das frequências dos núcleos e informa qual fonte usou.
- **Um contrato nativo por escrito:** as unidades são fixas (bytes, kHz, °C, mV, µA, ms) e cada seção do canal é documentada, para que os dois lados andem juntos.
- **Leituras baratas:** as leituras ficam abaixo de 50 ms, exceto as seções de apps, câmera e GPU, que o Dart chama uma vez e guarda em cache.
- **Permissões pedidas pelo Dart,** nunca pelo código nativo, e um valor que depende de uma permissão não concedida simplesmente fica indisponível.

## Arquitetura e qualidade

- **Clean Architecture feature-first,** com `domain`, `data`, `application` e `presentation` por feature. O domínio é Dart puro.
- **Bloc é o único gerenciador de estado,** com `get_it` para injeção de dependência e `go_router` para navegação.
- **Regras verificadas por scripts:** os limites entre camadas e as regras de ouro do projeto são verificados por scripts Python, e o analisador e os testes rodam por scripts auxiliares.
- **180 arquivos de teste** com `flutter_test`, `bloc_test` e `mocktail`.
- **Textos tipados por idioma:** os textos de cada feature ficam em arquivos próprios, um por idioma, nunca direto em um widget.

## Bom saber

- **Só Android por enquanto.** No iOS o app mostra o estado indisponível e não tem histórico em segundo plano.
- **Alguns valores ficam indisponíveis em alguns celulares.** Nas versões recentes do Android, o SELinux bloqueia alguns arquivos do sysfs.
- **O histórico em segundo plano tem lacunas** quando o Android coloca o celular em Doze ou a tela está apagada.
- **Ainda não está em uma loja.** O serviço de histórico é um serviço em primeiro plano `specialUse`, que precisa de uma declaração no Google Play antes de um lançamento, e o lado Kotlin ainda precisa de verificações em celulares reais.
