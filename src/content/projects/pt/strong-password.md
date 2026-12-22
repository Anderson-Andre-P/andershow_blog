---
title: "Strong Password"
order: 6
featured: false
category: "Mobile"
icon: "lock"
description: "Mostra se a senha é forte ou fraca, com validação dos campos e mensagens de erro claras."
year: 2023
type: "Projeto pessoal"
stack: ["Flutter","Validação de formulários"]
cover: "/images/projects/strong-password-banner.png"
linkGithub: "https://github.com/Anderson-Andre-P/strong_password"
---

## Visão geral

Um app pequeno que mostra, de forma amigável, se uma senha é forte ou fraca, em vez de recusá-la com um erro genérico.

## O que o app faz

- **Indicação da força da senha**, que diz ao usuário se a senha é forte ou fraca.
- **Validação dos campos** de e-mail e senha:
  - formato de e-mail válido;
  - requisitos de senha;
  - mensagens de erro claras.

<Screenshots
  images={[
    {
      src: '/images/projects/strong-password/screens/weak.webp',
      alt: 'Senha fraca',
      width: 540,
      height: 1170,
    },
    {
      src: '/images/projects/strong-password/screens/strong.webp',
      alt: 'Senha forte',
      width: 540,
      height: 1170,
    },
  ]}
/>

## Decisões técnicas

- Feito só com **Flutter**, mantendo as regras de validação simples e fáceis de testar.
