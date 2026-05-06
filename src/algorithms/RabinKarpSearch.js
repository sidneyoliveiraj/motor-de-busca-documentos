'use strict';

const SearchStrategy = require('./SearchStrategy');

// BASE=256 porque o charset ASCII tem 256 caracteres; primo grande pra reduzir colisões
const BASE = 256;
const MOD = 1_000_000_007;

class RabinKarpSearch extends SearchStrategy {
  search(texto, padrao) {
    const inicio = performance.now();
    const posicoes = [];
    const N = texto.length;
    const M = padrao.length;

    if (M === 0 || M > N) {
      return { posicoes: [], ocorrencias: 0, tempoMs: performance.now() - inicio, encontrado: false };
    }

    // h = BASE^(M-1) % MOD
    let h = 1;
    for (let i = 0; i < M - 1; i++) {
      h = (h * BASE) % MOD;
    }

    let hashPadrao = 0;
    let hashJanela = 0;

    for (let i = 0; i < M; i++) {
      hashPadrao = (BASE * hashPadrao + padrao.charCodeAt(i)) % MOD;
      hashJanela = (BASE * hashJanela + texto.charCodeAt(i)) % MOD;
    }

    for (let i = 0; i <= N - M; i++) {
      if (hashPadrao === hashJanela) {
        // confirma char a char pra evitar falso positivo
        let j = 0;
        while (j < M && texto[i + j] === padrao[j]) {
          j++;
        }
        if (j === M) {
          posicoes.push(i);
        }
      }

      if (i < N - M) {
        hashJanela = (BASE * (hashJanela - texto.charCodeAt(i) * h) + texto.charCodeAt(i + M)) % MOD;
        if (hashJanela < 0) hashJanela += MOD;
      }
    }

    return {
      posicoes,
      ocorrencias: posicoes.length,
      tempoMs: performance.now() - inicio,
      encontrado: posicoes.length > 0,
    };
  }
}

module.exports = RabinKarpSearch;
