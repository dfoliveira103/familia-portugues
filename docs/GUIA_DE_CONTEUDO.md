# Guia de conteúdo: como escrever aulas

As aulas são arquivos JSON em `content/units/<unidade>/lessons/`. Não é preciso
mexer em código para criar ou editar aulas. Depois de editar, rode `npm test`: ele
renderiza cada texto para três perfis (aluna com família cadastrada, aluno sem
família, aluno com gênero neutro) e avisa se algo quebrou.

O schema completo, com comentários, está em [`src/content/types.ts`](../src/content/types.ts).

## Criar uma aula

1. Crie `content/units/02-quem-e-quem/lessons/01-a-familia.json`.
2. Adicione o `id` da aula em `"lessons"` no `unit.json` da unidade.
3. Rode `npm test` e `npm run dev`.

## Unidade (`unit.json`)

```json
{
  "id": "u02",
  "order": 2,
  "title": { "pt": "Quem é quem", "en": "Who's who" },
  "description": { "en": "Map out {parceiro_nome}'s whole family." },
  "image": "illo:family",
  "color": "#0ea5e9",
  "lessons": ["u02-l1", "u02-l2"],
  "achievement": "unit-u02"
}
```

## Aula

```json
{
  "id": "u02-l1",
  "unitId": "u02",
  "title": { "pt": "A família do {parceiro_nome}", "en": "{parceiro_nome}'s family" },
  "goal": { "en": "Name everyone at the table." },
  "minutes": 4,
  "xp": 10,
  "vocab": [
    { "id": "sogra", "pt": "sogra", "tr": { "en": "mother-in-law" }, "image": "illo:person-grandma" }
  ],
  "exercises": [ ... 8 a 12 exercícios ... ]
}
```

- Texto em **português** é uma string com template: `"pt": "Oi, {sogra}!"`.
- Texto no **idioma do aluno** é um objeto por idioma: `{ "en": "Hi!" }`.
  Para adicionar espanhol depois: `{ "en": "Hi!", "es": "¡Hola!" }`.
- `vocab` lista as palavras da aula. Cada exercício pode citar `"vocab": ["sogra"]`.
- Todo exercício tem `id` único na aula e pode ter `prompt` (instrução); se não
  tiver, aparece a instrução padrão do tipo.

## Variáveis de template

| Variável | Exemplo |
|---|---|
| `{aluno_nome}` | Anna |
| `{aluno_relacao}` | esposa / marido / cônjuge / namorada... (papel do aluno) |
| `{parceiro_nome}` | Diego |
| `{parceiro_relacao}` | marido (papel do parceiro) |
| `{aluno_idioma_nativo}` | inglês |
| `{cidade_aluno}`, `{cidade_aluno.em}` | Chicago, em Chicago |
| `{pais_aluno}`, `{pais_aluno.de}`, `{pais_aluno.em}` | Estados Unidos, **dos** Estados Unidos, **nos** Estados Unidos |
| `{cidade_familia}`, `{estado_familia}`, `{estado_familia.em}` | Belo Horizonte, Minas Gerais, em Minas Gerais |
| `{familiares}` | Dona Célia, Rafa e Lulu |
| `{objetivos}` | conversar com a sogra e visitar o Brasil |
| `{nivel}` | iniciante |
| `{data_proxima_visita}`, `{dias_ate_visita}` | 20 de janeiro, 37 |

### Familiares por relação

Escreva a relação como alias: `{sogra}`, `{sogro}`, `{cunhado}`, `{cunhada}`,
`{sobrinha}`, `{avó}` (ou `{ava}`), `{tia}`, `{madrinha}`, `{nora}`...

- `{sogra}` = nome da pessoa ("Dona Célia").
- `{sogra.rel}` = a palavra da relação ("sogra"; em inglês, "mother-in-law").
- Palavras que concordam: `{sogra.o}` (o/a), `{sogra.um}`, `{sogra.do}`, `{sogra.no}`,
  `{sogra.ao}`, `{sogra.pelo}`, `{sogra.ele}`, `{sogra.dele}`, `{sogra.meu}`,
  `{sogra.seu}`, `{sogra.esse}`, `{sogra.este}`, `{sogra.querido}`, `{sogra.lindo}`,
  `{sogra.obrigado}`.
- Maiúscula no começo da frase: `{sogra.Ele}` → "Ela".
- Plural: `{sobrinhos}` junta todos ("Lulu e Tom") e concorda no plural:
  `{sobrinhos.meu} {sobrinhos.rel}` → "meus sobrinhos".

Se o aluno não cadastrou ninguém com aquela relação, aparece um nome de exemplo
("Dona Maria", "Rafa", "Lulu"...) com o selo **exemplo**.

Para escolher uma relação sem fixar o gênero, declare um elenco na aula:

```json
"cast": { "crianca": { "role": "sobrinho" } }
```

e use `{crianca}`, `{crianca:ele|ela}`.

### Concordância de gênero

`{quem:forma masculina|forma feminina}`

- `Estou {aluno:cansado|cansada}.` → "cansado" / "cansada"; aluno neutro vê "cansado/a".
- Terceira forma = reescrita neutra para quem prefere não informar o gênero:
  `{aluno:Obrigado|Obrigada|Valeu}!`
- Para grupos, 3ª e 4ª formas são o plural: `{sobrinhos:ele|ela|eles|elas}`.
- Funciona com `aluno`, `parceiro` e qualquer familiar: `{parceiro.do} {parceiro_nome}` → "do Diego" / "da Ana".

## Tipos de exercício

### 1. `match`: associação palavra ↔ ilustração (3 a 5 pares)

```json
{ "id": "e1", "type": "match",
  "pairs": [ { "pt": "beijo", "image": "illo:kiss", "tr": { "en": "kiss" } } ] }
```

### 2. `multiple_choice`

```json
{ "id": "e2", "type": "multiple_choice",
  "pt": "Bom dia!", "image": "illo:sun",
  "question": { "en": "When do you say this?" },
  "choices": [
    { "tr": { "en": "In the morning" }, "correct": true },
    { "tr": { "en": "At night" }, "feedback": { "en": "At night it's \"boa noite\"." } }
  ] }
```

Opções podem ser em português (`"pt"`) ou no idioma do aluno (`"tr"`). Exatamente uma tem `"correct": true`.

### 3. `build_sentence`: montar a frase

```json
{ "id": "e3", "type": "build_sentence",
  "translation": { "en": "Hi, I'm {aluno_nome}." },
  "answer": "Oi, eu sou {aluno_nome}.",
  "accept": ["Eu sou {aluno_nome}, oi."],
  "distractors": ["você", "tchau"] }
```

Cada palavra da resposta vira um bloco. Variáveis como `{pais_aluno.de}` viram um bloco só. Pontuação e maiúsculas não contam na correção.

### 4. `fill_blank`: completar a lacuna (use `___`)

```json
{ "id": "e4", "type": "fill_blank",
  "sentence": "Eu moro ___ {cidade_aluno}.",
  "translation": { "en": "I live in {cidade_aluno}." },
  "choices": [ { "pt": "em", "correct": true }, { "pt": "de" } ] }
```

### 5. `listen_choose`: ouvir e escolher

```json
{ "id": "e5", "type": "listen_choose",
  "audio": "Oi, tudo bem?",
  "choices": [ { "pt": "Oi, tudo bem?", "correct": true }, { "pt": "Oi, tchau!" } ] }
```

### 6. `dialogue`: mini-diálogo com um familiar

```json
{ "id": "e6", "type": "dialogue", "with": "sogra",
  "scene": { "en": "{sogra} calls you." },
  "lines": [
    { "from": "them", "pt": "Oi, {aluno_nome}! Tudo bem?", "tr": { "en": "Hi! How are you?" } },
    { "from": "me", "choices": [
      { "pt": "Tudo bem, e você?", "correct": true },
      { "pt": "Tchau!", "feedback": { "en": "The call just started!" } } ] }
  ] }
```

### 7. `whatsapp`: ler ou responder uma mensagem

```json
{ "id": "e7", "type": "whatsapp", "chat": "Família 💚💛", "group": true,
  "messages": [
    { "from": "tia", "pt": "{aluno_nome}, você fala espanhol? 😅", "time": "10:16" },
    { "from": "sogra", "pt": "Beijo!", "voice": true }
  ],
  "task": { "kind": "read", "question": { "en": "What does she want to know?" },
            "choices": [ ... ] } }
```

`from` pode ser um alias de familiar, `"parceiro"` ou `"me"`. `"voice": true` vira áudio. Use `"kind": "reply"` para o aluno escolher a resposta.

### 8. `culture_note`: nota cultural (sem pergunta)

```json
{ "id": "e8", "type": "culture_note",
  "title": { "en": "Obrigado or obrigada?" },
  "body": { "en": "..." },
  "image": "illo:kiss",
  "pt": "{aluno:Muito obrigado!|Muito obrigada!|Valeu!}" }
```

## Ilustrações disponíveis

`illo:wave`, `sun`, `moon`, `kiss`, `hug`, `heart`, `house`, `plane`, `globe`,
`family`, `phone`, `coffee`, `feijoada`, `videocall`, `cake`, `suitcase`,
`person-grandma`, `person-grandpa`, `person-woman`, `person-man`, `person-girl`,
`person-boy`. Também vale emoji: `"emoji:🎂"`.

Para criar uma nova, adicione o desenho em `src/illustrations/Illustration.tsx` e o
nome em `src/illustrations/names.ts`.

## Conquistas (`content/achievements.json`)

Regras: `first_lesson`, `perfect_lesson`, `first_review`, `unit:<id>`, `streak:<dias>`, `xp:<total>`.
