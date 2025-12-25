describe('Admin Dashboard - Real-World Verification (No Fixed Values)', () => {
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

  it('should login, verify dashboard stats exist, then logout', () => {
    loginSession(adminUser.username, adminUser.password);

    cy.visit(`${baseUrl}/dashboard`);
    cy.url({ timeout: 10000 }).should('include', '/dashboard');
    cy.get('.dashboard-container', { timeout: 10000 }).should('be.visible');

    // Metrics are dynamic: only assert cards exist and values are not empty.
    const statIds = [
      'total-users',
      'total-wallets',
      'total-balance',
      'blockchain-height',
      'total-transactions',
      'total-staked',
      'network-health',
      'connected-peers'
    ];

    statIds.forEach((id) => {
      cy.get(`[data-cy="stat-${id}"]`, { timeout: 20000 })
        .should('be.visible')
        .find('.stat-value')
        .invoke('text')
        .then((text) => {
          expect(text.trim().length).to.be.greaterThan(0);
        });
    });

    // Logout using stable selector on Settings page
    cy.visit(`${baseUrl}/settings`);
    cy.get('[data-cy="settings-page"]', { timeout: 10000 }).should('be.visible');
    cy.get('[data-cy="settings-logout-btn"]').click({ force: true });
    cy.url({ timeout: 10000 }).should('include', '/login');
  });
});
