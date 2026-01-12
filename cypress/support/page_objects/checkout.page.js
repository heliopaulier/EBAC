class CheckoutPage {
  preencherDadosFaturamento(dados) {
    cy.get('#billing_first_name', { timeout: 20000 }).clear().type(dados.nome);
    cy.get('#billing_last_name').clear().type(dados.sobrenome);

    cy.get('#billing_address_1').clear().type(dados.endereco);
    cy.get('#billing_city').clear().type(dados.cidade);
    cy.get('#billing_postcode').clear().type(dados.cep);

    cy.get('#billing_phone').clear().type(dados.telefone);
    cy.get('#billing_email').clear().type(dados.email);

    cy.get('body').then(($body) => {
      if ($body.find('#billing_country').length) {
        cy.get('#billing_country').select(dados.pais, { force: true });
      }
      if ($body.find('#billing_state').length) {
        const $state = $body.find('#billing_state');
        if ($state.is('select')) {
          cy.get('#billing_state').select(dados.estado, { force: true });
        } else {
          cy.get('#billing_state').clear().type(dados.estado);
        }
      }
    });
  }

  selecionarPagamentoPorTransferencia() {
    cy.get('body').then(($body) => {
      if ($body.find('#payment_method_bacs').length) {
        cy.get('#payment_method_bacs').check({ force: true });
      } else if ($body.find('#payment_method_cod').length) {
        cy.get('#payment_method_cod').check({ force: true });
      }
    });
  }

  finalizarPedido() {
    // Aceita termos (obrigatório)
    cy.get('body').then(($body) => {
      if ($body.find('#terms').length) {
        cy.get('#terms').check({ force: true });
      } else if ($body.find('input[name="terms"]').length) {
        cy.get('input[name="terms"]').check({ force: true });
      }
    });

    cy.get('#place_order', { timeout: 20000 })
      .should('be.visible')
      .click({ force: true });
  }

  validarPedidoRealizado() {
    cy.url({ timeout: 30000 }).should('include', 'order-received');

    cy.get('body', { timeout: 30000 }).should(($body) => {
      const ok =
        $body.find('.woocommerce-notice--success').length > 0 ||
        $body.find('.woocommerce-order').length > 0;

      expect(ok, 'Página de pedido concluído exibida').to.eq(true);
    });
  }
}

export default new CheckoutPage();
