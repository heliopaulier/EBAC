class CartPage {
  validarCarrinhoComItens() {
    // Garante que estamos no carrinho
    cy.url().should('include', '/carrinho');

    // O formulário existe
    cy.get('form.woocommerce-cart-form', { timeout: 20000 })
      .should('be.visible');

    // Itens do carrinho (layout por DIV, não TR)
    cy.get('.cart_item', { timeout: 20000 })
      .should('have.length.greaterThan', 0);
  }

  validarQuantidadeItens(quantidade) {
    cy.get('.cart_item', { timeout: 20000 })
      .should('have.length', quantidade);
  }

  irParaCheckout() {
    // Botão do seu layout
    // Seletor padrão WooCommerce (mais confiável do que texto)
    cy.get('a.checkout-button', { timeout: 20000 })
      .should('be.visible')
      .click({ force: true });
  }
}

export default new CartPage();
