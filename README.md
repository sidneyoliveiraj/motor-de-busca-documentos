# Motor de Busca em Documentos 8-D

Trabalho prático de Algoritmos Avançados. A ideia é uma aplicação web onde você faz upload de um TXT, escolhe o algoritmo e pesquisa um termo. Mostra se encontrou, quantas vezes, em quais posições, o tempo em ms e os tamanhos N e M.

## Algoritmos

Todos seguem o Strategy Pattern — cada um é uma classe separada herdando de `SearchStrategy`. Nenhum usa `indexOf()` ou `includes()`.

- **Força Bruta** — O(N·M) — testa o padrão em cada posição do texto
- **Rabin-Karp** — O(N+M) esperado — compara hashes de janelas do texto
- **KMP** — O(N+M) garantido — tabela de falhas pra nunca retroceder no texto

## Como rodar

Precisa do Docker instalado.

```bash
docker-compose up --build
```

Na primeira vez demora porque baixa as imagens. Depois:

- App: http://localhost:3000
- Grafana: http://localhost:3001
- Prometheus: http://localhost:9090

O Grafana já abre com o dashboard pronto, sem precisar de login.

Para parar: `Ctrl+C` e depois `docker-compose down`.

## Rodar só o app (sem Docker)

```bash
npm install
npm start
```

O app funciona em `localhost:3000`, mas sem o Grafana (dashboard não aparece).

## Testes

```bash
npm test
```

33 testes no total, 11 por algoritmo.

## Estrutura

```
motor-de-busca/
├── src/
│   ├── algorithms/   # os 3 algoritmos + SearchStrategy base
│   ├── routes/       # POST /api/search
│   ├── telemetry/    # OpenTelemetry + métricas Prometheus
│   └── app.js
├── public/
│   └── index.html
├── documents/        # TXTs de teste
├── grafana/          # dashboard + provisioning
├── docker-compose.yml
└── package.json
```

## Observabilidade

- 1 trace por busca com 3 spans: leitura do arquivo, execução do algoritmo e formatação da resposta
- Métricas `search_duration_ms`, `search_requests_total` e `document_size_chars` expostas em `/metrics`
- Log JSON no início e no fim de cada busca

## Documentos para testar (exigidos pelo enunciado)

- Bíblia (~4MB) — ótimo pra ver diferença de tempo entre os algoritmos
- Os Lusíadas (Camões) — testa acentuação
- A Catedral e o Bazar (Eric S. Raymond)
- + 1 obra à escolha do grupo
