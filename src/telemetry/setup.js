'use strict';

const { NodeSDK } = require('@opentelemetry/sdk-node');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');
const { Resource } = require('@opentelemetry/resources');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { trace } = require('@opentelemetry/api');
const client = require('prom-client');

const register = new client.Registry();
client.collectDefaultMetrics({ register });

const searchDurationMs = new client.Histogram({
  name: 'search_duration_ms',
  help: 'Duration of search execution in milliseconds',
  labelNames: ['algorithm', 'found'],
  buckets: [0.1, 0.5, 1, 5, 10, 50, 100, 500, 1000, 5000],
  registers: [register],
});

const searchRequestsTotal = new client.Counter({
  name: 'search_requests_total',
  help: 'Total number of search requests',
  labelNames: ['algorithm', 'found'],
  registers: [register],
});

const documentSizeChars = new client.Histogram({
  name: 'document_size_chars',
  help: 'Size of uploaded documents in characters',
  labelNames: ['algorithm'],
  buckets: [100, 1000, 10000, 50000, 100000, 500000, 1000000, 5000000],
  registers: [register],
});

function initTelemetry() {
  const endpoint =
    process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://otel-collector:4318/v1/traces';

  const sdk = new NodeSDK({
    resource: new Resource({ 'service.name': 'motor-de-busca' }),
    traceExporter: new OTLPTraceExporter({ url: endpoint }),
    instrumentations: [
      getNodeAutoInstrumentations({
        '@opentelemetry/instrumentation-fs': { enabled: false },
        '@opentelemetry/instrumentation-dns': { enabled: false },
      }),
    ],
  });

  try {
    sdk.start();
    console.log('OpenTelemetry SDK started, exporting to', endpoint);
  } catch (err) {
    console.warn('OpenTelemetry SDK failed to start:', err.message);
  }

  process.on('SIGTERM', () =>
    sdk.shutdown().catch(console.error).finally(() => process.exit(0))
  );
}

function getTracer() {
  return trace.getTracer('motor-de-busca', '1.0.0');
}

module.exports = {
  initTelemetry,
  register,
  metrics: { searchDurationMs, searchRequestsTotal, documentSizeChars },
  getTracer,
};
