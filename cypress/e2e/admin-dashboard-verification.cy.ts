describe('Admin Dashboard - Real-World Verification', () => {
  const baseUrl = 'http://localhost:4200';
  const adminUser = { username: 'adm1', password: 'admin123' };

  const loginSession = (username: string, password: string) => {
    cy.session(
      [username, password],
      () => {
        cy.visit(`${baseUrl}/login`);
        cy.get('[data-cy="login-username-input"]').type(username);
        cy.get('[data-cy="login-password-input"]').type(password);
        cy.get('[data-cy="login-submit-btn"]').click();
        cy.url({ timeout: 10000 }).should('not.include', '/login');
      },
      {
        validate() {
          cy.visit(`${baseUrl}/dashboard`);
          cy.url().should('include', '/dashboard');
        }
      }
    );
  };

  beforeEach(() => {
    loginSession(adminUser.username, adminUser.password);
  });

  it('should display dashboard with all metrics populated', () => {
    cy.visit(`${baseUrl}/dashboard`);
    cy.get('.dashboard-container', { timeout: 10000 }).should('be.visible');

    const statIds = [
      'total-users', 'total-wallets', 'total-balance', 'blockchain-height',
      'total-transactions', 'total-staked', 'network-health', 'connected-peers'
    ];

    statIds.forEach((id) => {
      cy.get(`[data-cy="stat-${id}"]`, { timeout: 20000 })
        .should('be.visible')
        .find('[data-cy="stat-value"]')
        .should('exist')
        .invoke('text')
        .then((text) => {
          expect(text.trim().length, `${id} should have content`).to.be.greaterThan(0);
        });
    });
  });

  it('should logout and clear session', () => {
    cy.visit(`${baseUrl}/settings`);
    cy.get('[data-cy="settings-logout-btn"]')
      .should('be.visible')
      .click();
    
    cy.url({ timeout: 10000 }).should('include', '/login');

    // Verify session cleared
    cy.visit(`${baseUrl}/dashboard`);
    cy.url().should('include', '/login');
  });
});