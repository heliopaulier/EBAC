/// <reference types="cypress" />

import homePage from '../support/page_objects/home.page';
import productPage from '../support/page_objects/product.page';
import cartPage from '../support/page_objects/cart.page';
import checkoutPage from '../support/page_objects/checkout.page';

context('Exercicio - Testes End-to-end - Fluxo de pedido', () => {
  /*
    Como cliente
    Quero acessar a Loja EBAC
    Para fazer um pedido de 4 produtos
    Fazendo a escolha dos produtos
    Adicionando ao carrinho
    Preenchendo todas opções no checkout
    E validando minha compra ao final
  */

  const dadosCheckout = {
    nome: 'Helio',
    sobrenome: 'Paulier',
    endereco: 'Rua Exemplo, 123',
    cidade: 'Sao Paulo',
    cep: '01001000',
    telefone: '11999999999',
    email: `helio.qa+${Date.now()}@email.com`,
    pais: 'BR',
    estado: 'SP',
  };

  beforeEach(() => {
    homePage.visitarLoja();
  });

  it('Deve fazer um pedido na loja Ebac Shop de ponta a ponta', () => {
    const alvo = 4; // quantidade de produtos a adicionar
    let adicionados = 0;
    let indice = 0;
    const maxTentativas = 30; // evita loop infinito se a loja estiver sem estoque

    // Função que tenta adicionar 1 produto por vez, pulando indisponíveis
    const tentarAdicionar = () => {
      // Segurança: evita ficar tentando para sempre
      if (indice >= maxTentativas) {
        throw new Error(
          `Não foi possível adicionar ${alvo} produtos após ${maxTentativas} tentativas. Possível falta de estoque no ambiente.`
        );
      }

      // Se já adicionou o que precisava, encerra a etapa de adição
      if (adicionados >= alvo) {
        cy.log(`OK: ${adicionados} produtos adicionados ao carrinho.`);
        return;
      }

      cy.log(`Tentativa ${indice + 1}: abrindo produto índice ${indice}`);

      homePage.visitarLoja();
      homePage.abrirProdutoPorIndice(indice);

      // Tenta configurar variações e adicionar. Se falhar, pula para o próximo produto.
      cy.then(() => {
        return cy
          .wrap(null)
          .then(() => {
            productPage.configurarVariacoesSeExistirem();
            productPage.definirQuantidade(1);
            productPage.adicionarAoCarrinho();
          })
          .then(() => {
            // Após adicionar com sucesso, vai para o carrinho (mais robusto do que depender do "View cart")
            productPage.irParaCarrinho();

            adicionados++;
            cy.log(`Produto adicionado com sucesso. Total agora: ${adicionados}`);

            // Próximo índice para não repetir o mesmo produto
            indice++;

            // Continua tentando até completar 4
            return tentarAdicionar();
          })
          .catch((err) => {
            // Produto indisponível / variação sem estoque / botão não habilitou etc.
            cy.log(`Produto índice ${indice} indisponível. Pulando. Motivo: ${err.message}`);

            // Avança índice e tenta o próximo
            indice++;
            return tentarAdicionar();
          });
      });
    };

    // Inicia a sequência de adição
    tentarAdicionar();

    // Depois de adicionar 4, segue fluxo carrinho -> checkout -> finalização
    cy.then(() => {
      homePage.abrirCarrinho();
      cartPage.validarCarrinhoComItens();
      cartPage.irParaCheckout();

      checkoutPage.preencherDadosFaturamento(dadosCheckout);
      checkoutPage.selecionarPag
