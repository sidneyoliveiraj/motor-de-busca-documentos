'use strict';

const express = require('express');
const multer = require('multer');
const { context, trace, SpanStatusCode } = require('@opentelemetry/api');
const { metrics, getTracer } = require('../telemetry/setup');

const NaiveSearch = require('../algorithms/NaiveSearch');
const RabinKarpSearch = require('../algorithms/RabinKarpSearch');
const KMPSearch = require('../algorithms/KMPSearch');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'text/plain' || file.originalname.endsWith('.txt')) {
      cb(null, true);
    } else {
      cb(new Error('Apenas arquivos TXT são aceitos'));
    }
  },
});

const strategies = {
  naive: new NaiveSearch(),
  'rabin-karp': new RabinKarpSearch(),
  kmp: new KMPSearch(),
};

router.post('/search', upload.single('arquivo'), async (req, res) => {
  const tracer = getTracer();
  const parentSpan = tracer.startSpan('search-request');
  const parentCtx = trace.setSpan(context.active(), parentSpan);

  try {
    const algoritmo = req.body.algoritmo || 'naive';
    const padrao = req.body.padrao || '';

    // span: leitura do arquivo
    const readSpan = tracer.startSpan('read-file', {}, parentCtx);
    let texto;
    try {
      if (!req.file) {
        readSpan.setStatus({ code: SpanStatusCode.ERROR, message: 'No file provided' });
        readSpan.end();
        parentSpan.end();
        return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
      }
      texto = req.file.buffer.toString('utf-8');
      readSpan.setAttribute('file.size_bytes', req.file.size);
      readSpan.setAttribute('file.name', req.file.originalname);
    } finally {
      readSpan.end();
    }

    const N = texto.length;
    const M = padrao.length;

    console.log(JSON.stringify({ event: 'search_start', algoritmo, N, M, timestamp: new Date().toISOString() }));

    metrics.documentSizeChars.observe({ algorithm: algoritmo }, N);

    if (!strategies[algoritmo]) {
      parentSpan.setStatus({ code: SpanStatusCode.ERROR, message: 'Unknown algorithm' });
      parentSpan.end();
      return res.status(400).json({ error: `Algoritmo desconhecido: ${algoritmo}` });
    }

    if (!padrao || M === 0) {
      parentSpan.end();
      return res.status(400).json({ error: 'O termo de busca não pode ser vazio.' });
    }

    // span: execução do algoritmo
    const execSpan = tracer.startSpan('execute-algorithm', {
      attributes: { algorithm: algoritmo, 'text.length': N, 'pattern.length': M },
    }, parentCtx);

    let resultado;
    try {
      resultado = strategies[algoritmo].search(texto, padrao);
      execSpan.setAttribute('search.occurrences', resultado.ocorrencias);
      execSpan.setAttribute('search.found', resultado.encontrado);
      execSpan.setAttribute('search.duration_ms', resultado.tempoMs);
    } finally {
      execSpan.end();
    }

    // span: monta a resposta
    const formatSpan = tracer.startSpan('format-result', {}, parentCtx);
    let response;
    try {
      response = {
        encontrado: resultado.encontrado,
        ocorrencias: resultado.ocorrencias,
        posicoes: resultado.posicoes.slice(0, 200), // limita pra não estourar o payload com a Bíblia
        tempoMs: parseFloat(resultado.tempoMs.toFixed(4)),
        N,
        M,
        algoritmo,
      };
    } finally {
      formatSpan.end();
    }

    const foundStr = String(resultado.encontrado);
    metrics.searchDurationMs.observe({ algorithm: algoritmo, found: foundStr }, resultado.tempoMs);
    metrics.searchRequestsTotal.inc({ algorithm: algoritmo, found: foundStr });

    console.log(JSON.stringify({
      event: 'search_end',
      algoritmo,
      tempoMs: response.tempoMs,
      ocorrencias: resultado.ocorrencias,
      timestamp: new Date().toISOString(),
    }));

    parentSpan.setStatus({ code: SpanStatusCode.OK });
    res.json(response);
  } catch (err) {
    parentSpan.setStatus({ code: SpanStatusCode.ERROR, message: err.message });
    console.error('Search error:', err);
    res.status(500).json({ error: 'Erro interno no servidor.' });
  } finally {
    parentSpan.end();
  }
});

module.exports = router;
