describe('Blockchain - Real-World UI Verification + Difficulty Update', () => {
  const baseUrl = 'http://localhost:4200';

  const adminUser = {
    username: 'adm1',
    password: 'admin123'
  };

  const loginSession = (username: string, password: string) => {
    cy.session([username, password], () => {
      cy.visit(`${baseUrl}/login`);
      cy.get('[data-cy="login-username-input"]').type(username);
      cy.get('[data-cy="login-password-input"]').type(password);
      cy.get('[data-cy="login-submit-btn"]').click();
      cy.url({ timeout: 10000 }).should('not.include', '/login');
    });
  };

  it('should verify blockchain UI elements (except Initialize/Validate) and update difficulty', () => {
    loginSession(adminUser.username, adminUser.password);

    cy.visit(`${baseUrl}/blockchain`);
    cy.url({ timeout: 10000 }).should('include', '/blockchain');
    cy.get('.dashboard-container', { timeout: 10000 }).should('be.visible');
    cy.get('.sidebar', { timeout: 10000 }).should('be.visible');
    cy.get('.main-content', { timeout: 10000 }).should('be.visible');

    // Stats cards (dynamic values: assert exists and non-empty)
    const stats = [
      'stat-block-height',
      'stat-difficulty',
      'stat-pending-tx',
      'stat-blockchain-transactions'
    ];

    stats.forEach((dataCy) => {
      cy.get(`[data-cy="${dataCy}"]`, { timeout: 20000 })
        .should('be.visible')
        .find('.stat-value')
        .invoke('text')
        .then((text) => {
          expect(text.trim().length).to.be.greaterThan(0);
        });
    });

    // Network status / blocks section (assert structure exists)
    cy.get('.status-card').should('be.visible');
    cy.get('.status-card .status-header h2')
      .should('be.visible')
      .invoke('text')
      .then((text) => {
        expect(text.trim().length).to.be.greaterThan(0);
      });
    cy.get('.blocks-section').should('be.visible');
    cy.get('.blocks-section h2')
      .should('be.visible')
      .invoke('text')
      .then((text) => {
        expect(text.trim().length).to.be.greaterThan(0);
      });

    cy.get('.blocks-section .table-header', { timeout: 20000 }).should('be.visible');
    cy.get('.blocks-section .table-header .col').should('have.length.at.least', 4);

    // Latest blocks rows (dynamic data: assert fields exist and not empty)
    cy.get('.blocks-section .blocks-table .table-row', { timeout: 20000 })
      .should('have.length.at.least', 1);

    cy.get('.blocks-section .blocks-table .table-row', { timeout: 20000 }).first().within(() => {
      cy.get('.block-number')
        .invoke('text')
        .then((t) => expect(t.trim().length).to.be.greaterThan(0));

      cy.get('.col.hash')
        .first()
        .invoke('text')
        .then((t) => expect(t.trim().length).to.be.greaterThan(0));

      // Timestamp column (4th col in the row)
      cy.get('.col')
        .eq(3)
        .invoke('text')
        .then((t) => expect(t.trim().length).to.be.greaterThan(0));

      cy.get('.tx-count')
        .invoke('text')
        .then((t) => expect(t.trim().length).to.be.greaterThan(0));
    });

    // IMPORTANT: do not click "Initialize Blockchain" or "Validate" (excluded by requirement)

    // Update difficulty (same style as complete-user-journey.cy.ts)
    cy.contains('button, a', /modify\s*difficulty|difficulty|change/i, { matchCase: false })
      .first()
      .click({ force: true });

    cy.get('input#new-difficulty, input[type="number"], input[type="text"]', { timeout: 10000 })
      .first()
      .clear()
      .type('4');

    cy.on('window:alert', (text) => {
      expect(text).to.include('Difficulty');
    });

    cy.contains('button', /update\s*difficulty|update|confirm|save/i, { matchCase: false })
      .click({ force: true });

    // After update, difficulty stat should still render a value
    cy.get('[data-cy="stat-difficulty"] .stat-value', { timeout: 20000 })
      .invoke('text')
      .then((text) => {
        expect(text.trim().length).to.be.greaterThan(0);
      });
  });
});
