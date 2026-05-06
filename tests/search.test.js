'use strict';

const NaiveSearch = require('../src/algorithms/NaiveSearch');
const RabinKarpSearch = require('../src/algorithms/RabinKarpSearch');
const KMPSearch = require('../src/algorithms/KMPSearch');

const strategies = {
  'Força Bruta (Naive)': new NaiveSearch(),
  'Rabin-Karp': new RabinKarpSearch(),
  'KMP': new KMPSearch(),
};

const cases = [
  { texto: 'hello world', padrao: 'world', expected: [6], desc: 'match no final' },
  { texto: 'hello world', padrao: 'hello', expected: [0], desc: 'match no inicio' },
  { texto: 'abababab', padrao: 'abab', expected: [0, 2, 4], desc: 'multiplas ocorrencias sobrepostas' },
  { texto: 'aaaaaa', padrao: 'aa', expected: [0, 1, 2, 3, 4], desc: 'padrao repetitivo' },
  { texto: 'abcabc', padrao: 'abc', expected: [0, 3], desc: 'duas ocorrencias' },
  { texto: 'hello', padrao: 'xyz', expected: [], desc: 'sem ocorrencia' },
  { texto: 'abc', padrao: 'abcd', expected: [], desc: 'padrao maior que texto' },
  { texto: 'a', padrao: 'a', expected: [0], desc: 'texto e padrao de 1 char' },
  { texto: 'aaaa', padrao: 'a', expected: [0, 1, 2, 3], desc: 'padrao de 1 char repetido' },
  { texto: 'AABAACAADAABAABA', padrao: 'AABA', expected: [0, 9, 12], desc: 'caso classico KMP' },
  { texto: 'Este é um texto com acentuação', padrao: 'acentuação', expected: [20], desc: 'caracteres especiais' },
];

let passed = 0;
let failed = 0;
const errors = [];

for (const [name, strategy] of Object.entries(strategies)) {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`Testando: ${name}`);
  console.log('='.repeat(50));

  for (const tc of cases) {
    const result = strategy.search(tc.texto, tc.padrao);
    const ok =
      JSON.stringify(result.posicoes) === JSON.stringify(tc.expected) &&
      result.ocorrencias === tc.expected.length &&
      result.encontrado === (tc.expected.length > 0) &&
      typeof result.tempoMs === 'number' &&
      result.tempoMs >= 0;

    if (ok) {
      console.log(`  PASS  [${tc.desc}]`);
      passed++;
    } else {
      console.log(`  FAIL  [${tc.desc}]`);
      console.log(`         texto   : "${tc.texto}"`);
      console.log(`         padrao  : "${tc.padrao}"`);
      console.log(`         esperado: ${JSON.stringify(tc.expected)}`);
      console.log(`         obtido  : ${JSON.stringify(result.posicoes)}`);
      failed++;
      errors.push({ algorithm: name, tc, result });
    }
  }
}

console.log(`\n${'='.repeat(50)}`);
console.log(`RESULTADO: ${passed} passaram, ${failed} falharam (total: ${passed + failed})`);
console.log('='.repeat(50));

if (failed > 0) {
  process.exit(1);
}
