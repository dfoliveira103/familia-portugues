# Família · Português para a família brasileira

App web (mobile-first) para quem está aprendendo português brasileiro porque tem
um marido, esposa, namorado ou namorada brasileiro(a). Em vez de frases genéricas,
as aulas falam da família real do aluno: a sogra no WhatsApp, o almoço de domingo,
a videochamada com os avós.

Tudo é personalizado pelo perfil preenchido no onboarding: "A **Dona Célia** vai
fazer feijoada em **Belo Horizonte**", com concordância de gênero do aluno e de
cada familiar.

## Como rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # motor de templates, streak/XP, revisão e validação do conteúdo
npm run build    # gera dist/ (site estático, funciona em qualquer hospedagem)
```

## O que tem no MVP

- **Onboarding** em 6 passos: aluno (nome, idioma, gênero gramatical), parceiro(a),
  cidades, familiares (nome + relação + gênero), nível/objetivos/próxima visita e meta diária.
- **Trilha** com as 8 unidades; a Unidade 1 está completa com 3 micro-aulas
  (31 exercícios), as outras aparecem como "em breve".
- **8 tipos de exercício**: associação palavra ↔ ilustração, múltipla escolha,
  montar a frase, completar a lacuna, ouvir e escolher (voz pt-BR do navegador),
  mini-diálogo com um familiar, WhatsApp da família e nota cultural.
- **Gamificação**: XP, meta diária, sequência de dias (streak), conquistas temáticas,
  corações opcionais com "modo tranquilo" (ligado por padrão).
- **Revisão espaçada**: o que o aluno erra volta em 1, 2, 4, 8, 16 e 32 dias.
- **Configurações**: editar perfil e familiares a qualquer momento, velocidade da voz,
  zerar progresso.
- **Ilustrações SVG próprias** e a mascote **Lia**, uma arara-vermelha.

## Documentação

- [docs/ARQUITETURA.md](docs/ARQUITETURA.md): arquitetura, pastas e decisões
- [docs/GUIA_DE_CONTEUDO.md](docs/GUIA_DE_CONTEUDO.md): como escrever e editar aulas em JSON
