describe('Settings - Simple Tests', () => {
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

  beforeEach(() => {
    cy.on('uncaught:exception', (err, runnable) => {
      if (err.message.includes('document') || err.message.includes('null')) {
        return false;
      }
      return true;
    });
  });

  it('should set light mode, verify FR/AR/ES + RTL sidebar, then logout', () => {
    loginSession(adminUser.username, adminUser.password);

    cy.visit(`${baseUrl}/settings`);
    cy.url({ timeout: 10000 }).should('include', '/settings');
    cy.get('[data-cy="settings-page"]', { timeout: 10000 }).should('be.visible');

    // Light mode ("white")
    cy.get('[data-cy="settings-theme-light"]').click({ force: true });
    cy.get('html').should('have.class', 'light-theme');

    // French
    cy.get('[data-cy="settings-language-fr"]').click({ force: true });
    cy.get('html').should('have.attr', 'lang', 'fr');
    cy.get('html').should('have.attr', 'dir', 'ltr');
    cy.get('[data-cy="settings-title"]').should('contain.text', 'Paramètres');
    cy.get('.sidebar .nav-item.active span').should('contain.text', 'Paramètres');

    // Arabic (RTL) + sidebar flips to the other side
    cy.get('[data-cy="settings-language-ar"]').click({ force: true });
    cy.get('html').should('have.attr', 'lang', 'ar');
    cy.get('html').should('have.attr', 'dir', 'rtl');
    cy.get('[data-cy="settings-title"]').should('contain.text', 'الإعدادات');
    cy.get('.sidebar .nav-item.active span').should('contain.text', 'الإعدادات');

    // Sidebar should be on the right in RTL.
    // Avoid asserting computedStyle.left === 'auto' because browsers may resolve it to a pixel value.
    cy.window().then((win) => {
      cy.get('.sidebar').then(($sidebar) => {
        const rect = $sidebar[0].getBoundingClientRect();
        expect(Math.round(rect.right), 'sidebar right edge').to.eq(win.innerWidth);
        expect(rect.left, 'sidebar left edge').to.be.greaterThan(win.innerWidth - rect.width - 2);
      });
    });

    cy.get('.main-content').should(($main) => {
      const style = getComputedStyle($main[0]);
      expect(style.marginRight, 'main-content margin-right').to.eq('260px');
    });

    // Spanish
    cy.get('[data-cy="settings-language-es"]').click({ force: true });
    cy.get('html').should('have.attr', 'lang', 'es');
    cy.get('html').should('have.attr', 'dir', 'ltr');
    cy.get('[data-cy="settings-title"]').should('contain.text', 'Configuración');
    cy.get('.sidebar .nav-item.active span').should('contain.text', 'Configuración');

    // Logout
    cy.get('[data-cy="settings-logout-btn"]').click({ force: true });
    cy.url({ timeout: 10000 }).should('include', '/login');
  });
});
