# Testes de Performance com k6 — API de eCommerce

Projeto de testes de carga com [k6](https://grafana.com/docs/k6/latest/) sobre a
[E-commerce Performance Lab API](https://github.com/tiagotaq/ecommerce_performance_lab_api).

Há dois testes:

| Teste | Modelo de carga | Jornada simulada |
|---|---|---|
| [modelo-fechado.test.js](test/k6/tests/modelo-fechado.test.js) | **Fechado** (quantidade de VUs, executor `ramping-vus`) | Novo cliente: cadastro → login → catálogo → carrinho → pedido → acompanhamento |
| [modelo-aberto.test.js](test/k6/tests/modelo-aberto.test.js) | **Aberto** (throughput, executor `ramping-arrival-rate`) | Cliente já cadastrado: login → listagem → busca → detalhe do produto → meus pedidos |

SLO avaliado (definido no enunciado, para todos os endpoints): **latência média de até 400 ms** e **no máximo 1% de erros da aplicação**.

### Entregáveis

| # | Entregável | Onde está |
|---|---|---|
| 1 | Repositório no GitHub | https://github.com/labittencourt/pos-graduacao-k6 |
| 2 | HTML do web dashboard | [test/k6/results/relatorio-modelo-aberto.html](test/k6/results/relatorio-modelo-aberto.html) e [test/k6/results/relatorio-modelo-fechado.html](test/k6/results/relatorio-modelo-fechado.html) |
| 3 | Bônus: evidências dos endpoints fora do SLO | [docs/evidencias-bonus.pdf](docs/evidencias-bonus.pdf) (resumo na [seção 4](#4-resultados-e-endpoints-problemáticos-bônus)) |

> **Como abrir os dashboards HTML:** o GitHub não exibe arquivos HTML como página, e ao clicar no link aparece o código-fonte. Para ver o dashboard, abra o link, clique em **Download raw file** (ícone de download no canto superior direito do arquivo) e abra o arquivo baixado no navegador. Quem clonou o repositório pode abrir direto `test/k6/results/relatorio-modelo-aberto.html`. O PDF de evidências abre direto no GitHub.

### Índice

1. [Como executar](#1-como-executar): pré-requisitos, subir a API, rodar os testes e variáveis de ambiente
2. [Estrutura do projeto](#2-estrutura-do-projeto)
3. [Onde cada conceito foi aplicado](#3-onde-cada-conceito-foi-aplicado)
   - [3.1 Ramp-up e Ramp-down (stages)](#31-ramp-up-e-ramp-down-stages)
   - [3.2 Think Time (sleep)](#32-think-time-sleep)
   - [3.3 Checks](#33-checks)
   - [3.4 Thresholds](#34-thresholds)
   - [3.5 Geração dinâmica de dados únicos](#35-geração-dinâmica-de-dados-únicos)
   - [3.6 Reaproveitamento de dados de outra request](#36-reaproveitamento-de-dados-de-outra-request)
   - [3.7 Variáveis de ambiente](#37-variáveis-de-ambiente)
   - [3.8 Massa de dados com SharedArray (Data Driven Test)](#38-massa-de-dados-em-arquivo-externo-com-sharedarray-data-driven-test)
   - [3.9 Função setup](#39-função-setup)
   - [3.10 Métricas customizadas](#310-métricas-customizadas)
   - [3.11 Carga com modelo fechado (VUs)](#311-carga-com-modelo-fechado-quantidade-de-usuários-virtuais)
   - [3.12 Carga com modelo aberto (throughput)](#312-carga-com-modelo-aberto-throughput)
   - [3.13 Modularização](#313-modularização)
   - [3.14 Outros recursos do k6 utilizados](#314-outros-recursos-do-k6-utilizados)
4. [Resultados e endpoints problemáticos (bônus)](#4-resultados-e-endpoints-problemáticos-bônus)

---

## 1. Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) 18+ (para rodar a API)
- [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) (testado com k6 v2.4.0)
  - Windows: `winget install k6 --source winget` ou `choco install k6`
  - macOS: `brew install k6`
  - Linux: ver a documentação oficial

### Subir a API

```bash
git clone https://github.com/tiagotaq/ecommerce_performance_lab_api.git
cd ecommerce_performance_lab_api
npm install
npm start          # API em http://localhost:3000
```

> A API guarda tudo em memória. Reinicie-a entre uma execução e outra para começar com a massa original.

### Rodar os testes (a partir da raiz deste repositório)

```bash
# Modelo fechado (padrão: 20 VUs, 30s de ramp-up, 1m de platô, 20s de ramp-down)
k6 run test/k6/tests/modelo-fechado.test.js

# Modelo aberto (padrão: 20 iterações/s no platô)
k6 run test/k6/tests/modelo-aberto.test.js
```

> **Resultado esperado:** com a carga padrão, os dois testes terminam com **thresholds violados** (o k6 mostra `✗` no resumo e sai com código `99`). Isso é **intencional**: a carga padrão foi escolhida para expor os endpoints da API que não atendem ao SLO, descritos na [seção 4](#4-resultados-e-endpoints-problemáticos-bônus). Para ver todos os thresholds passando, rode o smoke test abaixo.

Smoke test rápido (carga mínima, para validar o ambiente):

```bash
k6 run -e VUS=2 -e RAMP_UP=5s -e STEADY=10s -e RAMP_DOWN=5s test/k6/tests/modelo-fechado.test.js
```

Relatório HTML (dashboard nativo do k6):

```bash
# Linux/macOS
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=test/k6/results/relatorio.html k6 run test/k6/tests/modelo-aberto.test.js
```

```powershell
# Windows PowerShell
$env:K6_WEB_DASHBOARD="true"; $env:K6_WEB_DASHBOARD_EXPORT="test/k6/results/relatorio.html"; k6 run test/k6/tests/modelo-aberto.test.js
```

A pasta [test/k6/results](test/k6/results) já contém os relatórios das execuções descritas na seção 4. Para visualizá-los, abra os arquivos baixados ou clonados no navegador; veja o aviso em [Entregáveis](#entregáveis).

### Variáveis de ambiente disponíveis

| Variável | Padrão | Uso |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | Endereço da API |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@ecommerce.local` / `123456` | Usuário usado no `setup()` |
| `VUS` | `20` | Pico de VUs (modelo fechado) |
| `RATE` | `20` | Iterações por segundo no platô (modelo aberto) |
| `PRE_ALLOCATED_VUS` / `MAX_VUS` | `20` / `100` | VUs disponíveis para o modelo aberto manter o throughput |
| `RAMP_UP` / `STEADY` / `RAMP_DOWN` | `30s` / `1m` / `20s` | Duração dos estágios (os dois modelos) |
| `THINK_TIME_MIN` / `THINK_TIME_MAX` | `1` / `3` | Faixa do think time, em segundos |
| `SLO_LATENCIA_MS` | `400` | Limite de latência média usado nos thresholds |

---

## 2. Estrutura do projeto

```
docs/
├── evidencias-bonus.pdf   # documento de evidências do bônus (entregável 3)
├── evidencias-bonus.html  # mesmo documento em HTML
└── img/                   # prints dos dashboards usados no documento
test/k6/
├── config/
│   ├── env.js             # leitura das variáveis de ambiente (com valores padrão)
│   └── thresholds.js      # critérios de aceite (SLO) globais e por endpoint
├── data/
│   ├── usuarios.json      # massa de usuários já cadastrados (Data Driven)
│   └── buscas.json        # massa de buscas: termo, categoria e faixa de preço
├── requests/              # uma função por endpoint, agrupadas por domínio
│   ├── auth.js
│   ├── produtos.js
│   ├── carrinho.js
│   └── pedidos.js
├── flows/                 # jornadas de negócio que combinam as requests
│   ├── preparacao.js      # lógica do setup()
│   ├── jornadaCompra.js   # usada pelo modelo fechado
│   └── jornadaNavegacao.js# usada pelo modelo aberto
├── utils/
│   ├── geradores.js       # geração de dados únicos
│   ├── massa.js           # SharedArray com os arquivos de data/
│   ├── metricas.js        # métricas customizadas
│   └── thinkTime.js       # think time aleatório (sleep)
├── tests/                 # pontos de entrada executados pelo `k6 run`
│   ├── modelo-fechado.test.js
│   └── modelo-aberto.test.js
└── results/               # relatórios HTML das execuções
```

---

## 3. Onde cada conceito foi aplicado

### 3.1 Ramp-up e Ramp-down (stages)

Os dois testes usam `stages` com três fases: subida, platô e descida.

- **Modelo fechado** — [modelo-fechado.test.js:14-18](test/k6/tests/modelo-fechado.test.js#L14-L18): a quantidade de VUs sobe de 0 até `VUS` (ramp-up), se mantém no platô (`STEADY`) e desce até 0 (ramp-down). O `gracefulRampDown: '20s'` dá tempo para as iterações em andamento terminarem durante a descida.
- **Modelo aberto** — [modelo-aberto.test.js:17-21](test/k6/tests/modelo-aberto.test.js#L17-L21): aqui o `target` é a **taxa de iterações por segundo**, que sobe de 0 até `RATE`, se mantém e desce até 0.

### 3.2 Think Time (sleep)

- A função `pensar()` em [thinkTime.js:6-8](test/k6/utils/thinkTime.js#L6-L8) chama `sleep()` com um tempo aleatório entre `THINK_TIME_MIN` e `THINK_TIME_MAX`. O sorteio evita que todos os VUs disparem requisições sincronizadas.
- Ela é chamada entre as etapas da jornada de compra ([jornadaCompra.js:22](test/k6/flows/jornadaCompra.js#L22), [:28](test/k6/flows/jornadaCompra.js#L28), [:35](test/k6/flows/jornadaCompra.js#L35), [:39](test/k6/flows/jornadaCompra.js#L39), [:56](test/k6/flows/jornadaCompra.js#L56), [:62](test/k6/flows/jornadaCompra.js#L62)) e no fim da jornada de navegação com um intervalo menor, de 0,5 a 1 s ([jornadaNavegacao.js:34](test/k6/flows/jornadaNavegacao.js#L34)).

### 3.3 Checks

Cada função da pasta [requests/](test/k6/requests) valida a resposta com `check()`: o status HTTP e o conteúdo do corpo. Exemplos:

- [auth.js:25-28](test/k6/requests/auth.js#L25-L28): login retorna 200 **e** um `token` do tipo string.
- [produtos.js:35-38](test/k6/requests/produtos.js#L35-L38): o detalhe do produto retorna o mesmo `id` que foi pedido.
- [carrinho.js:11-15](test/k6/requests/carrinho.js#L11-L15): o carrinho passa a conter o produto adicionado.
- [pedidos.js:11-14](test/k6/requests/pedidos.js#L11-L14): o pedido é criado com status `PENDING`.
- [preparacao.js:16](test/k6/flows/preparacao.js#L16): o `setup()` verifica se a API está no ar e aborta o teste com `fail()` se não estiver.

### 3.4 Thresholds

Definidos em [config/thresholds.js](test/k6/config/thresholds.js) e importados pelos dois testes (`thresholds: thresholdsCompra` no fechado e `thresholds: thresholdsCatalogo` no aberto):

- **Globais**: `http_req_duration` com `avg<400` (latência média do SLO), `http_req_failed` com `rate<0.01` (no máximo 1% de erros) e `checks` > 95%.
- **Por endpoint**: os mesmos limites de latência média e de erros, aplicados a cada rota com a tag `name` (ex.: `http_req_duration{name:GET /products}` e `http_req_failed{name:GET /orders}`). Assim o resumo do k6 mostra exatamente **qual rota** quebra o SLO — foi o que permitiu identificar os endpoints do bônus.
- **Sobre métricas customizadas**: `tempo_busca_produtos`, `tempo_checkout` e `taxa_sucesso_pedidos`.

Se algum threshold for violado, o k6 termina com código de saída `99`, o que permite usar o teste como critério de aprovação em um pipeline de CI.

### 3.5 Geração dinâmica de dados únicos

[geradores.js](test/k6/utils/geradores.js): `sufixoUnico()` ([linha 6](test/k6/utils/geradores.js#L6)) combina `Date.now()`, o id global do VU (`exec.vu.idInTest`), o número da iteração (`exec.vu.iterationInScenario`) e um trecho aleatório. Com ele:

- `gerarUsuario()` ([linha 13](test/k6/utils/geradores.js#L13)) cria nome, **e-mail** e senha únicos. O e-mail não pode se repetir, pois a API devolve `409 E-mail já cadastrado`. É usado a cada iteração em [jornadaCompra.js:16](test/k6/flows/jornadaCompra.js#L16) para o `POST /auth/register`.
- `gerarProduto()` ([linha 22](test/k6/utils/geradores.js#L22)) cria um produto com nome único, usado no `setup()`.

A métrica `usuarios_cadastrados` conta quantos cadastros únicos foram feitos com sucesso.

### 3.6 Reaproveitamento de dados de outra request

- **Token JWT**: o token retornado pelo `POST /auth/login` ([auth.js:29](test/k6/requests/auth.js#L29)) é guardado em [jornadaCompra.js:19](test/k6/flows/jornadaCompra.js#L19) e enviado no cabeçalho `Authorization: Bearer <token>` ([auth.js:33](test/k6/requests/auth.js#L33)) nas chamadas de carrinho e pedidos.
- **Token por VU (modelo aberto)**: em [jornadaNavegacao.js:11-20](test/k6/flows/jornadaNavegacao.js#L11-L20) cada VU faz login uma vez e reaproveita o token em todas as iterações seguintes.
- **Id do produto**: o `id` de um item retornado por `GET /search/products` é usado para chamar `GET /products/:id` ([jornadaCompra.js:34-36](test/k6/flows/jornadaCompra.js#L34-L36)).
- **Id do pedido**: o `id` retornado por `POST /orders` ([jornadaCompra.js:53](test/k6/flows/jornadaCompra.js#L53)) é usado em `GET /orders/:id` ([linha 60](test/k6/flows/jornadaCompra.js#L60)).
- **Dados do setup**: o token do admin e o id do produto criados no `setup()` chegam à função default como parâmetro (`dadosSetup.produtoCheckoutId`, [jornadaCompra.js:45](test/k6/flows/jornadaCompra.js#L45)).

### 3.7 Variáveis de ambiente

Centralizadas em [config/env.js](test/k6/config/env.js): todas são lidas de `__ENV` com um valor padrão (`__ENV.VUS || 20`), então o teste roda sem nenhuma flag e pode ser ajustado com `k6 run -e NOME=valor`. Controlam URL da API, credenciais do admin, quantidade de VUs, throughput, duração dos estágios, think time e o próprio SLO (tabela na seção 1).

### 3.8 Massa de dados em arquivo externo com SharedArray (Data Driven Test)

[utils/massa.js](test/k6/utils/massa.js) lê os arquivos da pasta [data/](test/k6/data) com `open()` dentro de um `SharedArray` ([linhas 6-12](test/k6/utils/massa.js#L6-L12)). O arquivo é carregado **uma única vez** e compartilhado entre os VUs, sem uma cópia em memória para cada VU.

- [buscas.json](test/k6/data/buscas.json): cada iteração sorteia uma linha (termo, categoria e faixa de preço) para montar os filtros de `GET /products` e `GET /search/products` ([jornadaCompra.js:26](test/k6/flows/jornadaCompra.js#L26), [jornadaNavegacao.js:23](test/k6/flows/jornadaNavegacao.js#L23)).
- [usuarios.json](test/k6/data/usuarios.json): no modelo aberto, cada VU faz login com um usuário diferente do arquivo, escolhido pelo id do VU ([jornadaNavegacao.js:17](test/k6/flows/jornadaNavegacao.js#L17)).

### 3.9 Função setup

Os dois testes exportam `setup()` ([modelo-fechado.test.js:25](test/k6/tests/modelo-fechado.test.js#L25), [modelo-aberto.test.js:27](test/k6/tests/modelo-aberto.test.js#L27)), que delega para `preparar()` em [flows/preparacao.js](test/k6/flows/preparacao.js). Ela roda **uma vez**, antes dos VUs começarem, e:

1. verifica se a API está disponível (`GET /status`) e aborta o teste se não estiver;
2. autentica o administrador;
3. cria um produto exclusivo do teste com estoque alto. Os produtos do seed têm entre 20 e 219 unidades e esgotariam durante o teste, gerando `409 Estoque insuficiente` que não é problema de performance.

O objeto retornado (`{ adminToken, produtoCheckoutId }`) é recebido pela função default de cada VU.

### 3.10 Métricas customizadas

Declaradas em [utils/metricas.js](test/k6/utils/metricas.js), com os três tipos principais:

| Métrica | Tipo | O que mede | Onde é alimentada |
|---|---|---|---|
| `tempo_checkout` | Trend | Tempo de adicionar ao carrinho + criar o pedido | [jornadaCompra.js:47](test/k6/flows/jornadaCompra.js#L47) |
| `tempo_busca_produtos` | Trend | Latência só das rotas de catálogo | [produtos.js:16](test/k6/requests/produtos.js#L16) e [:29](test/k6/requests/produtos.js#L29) |
| `pedidos_criados` | Counter | Pedidos criados com sucesso | [jornadaCompra.js:52](test/k6/flows/jornadaCompra.js#L52) |
| `usuarios_cadastrados` | Counter | Usuários únicos cadastrados | [jornadaCompra.js:18](test/k6/flows/jornadaCompra.js#L18) |
| `taxa_sucesso_pedidos` | Rate | % de tentativas de pedido com sucesso | [jornadaCompra.js:50](test/k6/flows/jornadaCompra.js#L50) |

As métricas aparecem na seção `CUSTOM` do resumo do k6, e três delas têm thresholds.

### 3.11 Carga com modelo fechado (quantidade de usuários virtuais)

[modelo-fechado.test.js](test/k6/tests/modelo-fechado.test.js) usa o executor **`ramping-vus`**. A carga é definida pelo número de VUs: cada VU só inicia uma nova iteração quando termina a anterior. Se a API ficar lenta, a vazão cai junto, porque os VUs ficam esperando as respostas. É o modelo adequado para simular um número conhecido de usuários simultâneos.

### 3.12 Carga com modelo aberto (throughput)

[modelo-aberto.test.js](test/k6/tests/modelo-aberto.test.js) usa o executor **`ramping-arrival-rate`** com `timeUnit: '1s'`. A carga é definida pela **taxa de chegada** (`RATE` iterações por segundo), independentemente do tempo de resposta. Se a API ficar lenta, o k6 aloca mais VUs (de `PRE_ALLOCATED_VUS` até `MAX_VUS`) para manter o throughput. Quando nem isso basta, as iterações não iniciadas aparecem na métrica `dropped_iterations`. É o modelo adequado para simular tráfego que chega à API independentemente do estado dela, como em um site aberto ao público.

### 3.13 Modularização

O código é separado em camadas (estrutura na seção 2):

- **config/**: parâmetros e critérios de aceite;
- **requests/**: uma função por endpoint, com URL, tag `name` e checks. Nenhum teste monta URL diretamente;
- **flows/**: jornadas de negócio que combinam as requests;
- **utils/**: funções de apoio (geradores, massa, métricas, think time);
- **tests/**: arquivos curtos que só definem `options` (executor, stages e thresholds), `setup()` e qual jornada executar.

Os dois testes reaproveitam os mesmos módulos de request, setup, massa e thresholds. Um novo cenário (ex.: teste de estresse) seria apenas um novo arquivo em `tests/`.

### 3.14 Outros recursos do k6 utilizados

Recursos que não estavam na lista obrigatória, mas aparecem no código:

- **Groups (`group()`)**: separam cada jornada em etapas de negócio, e o resumo do k6 mostra os checks e o tempo de cada etapa (métrica `group_duration`).
  - Jornada de compra: `01. Cadastro e login`, `02. Navegação no catálogo`, `03. Checkout` e `04. Acompanhamento do pedido` ([jornadaCompra.js:15](test/k6/flows/jornadaCompra.js#L15), [:25](test/k6/flows/jornadaCompra.js#L25), [:42](test/k6/flows/jornadaCompra.js#L42), [:58](test/k6/flows/jornadaCompra.js#L58)).
  - Jornada de navegação: `Navegação no catálogo` e `Meus pedidos` ([jornadaNavegacao.js:22](test/k6/flows/jornadaNavegacao.js#L22), [:30](test/k6/flows/jornadaNavegacao.js#L30)).
- **Tags (`tags: { name: ... }`)**: toda requisição recebe uma tag `name` com o método e a rota no formato do Swagger (ex.: `GET /products/:id`). Sem ela, cada id diferente na URL viraria uma série separada nas métricas. É essa tag que permite os thresholds por endpoint da seção 3.4. As métricas `tempo_busca_produtos` também recebem uma tag `endpoint` ([produtos.js:16](test/k6/requests/produtos.js#L16)).
- **Módulo `k6/execution`**: dá acesso ao id global do VU e ao número da iteração. É usado para gerar dados únicos ([geradores.js:6-11](test/k6/utils/geradores.js#L6-L11)) e para escolher um usuário diferente da massa para cada VU ([jornadaNavegacao.js:17](test/k6/flows/jornadaNavegacao.js#L17)).
- **`fail()`**: interrompe o teste no `setup()` quando a API está fora do ar ou o admin não consegue se autenticar, em vez de gerar uma carga inteira de erros sem sentido ([preparacao.js:16-25](test/k6/flows/preparacao.js#L16-L25)).
- **`gracefulRampDown`**: no modelo fechado, dá 20 s para as iterações em andamento terminarem durante a descida de VUs. Como uma jornada de compra leva cerca de 12 s, esse tempo evita que jornadas sejam interrompidas no meio ([modelo-fechado.test.js:19](test/k6/tests/modelo-fechado.test.js#L19)).
- **Web dashboard**: o relatório HTML é gerado pelo dashboard nativo do k6, ativado pelas variáveis `K6_WEB_DASHBOARD` e `K6_WEB_DASHBOARD_EXPORT` (seção 1).

---

## 4. Resultados e endpoints problemáticos (bônus)

Execuções feitas localmente com os parâmetros padrão (relatórios em [test/k6/results](test/k6/results)).

SLO do enunciado: **latência média de até 400 ms** e **até 1% de erros da aplicação**.

Em uma execução de baixa carga (smoke, 2 VUs) **todos os thresholds passaram**: todas as rotas ficaram abaixo de 120 ms, sem erros. Com a carga padrão, quatro endpoints violaram o SLO:

| Endpoint | Problema | Latência média | Taxa de erros | Teste que evidenciou |
|---|---|---|---|---|
| `POST /orders` | **Erros** abruptos | 60 ms ✓ | **69,2%** ✗ (101 de 146 com `503`) a ~10–14 req/s | Modelo fechado |
| `GET /orders` | **Erros** que crescem com a carga | 59 ms ✓ | **25,1%** ✗ (412 de 1.643 com `503`) a ~60–80 req/s | Modelo aberto |
| `GET /search/products` | **Latência** abrupta | **1,59 s** ✗ (~4x o SLO) | 0% ✓ | Modelo aberto |
| `GET /products` | **Latência** que cresce com a carga | **674 ms** ✗ | 0% ✓ | Modelo aberto |

> **Documento de evidências completo:** [docs/evidencias-bonus.pdf](docs/evidencias-bonus.pdf) (também em [HTML](docs/evidencias-bonus.html)). Para cada endpoint, ele mostra a request realizada (trecho do código do teste e URL), as métricas acima do esperado, a evolução em janelas de 10 s, a distribuição de códigos HTTP, prints dos dashboards e a reprodução manual com `curl`, incluindo a resposta `503` capturada.

Os demais endpoints (`GET /products/:id`, `POST /cart/items`, `GET /orders/:id`, login e cadastro) ficaram bem abaixo de 400 ms de média e sem erros em todas as execuções.

Os erros contabilizados são **erros da própria aplicação** (`503 Falha temporária ao processar a solicitação`), e não erros causados pelo teste. Todas as requisições enviadas são válidas: na carga baixa, as mesmas chamadas retornam 100% de sucesso, e nenhum endpoint retornou erros de validação (`400`), autenticação (`401`), conflito (`409`) ou rota inexistente (`404`). O e-mail único por cadastro e o produto com estoque alto criado no `setup()` existem justamente para evitar erros `409` provocados pelo próprio teste.

Observações:

- O comportamento depende da **vazão total** que chega à API (requisições por segundo somando todas as rotas), não do número de VUs. Por isso o modelo aberto, que impõe um throughput, evidenciou mais problemas do que o modelo fechado.
- Os erros de `POST /orders` e `GET /orders` são **intermitentes** (respostas 503 aleatórias), não falhas de regra de negócio: a mesma requisição funciona na carga baixa.
- No modelo aberto houve `dropped_iterations`: com a latência das buscas chegando a 2 s, nem os VUs extras foram suficientes para manter as 20 iterações/s.
