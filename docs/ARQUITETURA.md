# Arquitetura

React 19 + TypeScript + Tailwind CSS 4, empacotado com Vite. Sem backend: o estado
fica no `localStorage`, atrás de uma interface que pode ser trocada por um servidor
(ex.: Supabase) sem mexer nas telas.

## Pastas

```
content/                      ← CONTEÚDO (JSON), separado do código
  achievements.json           conquistas e suas regras
  units/
    01-me-apresentando/
      unit.json               título, descrição, cor, ilustração, ordem das aulas
      lessons/
        01-oi-familia.json    uma micro-aula = vocabulário + 8 a 12 exercícios
        02-de-onde-voce-e.json
        03-muito-prazer.json
    02-quem-e-quem/unit.json  unidades futuras (lessons: [] = "em breve")
    ...
docs/                         esta documentação
src/
  content/
    types.ts                  ← SCHEMA: tipos de unidade, aula e cada exercício
    loader.ts                 carrega os JSON (import.meta.glob) e calcula desbloqueio
    content.test.ts           valida todo o conteúdo (rode `npm test`)
  engine/                     lógica pura, sem React, toda testada
    template/                 motor de templates: variáveis, gênero, plural, elenco
    lesson/                   sessão de aula/revisão, embaralhamento, comparação de respostas
    progress/                 XP, streak, revisão espaçada (Leitner), datas
  profile/                    tipos do perfil, países/idiomas/estados com artigos
  storage/                    estado do app + StorageAdapter (localStorage hoje)
  state/AppState.tsx          provider React: perfil, configurações, finalizar sessão
  i18n/en.ts                  textos da interface (inglês); novo idioma = novo arquivo
  audio/tts.ts                Web Speech API com voz pt-BR
  illustrations/              SVGs próprios, avatares gerados por nome, mascote Lia
  components/                 botões, barras, navegação
  features/
    onboarding/               onboarding + campos de perfil reaproveitados nas Configurações
    path/                     trilha/mapa de unidades
    lesson/                   tela da aula, player, um componente por tipo de exercício
    achievements/  settings/
```

## Fluxo de dados

1. O onboarding cria um `Profile` e salva via `AppState` → `LocalStorageAdapter`.
2. Ao abrir uma aula, `buildLessonSession` cria um `Renderer` (motor de templates)
   com o perfil e uma semente aleatória. A semente decide o embaralhamento e qual
   familiar aparece quando há mais de um com a mesma relação.
3. Cada exercício recebe o `Renderer` e devolve `{ certo, solução, feedback }`.
   Erros voltam uma vez no fim da aula; só a primeira tentativa conta.
4. `finishSession` aplica XP, streak, revisão espaçada e conquistas de uma vez.

## Decisões

| Decisão | Escolha | Por quê |
|---|---|---|
| Gênero do aluno | masculino / feminino / "prefiro não dizer" | O terceiro usa reescritas neutras ("Valeu!", "com frio na barriga") e, sem elas, mostra "cansado/a". |
| Relação do casal | o aluno escolhe marido/esposa/namorado/namorada **do parceiro**; o papel do aluno (`{aluno_relacao}`) é derivado | Funciona para qualquer combinação de gêneros. |
| Família incompleta | aliases como `{sogra}` exigem uma mulher com papel sogro; se não houver, usa nome de exemplo ("Dona Maria") com selo "exemplo" | A aula nunca quebra e o aluno é convidado a cadastrar a pessoa. |
| Vários com a mesma relação | alterna entre eles a cada sessão (semente) e evita repetir a mesma pessoa em dois aliases | Mais variedade, e "cunhado" e "cunhada" nunca são a mesma pessoa. |
| Traduções | campo por idioma em cada texto (`{"en": "..."}`), escrito à mão | Qualidade e funciona offline. |
| Armazenamento | `StorageAdapter` assíncrono | Trocar por backend depois sem reescrever telas. |
| Rotas | `HashRouter` e `base: './'` | O build funciona em qualquer hospedagem estática, inclusive GitHub Pages. |
| Streak | 1 aula ou revisão no dia mantém a sequência; meta diária de XP é separada | Simples e gentil para iniciantes. |

## Próximos passos sugeridos

- PWA (manifest + service worker) para instalar no celular e usar offline.
- Unidades 2 a 8 (só JSON, nenhum código novo é necessário para os 8 tipos).
- Interface em outros idiomas (`src/i18n`) e traduções nos JSON.
- Áudio gravado por nativos no lugar do TTS, quando houver orçamento.
- Backend com login e sincronização implementando `StorageAdapter`.
