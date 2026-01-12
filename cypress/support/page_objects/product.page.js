class ProductPage {
  // Clica no swatch (quando existir)
  clicarSwatch(valor) {
    cy.get('body').then(($body) => {
      const cls = `.button-variable-item-${valor}`;
      if ($body.find(cls).length) {
        cy.get(cls, { timeout: 20000 })
          .first()
          .scrollIntoView()
          .click({ force: true });
        cy.wait(200);
      }
    });
  }

  // Força o select oculto (quando existir) - o que o WooCommerce realmente usa
  setSelectSeExistir(posicao, valor) {
    cy.get('body').then(($body) => {
      const $selects = $body.find('.variations select');
      if ($selects.length > posicao) {
        cy.get('.variations select')
          .eq(posicao)
          .then(($sel) => {
            // Tenta selecionar ignorando maiúsculas/minúsculas
            const opts = [...$sel[0].options].map(o => o.value);
            const match = opts.find(v => (v || '').toLowerCase() === valor.toLowerCase());

            if (match) {
              cy.wrap($sel).select(match, { force: true });
              cy.wrap($sel).trigger('change', { force: true });
              cy.wait(200);
            }
          });
      }
    });
  }

  selecionarVariacao(size, color) {
    // 1) tenta clicar nos swatches (visual)
    this.clicarSwatch(size);
    this.clicarSwatch(color);

    // 2) força também os selects ocultos (estado real do WooCommerce)
    // Normalmente: select[0] = Size, select[1] = Color
    this.setSelectSeExistir(0, size);
    this.setSelectSeExistir(1, color);

    // 3) valida que agora NÃO precisa mais selecionar variação
    cy.get('button.single_add_to_cart_button', { timeout: 20000 })
      .should('exist')
      .should(($btn) => {
        const needsSelection = $btn.hasClass('wc-variation-selection-needed');
        const unavailable = $btn.hasClass('wc-variation-is-unavailable');
        const disabled = $btn.is(':disabled') || $btn.hasClass('disabled');

        expect(needsSelection, 'Variação reconhecida pelo WooCommerce').to.eq(false);
        expect(unavailable, 'Combinação disponível').to.eq(false);
        expect(disabled, 'Botão comprar habilitado').to.eq(false);
      });
  }

  definirQuantidade(qtd) {
    cy.get('input.qty', { timeout: 20000 })
      .clear({ force: true })
      .type(String(qtd), { force: true });
  }

  adicionarAoCarrinho() {
    cy.get('button.single_add_to_cart_button', { timeout: 20000 })
      .should('exist')
      .and('not.be.disabled')
      .click({ force: true });
  }

  irParaCarrinho() {
    cy.visit('/carrinho/');
  }
}

export default new ProductPage();
