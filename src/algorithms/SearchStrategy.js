'use strict';

class SearchStrategy {
  search(texto, padrao) {
    throw new Error('search() precisa ser implementado na subclasse');
  }
}

module.exports = SearchStrategy;
