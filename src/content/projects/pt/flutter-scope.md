---
title: "Flutter Scope"
order: 11
featured: false
category: "Mobile"
icon: "signal"
description: "Um app Android que olha dentro dos apps instalados no celular e diz quais foram feitos com Flutter, com qual versão de Dart e Flutter e quais evidências provam isso, tudo lido dos arquivos APK do próprio aparelho."
year: 2026
type: "Projeto pessoal"
stack: ["Flutter","Dart","Kotlin","Bloc","Clean Architecture","GetIt","go_router","Design system"]
previewScreens: ["/images/projects/flutter-scope/screens/apps-flutter.webp","/images/projects/flutter-scope/screens/detail-evidence.webp","/images/projects/flutter-scope/screens/insights.webp"]
cover: "/images/covers/project-flutter-scope-pt.webp"
linkGithub: "https://github.com/Anderson-Andre-P/flutter_Scope"
---

## Visão geral

Você instala dezenas de apps e não faz ideia do que eles usam por baixo. O Flutter Scope olha dentro deles e diz quais foram feitos com Flutter, com qual versão de Dart e de Flutter, e o que há em cada um. Ele também mostra quantos dos seus apps usam Flutter, os pacotes que eles compartilham e as versões em uso.

Tudo é lido dos arquivos APK do seu próprio celular. O app não tem conta nem backend, e nada é enviado para lugar nenhum.

**Resumo**

- **Plataforma:** Android para a detecção, feito com Flutter e uma camada nativa em Kotlin. No iOS o app roda, mas o iOS não deixa um app ler o que mais está instalado, então ele escaneia um aparelho de mentira.
- **Detecção:** Flutter, React Native ou nativo, decidido a partir das marcas encontradas dentro de cada APK.
- **Telas:** Apps, Escaneamento, Detalhes do app, Insights, Compartilhar e Configurações, nos temas claro e escuro.
- **Privacidade:** sem conta, sem backend, nada sai do aparelho.
- **Qualidade:** 85 arquivos de teste, com as regras de detecção testadas em Dart puro, sem aparelho.

![Apps](/images/projects/flutter-scope/screens/apps-flutter.webp)
![Todos os apps](/images/projects/flutter-scope/screens/apps-all.webp)
![Escaneamento](/images/projects/flutter-scope/screens/scanning.webp)

## Como funciona

1. **Escanear.** O app lista os apps instalados e abre cada APK para procurar as marcas que um framework deixa. Nada é alterado nessa etapa.
2. **Detectar.** `libflutter.so` e os assets do Flutter indicam Flutter, e a versão do Dart é lida do próprio engine. O React Native é encontrado pelo bundle e pelo runtime. O resto é nativo.
3. **Explorar.** Abra um app para ver as versões, os pacotes e as evidências que provam cada resultado, arquivo por arquivo.

| Sinal | O que é | De onde vem |
|---|---|---|
| Engine | `libflutter.so` | O APK |
| Snapshot do Dart | `libapp.so` (builds de release) | O APK |
| Assets | `assets/flutter_assets/` | O APK |
| Versão do Dart | Texto dentro do engine | `libflutter.so` |
| Versão do Flutter | O stable que traz esse Dart | Uma tabela no código |

## O que ele faz

| Seção | O que faz |
|---|---|
| Apps | Os apps instalados com ícone e framework, um resumo, busca e os filtros Flutter, Todos e Outros. Puxe para baixo para escanear de novo |
| Escaneamento | Progresso do escaneamento, com os apps Flutter encontrados até agora. Pode ser interrompido |
| Detalhes do app | Visão geral (versões, target SDK, ABI, de onde foi instalado), Pacotes e Evidências, com a confiança do resultado |
| Insights | Quantos apps usam Flutter, os pacotes mais usados e as versões do Flutter. Atualiza ao voltar para a aba |
| Compartilhar | A lista de apps Flutter em CSV, JSON ou texto, pela folha de compartilhamento do sistema, com o nome, o nome do pacote e a versão do Flutter |
| Configurações | Incluir apps do sistema, detectar outros frameworks e o tema: Sistema, Escuro ou Claro |

![Visão geral](/images/projects/flutter-scope/screens/detail-overview.webp)
![Pacotes](/images/projects/flutter-scope/screens/detail-packages.webp)
![Evidências](/images/projects/flutter-scope/screens/detail-evidence.webp)
![Insights](/images/projects/flutter-scope/screens/insights.webp)
![Lista para compartilhar](/images/projects/flutter-scope/screens/share-list.webp)
![Configurações](/images/projects/flutter-scope/screens/settings.webp)

## Arquitetura

O projeto segue uma Clean Architecture organizada por feature: o domínio é Dart puro, a interface é Flutter, e o Kotlin é usado só para o que o Dart não consegue fazer, que é listar os apps instalados e ler seus APKs. O estado é gerenciado com Bloc, as dependências são ligadas com GetIt e a navegação usa go_router.

A `MainActivity` lista os apps e informa fatos sobre cada APK por um method channel, e o `AppClassifier`, escrito em Dart puro, decide com o que cada app foi feito. Em qualquer outro lugar, e nos testes, um repositório falso escaneia um aparelho de mentira, então as regras podem ser testadas sem celular. As preferências ficam no shared_preferences.

A versão do Flutter vem de uma tabela no código, que precisa de uma linha nova a cada novo stable.

## Limites, sem rodeios

- **A versão do Flutter é uma faixa.** O APK só guarda a versão do Dart, então aparece `3.22.x`, nunca `3.22.2`. Uma versão do Dart que não está na tabela aparece como desconhecida, em vez de chutada.
- **Os pacotes são parciais.** O `pubspec.lock` não fica dentro de um APK, então o app lista os pacotes que trazem assets e os plugins nativos que encontra, sem versões.
- **Só mais um framework.** Além do Flutter, só o React Native é detectado. O resto conta como nativo.
- **Play Store.** Ver todos os apps instalados usa `QUERY_ALL_PACKAGES`, que o Google Play restringe, então uma versão para a Play exige essa declaração.
- **Ainda não funciona.** "Escanear ao abrir" e as chaves de notificação são salvas, mas ainda não fazem nada.

## Design

Desenhei as telas no FigCraft, com tema claro e escuro. O escuro atinge contraste AA em todos os pares verificados.

![Apps, tema escuro](/images/projects/flutter-scope/screens/dark/apps-flutter.webp)
![Detalhes do app, tema escuro](/images/projects/flutter-scope/screens/dark/detail-overview.webp)
![Insights, tema escuro](/images/projects/flutter-scope/screens/dark/insights.webp)
![Configurações, tema escuro](/images/projects/flutter-scope/screens/dark/settings.webp)

## O que vem a seguir

Versões dos pacotes, suporte ao iOS e uma primeira versão pública ainda estão em aberto.
