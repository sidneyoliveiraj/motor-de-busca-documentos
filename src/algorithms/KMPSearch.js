'use strict';

const SearchStrategy = require('./SearchStrategy');

class KMPSearch extends SearchStrategy {
  // monta a tabela de falhas do KMP
  _buildFailureTable(padrao) {
    const M = padrao.length;
    const table = new Array(M).fill(0);
    let len = 0;
    let i = 1;

    while (i < M) {
      if (padrao[i] === padrao[len]) {
        len++;
        table[i] = len;
        i++;
      } else if (len !== 0) {
        len = table[len - 1];
      } else {
        table[i] = 0;
        i++;
      }
    }

    return table;
  }

  search(texto, padrao) {
    const inicio = performance.now();
    const posicoes = [];
    const N = texto.length;
    const M = padrao.length;

    if (M === 0 || M > N) {
      return { posicoes: [], ocorrencias: 0, tempoMs: performance.now() - inicio, encontrado: false };
    }

    const table = this._buildFailureTable(padrao);
    let i = 0;
    let j = 0;

    while (i < N) {
      if (texto[i] === padrao[j]) {
        i++;
        j++;
      }

      if (j === M) {
        posicoes.push(i - j);
        j = table[j - 1];
      } else if (i < N && texto[i] !== padrao[j]) {
        if (j !== 0) {
          j = table[j - 1];
        } else {
          i++;
        }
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

module.exports = KMPSearch;
