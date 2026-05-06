'use strict';

const SearchStrategy = require('./SearchStrategy');

class NaiveSearch extends SearchStrategy {
  search(texto, padrao) {
    const inicio = performance.now();
    const posicoes = [];
    const N = texto.length;
    const M = padrao.length;

    if (M === 0 || M > N) {
      return { posicoes: [], ocorrencias: 0, tempoMs: performance.now() - inicio, encontrado: false };
    }

    for (let i = 0; i <= N - M; i++) {
      let j = 0;
      while (j < M && texto[i + j] === padrao[j]) {
        j++;
      }
      if (j === M) {
        posicoes.push(i);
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

module.exports = NaiveSearch;
