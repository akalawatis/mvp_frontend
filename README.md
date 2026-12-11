# Hábitos com Streaks e Gamificação - Frontend

Uma SPA (Single Page Application) para criar e acompanhar hábitos, feita em HTML, CSS e JavaScript puros. Ela consome a API do projeto [mvp_backend](https://github.com/akalawatis/mvp_backend) e transforma a rotina em jogo: cada check-in rende XP, sequências e níveis, com um visual de dashboard gamificado em tema escuro.

## Funcionalidades

- **Perfil** na barra lateral: nome editável, nível, título e barra de progresso de XP até o próximo nível.
- **Categorias** com cor própria, que também funcionam como filtro da lista de hábitos. Dá para criar novas.
- **Cards de hábitos** com dificuldade, frequência (diária ou semanal com meta), sequência atual e indicação de "feito hoje".
- **Check-in em um clique** pelo card, com aviso do XP ganho (bônus e multiplicadores) e de subida de nível.
- **Indicadores no topo**: hábitos completados hoje, maior sequência, XP total e check-ins da semana.
- **Painel de detalhes** (drawer) de cada hábito:
  - estatísticas: sequência atual, recorde, taxa de conclusão em 30 dias e progresso da semana;
  - mapa de calor dos últimos 30 dias;
  - histórico com observações e opção de desfazer um check-in;
  - check-in retroativo (até 3 dias atrás) com observação;
  - editar, arquivar/reativar e excluir o hábito.
- **Status do servidor** em tempo real: se a API cair, a tela fica esmaecida e bloqueada; quando ela volta, os dados recarregam sozinhos.

## Tecnologias

- HTML5 (`<dialog>`, Popover API)
- CSS3 puro, sem framework: variáveis, grid e flexbox
- JavaScript (ES2022) puro, sem bibliotecas, com Fetch API

## Como executar

**Não há dependências para instalar** e não é preciso servidor local: o front roda abrindo o `index.html` direto no navegador.

### 1. Subir a API

O front precisa do backend rodando em `http://127.0.0.1:8000`. Siga o "Como executar" do [README do backend](https://github.com/akalawatis/mvp_backend#como-executar).

### 2. Abrir o front

```bash
git clone https://github.com/akalawatis/mvp_frontend.git
```

Depois, abra o arquivo `index.html` no navegador (duplo clique no arquivo, ou arrastar para uma aba).

No canto superior direito aparece **"Servidor online"** quando a API foi encontrada. Se aparecer "Servidor offline", confira se o backend está rodando; a tela atualiza sozinha em até 5 segundos depois que ele sobe.

### Backend em outro endereço

Se a API estiver em outra porta ou endereço, altere `API_BASE_URL` em `js/config.js`:

```js
const Config = { API_BASE_URL: "http://127.0.0.1:8000" };
```

### Navegador

Use uma versão recente (de 2024 em diante) do Chrome, Edge, Firefox ou Safari. O projeto usa recursos modernos como `<dialog>`, Popover API, `color-mix()` e o atributo `inert`.

## Rotas da API usadas

As 14 rotas da API são chamadas pelo front:

| Método | Rota                                         | Onde é chamada na tela                                                  |
| ------ | -------------------------------------------- | ----------------------------------------------------------------------- |
| GET    | `/`                                          | Status "Servidor online/offline" (a cada 5 segundos)                    |
| GET    | `/profile`                                   | Perfil na barra lateral (ao abrir e depois de cada check-in)            |
| PUT    | `/profile`                                   | Editar o nome no perfil (botão ✎)                                       |
| GET    | `/categories`                                | Lista de categorias na barra lateral e select do formulário de hábito   |
| POST   | `/categories`                                | Botão "Adicionar categoria"                                             |
| GET    | `/habits`                                    | Grade de hábitos (filtros de categoria e "mostrar hábitos desativados") |
| POST   | `/habits`                                    | Botão "Adicionar hábito"                                                |
| GET    | `/habits/{habit_id}`                         | Abrir os detalhes de um hábito                                          |
| PATCH  | `/habits/{habit_id}`                         | Editar (✎) e arquivar/reativar no painel de detalhes                    |
| DELETE | `/habits/{habit_id}`                         | Excluir (🗑) no painel de detalhes                                      |
| GET    | `/habits/{habit_id}/stats`                   | Sequência e progresso nos cards e estatísticas do painel de detalhes    |
| POST   | `/habits/{habit_id}/checkins`                | "Fazer check-in" no card e "Registrar" (retroativo) no painel           |
| GET    | `/habits/{habit_id}/checkins`                | Mapa de calor e histórico dos últimos 30 dias no painel                 |
| DELETE | `/habits/{habit_id}/checkins/{checkin_date}` | "Desfazer check-in" no card e "Desfazer" no histórico                   |

## Estrutura do projeto

```
index.html           # página única: layout, dialogs e painel de detalhes
css/
├── base.css         # variáveis (cores e espaçamentos), reset e regras globais
├── layout.css       # grade barra lateral + painel, estados de carregando e offline
└── components.css   # botões, cards, badges, dialogs, painel de detalhes e toast
js/
├── config.js        # endereço da API
├── api.js           # ApiFetch: request() central + uma função por rota
├── ui.js            # toast e funções de data
├── profile.js       # perfil na barra lateral
├── categories.js    # lista/filtro de categorias e dialog de criação
├── habits.js        # grade de cards, indicadores e dialog de criar/editar hábito
├── checkins.js      # check-in e desfazer pelo card, toast de XP
├── drawer.js        # painel de detalhes (mapa de calor, histórico e ações)
└── main.js          # inicialização, status do servidor e reconexão
```

## Decisões técnicas

- **Uma classe por responsabilidade e uma camada de API**: cada área da tela tem sua classe (`Profile`, `Categories`, `Habits`, `Drawer`...) e todas as chamadas passam pelo `ApiFetch.request()`, que trata os erros e transforma o `detail` da API numa mensagem para o usuário.
- **Delegação de eventos**: um único listener na grade em vez de um por card. Como os cards são recriados a cada atualização, os botões continuam funcionando sem registrar listeners de novo.
- **`textContent`**: o que o usuário digita (nome do hábito, observação) nunca é interpretado como HTML.
- **Datas no fuso local**: `new Date("2026-12-09")` é interpretado como UTC e no Brasil vira o dia 8. Por isso as datas são montadas com `getFullYear()`, `getMonth()` e `getDate()`.
- **Carregamento em paralelo e reconexão**: perfil, categorias e hábitos carregam juntos (`Promise.all`) e a tela aparece de uma vez, com fade. Se o servidor cai, a tela esmaece e fica inativa (`inert`) em vez de apagar os dados; quando ele volta, tudo recarrega sozinho.
