# Uso de IA no Desenvolvimento

Usei o Claude Code em alguns momentos do desenvolvimento pra tirar dúvidas e entender melhor partes específicas do projeto.

---

## Prompts principais

### Prompt 1 — Entender o KMP

> "Não estou conseguindo entender como a tabela de falhas do KMP funciona. Como eu implemento o _buildFailureTable sem usar indexOf? O que exatamente cada posição da tabela guarda?"

A IA explicou que cada posição da tabela guarda o tamanho do maior prefixo que também é sufixo até aquela posição do padrão. Com isso entendi por que o índice `i` no texto nunca precisa voltar — só o `j` (índice no padrão) que recua usando a tabela. Depois implementei sozinho com base nisso.

### Prompt 2 — Dúvida no Rabin-Karp

> "No Rabin-Karp eu tô tendo muitos falsos positivos. Meu MOD é 101. Isso pode ser o problema? Como funciona o hash rolante na prática?"

A IA confirmou que MOD pequeno aumenta muito a chance de colisão e sugeriu usar um primo grande. Troquei para `1_000_000_007` e os falsos positivos sumiram. Também entendi por que mesmo com hash igual ainda precisa verificar char a char.

### Prompt 3 — Configurar OpenTelemetry no Node.js

> "Como eu configuro o OpenTelemetry pra exportar traces via OTEL Collector e métricas pro Prometheus no mesmo projeto Node.js? Tenho dúvida de onde inicializar o SDK."

A IA explicou que o SDK precisa ser inicializado antes de qualquer `require` (inclusive o Express), senão a instrumentação automática não funciona. Também mostrou como criar spans filhos passando o contexto pai corretamente.

### Prompt 4 — Dashboard Grafana não aparecia

> "Meu dashboard do Grafana não está carregando automaticamente via provisioning. O arquivo datasources.yaml está certo mas o dashboard não aparece. O que pode ser?"

A IA identificou que o caminho da pasta de dashboards no `dashboards.yaml` estava errado. Depois de corrigir o path o provisioning passou a funcionar direto no `docker-compose up`.

---

## O que a IA ajudou a produzir ou aprender

- A lógica da tabela de falhas do KMP ficou muito mais clara depois da explicação — consegui implementar entendendo o que estava fazendo
- Entendi por que o MOD no Rabin-Karp precisa ser um primo grande pra evitar colisão
- Aprendi a ordem correta de inicialização do OpenTelemetry SDK no Node.js
- Entendi como o provisioning do Grafana funciona com os arquivos yaml

---

## O que foi corrigido ou ajustado manualmente

- O `MOD` do Rabin-Karp troquei de `101` para `1_000_000_007` depois de perceber os falsos positivos nos testes
- Adicionei o `.slice(0, 200)` nas posições retornadas porque em testes com a Bíblia o payload ficava muito grande
- Corrigi o path do provisioning do Grafana que a IA tinha passado errado na explicação

---

## Onde a IA errou ou foi genérica demais

- Na explicação do OpenTelemetry mencionou `SEMRESATTRS_SERVICE_NAME` de `@opentelemetry/semantic-conventions` mas essa constante está deprecated na versão atual — usei a string `'service.name'` direto
- Quando perguntei sobre o docker-compose não mencionou o problema de race condition entre os containers — descobri isso na prática quando o app subia antes do OTEL Collector e dava erro de conexão
