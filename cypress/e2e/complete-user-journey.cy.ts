describe('BioChain Admin Panel - Complete E2E Journey', () => {
  const baseUrl = 'http://localhost:4200';
  
  const testUser = {
    username: `user_${Date.now()}`,
    email: `test_${Date.now()}@biochain.com`,
    password: 'TestPass123!',
    fullName: 'Test User Full Name',
    phoneNumber: '+212700000000'
  };

  const adminUser = {
    username: 'adm1',
    password: 'admin123'
  };

  // Helper function to create and restore login session
  const loginSession = (username, password) => {
    cy.session([username, password], () => {
      cy.visit(`${baseUrl}/login`);
      cy.get('[data-cy="login-username-input"]').type(username);
      cy.get('[data-cy="login-password-input"]').type(password);
      cy.get('[data-cy="login-submit-btn"]').click();
      cy.url().should('not.include', '/login', { timeout: 10000 });
    });
  };

  // Helper function for one-time login (without session caching)
  const login = (username, password) => {
    cy.visit(`${baseUrl}/login`);
    cy.get('[data-cy="login-username-input"]').type(username);
    cy.get('[data-cy="login-password-input"]').type(password);
    cy.get('[data-cy="login-submit-btn"]').click();
    cy.url().should('not.include', '/login', { timeout: 10000 });
  };

  describe('Complete User Registration Journey', () => {
    it('should complete registration, login, and access dashboard flow', () => {
      // REGISTER
      cy.visit(`${baseUrl}/register`);
      cy.get('[data-cy="register-username-input"]').type(testUser.username);
      cy.get('[data-cy="register-email-input"]').type(testUser.email);
      cy.get('[data-cy="register-fullName-input"]').type(testUser.fullName);
      cy.get('[data-cy="register-phoneNumber-input"]').type(testUser.phoneNumber);
      cy.get('[data-cy="register-password-input"]').type(testUser.password);
      cy.get('[data-cy="register-confirmPassword-input"]').type(testUser.password);
      cy.get('[data-cy="register-submit-btn"]').click();
      
      // Wait for redirect or success
      cy.url({ timeout: 10000 }).should('satisfy', (url) => 
        url.includes('/dashboard') || url.includes('/login')
      );

      // LOGIN (if redirected to login)
      cy.url().then((url) => {
        if (url.includes('/login')) {
          cy.get('[data-cy="login-username-input"]').type(testUser.username);
          cy.get('[data-cy="login-password-input"]').type(testUser.password);
          cy.get('[data-cy="login-submit-btn"]').click();
        }
      });

      // VERIFY DASHBOARD ACCESS
      cy.visit(`${baseUrl}/dashboard`, { timeout: 10000 });
      cy.get('.dashboard-container', { timeout: 10000 }).should('be.visible');
      cy.get('.sidebar').should('be.visible');
    });
  });

  describe('Registration Validation Tests', () => {
    it('should reject password mismatch', () => {
      cy.visit(`${baseUrl}/register`);
      cy.get('[data-cy="register-username-input"]').type('testuser123');
      cy.get('[data-cy="register-email-input"]').type('test@biochain.com');
      cy.get('[data-cy="register-password-input"]').type('Password123!');
      cy.get('[data-cy="register-confirmPassword-input"]').type('DifferentPass!');
      cy.get('[data-cy="register-submit-btn"]').click();
      
      cy.url().should('include', '/register');
    });

    it('should reject empty form submission', () => {
      cy.visit(`${baseUrl}/register`);
      cy.get('[data-cy="register-submit-btn"]').click();
      cy.url().should('include', '/register');
    });
  });

  describe('Login Validation Tests', () => {
    it('should reject invalid credentials', () => {
      cy.visit(`${baseUrl}/login`);
      cy.get('[data-cy="login-username-input"]').type('invaliduser');
      cy.get('[data-cy="login-password-input"]').type('wrongpassword');
      cy.get('[data-cy="login-submit-btn"]').click();
      
      cy.url().should('include', '/login');
    });

    it('should reject empty login form', () => {
      cy.visit(`${baseUrl}/login`);
      cy.get('[data-cy="login-submit-btn"]').click();
      cy.url().should('include', '/login');
    });
  });

  describe('Authentication & Authorization Flow', () => {
    it('should redirect unauthenticated users to login', () => {
      cy.clearAllLocalStorage();
      cy.clearAllSessionStorage();
      cy.visit(`${baseUrl}/dashboard`);
      cy.url({ timeout: 5000 }).should('include', '/login');
    });

    it('should allow authenticated users to access dashboard', () => {
      login(testUser.username, testUser.password);
      cy.visit(`${baseUrl}/dashboard`);
      cy.get('.dashboard-container', { timeout: 10000 }).should('be.visible');
    });
  });

  describe('Admin Dashboard - Complete Workflow', () => {
    // Use beforeEach to restore session before EACH test
    beforeEach(() => {
      loginSession(adminUser.username, adminUser.password);
    });

    it('should display all dashboard statistics', () => {
      cy.visit(`${baseUrl}/dashboard`);
      
      // Verify all stats are visible and have values
      const stats = [
        'total-users',
        'total-wallets',
        'total-balance',
        'blockchain-height',
        'total-transactions',
        'total-staked',
        'network-health',
        'connected-peers'
      ];

      stats.forEach(stat => {
        cy.get(`[data-cy="stat-${stat}"]`)
          .should('be.visible')
          .find('.stat-value')
          .should('not.be.empty');
      });
    });

    it('should navigate to and verify blockchain page', () => {
      cy.visit(`${baseUrl}/blockchain`);
      cy.url().should('include', '/blockchain');
      cy.get('.dashboard-container').should('be.visible');
      cy.wait(1000);
    });

    it('should display Block Height', () => {
      cy.visit(`${baseUrl}/blockchain`);
      cy.get('.dashboard-container').should('be.visible');
      cy.get('[data-cy="stat-block-height"]').should('be.visible');
      cy.get('[data-cy="stat-block-height"]').find('.stat-value').should('not.be.empty');
    });

    it('should display Difficulty', () => {
      cy.visit(`${baseUrl}/blockchain`);
      cy.get('.dashboard-container').should('be.visible');
      cy.get('[data-cy="stat-difficulty"]').should('be.visible');
      cy.get('[data-cy="stat-difficulty"]').find('.stat-value').should('not.be.empty');
    });

    it('should display Pending TX', () => {
      cy.visit(`${baseUrl}/blockchain`);
      cy.get('.dashboard-container').should('be.visible');
      cy.get('[data-cy="stat-pending-tx"]').should('be.visible');
      cy.get('[data-cy="stat-pending-tx"]').find('.stat-value').should('not.be.empty');
    });

    it('should display Transactions', () => {
      cy.visit(`${baseUrl}/blockchain`);
      cy.get('.dashboard-container').should('be.visible');
      cy.get('[data-cy="stat-blockchain-transactions"]').should('be.visible');
      cy.get('[data-cy="stat-blockchain-transactions"]').find('.stat-value').should('not.be.empty');
    });

    it('should update blockchain difficulty', () => {
      cy.visit(`${baseUrl}/blockchain`);
      cy.get('.dashboard-container').should('be.visible');
      cy.wait(1000);
      
      // Open difficulty modal
      cy.contains('button, a', /modify|difficulty|change/i, { matchCase: false })
        .first()
        .click({ force: true });
      
      cy.wait(500); // Wait for modal to open
      
      // Update difficulty
      cy.get('input[type="number"], input[type="text"]')
        .first()
        .clear()
        .type('4');
      
      cy.contains('button', /update|confirm|save/i, { matchCase: false })
        .click({ force: true });
      
      cy.wait(1500); // Wait for update to complete
      
      // Verify the alert appeared
      cy.on('window:alert', (text) => {
        expect(text).to.include('Difficulty');
      });
    });

    it('should navigate to and verify users page', () => {
      cy.visit(`${baseUrl}/users`);
      cy.url().should('include', '/users');
      cy.get('.dashboard-container').should('be.visible');
      cy.wait(1000);
    });
  });

  describe('STEP 9: Users Page Verification', () => {
    beforeEach(() => {
      loginSession(adminUser.username, adminUser.password);
      cy.visit(baseUrl + '/users', { timeout: 10000 });
      cy.url({ timeout: 10000 }).should('include', '/users');
      cy.get('.dashboard-container', { timeout: 10000 }).should('be.visible');
      // Wait longer for users table to load - table loads slowly
      cy.get('[data-cy="users-table-row"]', { timeout: 15000 }).should('have.length.greaterThan', 0);
    });

    const waitForUserDetailsModalReady = () => {
      cy.get('[data-cy="user-details-modal"]', { timeout: 10000 })
        .should('exist')
        .should(($el) => {
          const opacity = parseFloat(getComputedStyle($el[0]).opacity);
          expect(opacity, 'modal opacity').to.be.greaterThan(0.9);
        });
    };

    it('should display users table with data', () => {
      cy.get('.table-header').should('be.visible');
      cy.get('[data-cy="users-table-row"]').should('have.length.greaterThan', 0);
    });

    it('should display user full name', () => {
      cy.get('[data-cy="users-table-row"]').first().find('[data-cy="user-full-name"]').should('be.visible');
    });

    it('should display user email', () => {
      cy.get('[data-cy="users-table-row"]').first().find('[data-cy="user-email"]').should('not.be.empty');
    });

    it('should display user phone (optional field)', () => {
      // Phone is optional, so just check the element exists (may be empty)
      cy.get('[data-cy="users-table-row"]').first().find('[data-cy="user-phone"]').should('exist');
    });

    it('should display user status', () => {
      cy.get('[data-cy="users-table-row"]').first().find('[data-cy="user-status"]').should('be.visible');
    });

    it('should display created date', () => {
      cy.get('[data-cy="users-table-row"]').first().find('[data-cy="user-created-at"]').should('not.be.empty');
    });

    it('should view user details and display modal', () => {
      cy.get('[data-cy="users-table-row"]').first().find('[data-cy="view-user-btn"]').click();
      waitForUserDetailsModalReady();
      cy.get('[data-cy="modal-username"]').should('not.be.empty');
      cy.get('[data-cy="modal-email"]').should('not.be.empty');
      cy.get('[data-cy="modal-phone"]').should('exist'); // Phone is optional
      cy.get('[data-cy="modal-status"]').should('not.be.empty');
    });

    it('should export wallet details file', () => {
      cy.get('[data-cy="users-table-row"]').first().find('[data-cy="view-user-btn"]').click();
      waitForUserDetailsModalReady();
      cy.get('[data-cy="export-wallet-btn"]').should('exist').click({ force: true });
      cy.wait(1500); // Wait for file download
    });

    it('should close user details modal', () => {
      cy.get('[data-cy="users-table-row"]').first().find('[data-cy="view-user-btn"]').click();
      waitForUserDetailsModalReady();
      cy.get('[data-cy="modal-close-btn"]').click({ force: true });
      cy.get('[data-cy="user-details-modal"]', { timeout: 10000 }).should('not.exist');
    });
  });

  describe('STEP 10: Staking Page Verification', () => {
    beforeEach(() => {
      loginSession(adminUser.username, adminUser.password);
      cy.visit(baseUrl + '/staking', { timeout: 10000 });
      cy.url({ timeout: 10000 }).should('include', '/staking');
      cy.url().should('not.include', '/login');
      cy.get('.dashboard-container', { timeout: 10000 }).should('be.visible');
    });

    it('should navigate to staking page', () => {
      cy.url().should('include', '/staking');
      cy.get('.dashboard-container', { timeout: 10000 }).should('be.visible');
    });

    it('should display staking statistics', () => {
      cy.get('[data-cy="staking-section"]', { timeout: 20000 }).should('be.visible');

      const assertStatCardHasValue = (dataCy: string) => {
        cy.get(`[data-cy="${dataCy}"]`, { timeout: 20000 }).should('be.visible');
        cy.get(`[data-cy="${dataCy}"] .stat-value`, { timeout: 20000 })
          .should('exist')
          .invoke('text')
          .then((text) => {
            expect(text.trim().length).to.be.greaterThan(0);
          });
      };

      // Gestion du jalonnement (cards)
      assertStatCardHasValue('staking-stat-total-staked');
      assertStatCardHasValue('staking-stat-total-rewards');
      assertStatCardHasValue('staking-stat-active-stakes');
      assertStatCardHasValue('staking-stat-average-apy');

      // Actions
      cy.get('[data-cy="staking-actions"]', { timeout: 20000 }).should('be.visible');
      cy.get('[data-cy="staking-unlock-expired"]', { timeout: 20000 }).should('exist');
      cy.get('[data-cy="staking-distribute-rewards"]', { timeout: 20000 }).should('exist');

      // Enjeux actifs (table)
      cy.get('[data-cy="staking-active-stakes-section"]', { timeout: 20000 }).should('be.visible');
      cy.get('[data-cy="staking-active-stakes-table"]', { timeout: 20000 }).should('be.visible');
      cy.get('[data-cy="staking-active-stakes-header"] .col', { timeout: 20000 }).should('have.length.at.least', 4);

      cy.get('[data-cy="staking-active-stakes-row"]', { timeout: 20000 }).should('have.length.at.least', 1);
      cy.get('[data-cy="staking-active-stakes-row"]').first().within(() => {
        cy.get('[data-cy="staking-row-wallet"]').invoke('text').then((t) => expect(t.trim().length).to.be.greaterThan(0));
        cy.get('[data-cy="staking-row-staked-amount"]').invoke('text').then((t) => expect(t.trim().length).to.be.greaterThan(0));
        cy.get('[data-cy="staking-row-rewards"]').invoke('text').then((t) => expect(t.trim().length).to.be.greaterThan(0));
        cy.get('[data-cy="staking-row-actions"]').should('exist');
      });

      // Meilleurs jalonneurs
      cy.get('[data-cy="staking-top-stakers-section"]', { timeout: 20000 }).should('be.visible');
      cy.get('[data-cy="staking-top-stakers-grid"]', { timeout: 20000 }).should('be.visible');
      cy.get('[data-cy="staking-top-staker-card"]', { timeout: 20000 }).should('have.length.at.least', 1);
      cy.get('[data-cy="staking-top-staker-card"]').first().within(() => {
        cy.get('[data-cy="staking-top-staker-rank"]').invoke('text').then((t) => expect(t.trim().length).to.be.greaterThan(0));
        cy.get('[data-cy="staking-top-staker-address"]').invoke('text').then((t) => expect(t.trim().length).to.be.greaterThan(0));
        cy.get('[data-cy="staking-top-staker-amount"]').invoke('text').then((t) => expect(t.trim().length).to.be.greaterThan(0));
        cy.get('[data-cy="staking-top-staker-count"]').invoke('text').then((t) => expect(t.trim().length).to.be.greaterThan(0));
      });
    });
  });

  describe('Settings Page Verification (Theme, Languages, Logout)', () => {
    beforeEach(() => {
      loginSession(adminUser.username, adminUser.password);
      cy.visit(baseUrl + '/settings', { timeout: 10000 });
      cy.url({ timeout: 10000 }).should('include', '/settings');
      cy.url().should('not.include', '/login');
      cy.get('[data-cy="settings-page"]', { timeout: 10000 }).should('be.visible');
    });

    it('should switch to light mode, test FR/AR/ES languages, then logout', () => {
      // Theme: Light ("white" mode)
      cy.get('[data-cy="settings-theme-light"]').click({ force: true });
      cy.get('html').should('have.class', 'light-theme');
      cy.get('html').should('not.have.class', 'dark-theme');

      cy.window().then((win) => {
        expect(win.localStorage.getItem('biochain-theme')).to.eq('light');
      });

      // Language: French
      cy.get('[data-cy="settings-language-fr"]').click({ force: true });
      cy.get('html').should('have.attr', 'lang', 'fr');
      cy.get('html').should('have.attr', 'dir', 'ltr');
      cy.get('[data-cy="settings-title"]').should('contain.text', 'Paramètres');
      cy.window().then((win) => {
        expect(win.localStorage.getItem('biochain-language')).to.eq('fr');
      });

      // Language: Arabic (RTL)
      cy.get('[data-cy="settings-language-ar"]').click({ force: true });
      cy.get('html').should('have.attr', 'lang', 'ar');
      cy.get('html').should('have.attr', 'dir', 'rtl');
      cy.get('[data-cy="settings-title"]').should('contain.text', 'الإعدادات');
      cy.window().then((win) => {
        expect(win.localStorage.getItem('biochain-language')).to.eq('ar');
      });

      // Language: Spanish
      cy.get('[data-cy="settings-language-es"]').click({ force: true });
      cy.get('html').should('have.attr', 'lang', 'es');
      cy.get('html').should('have.attr', 'dir', 'ltr');
      cy.get('[data-cy="settings-title"]').should('contain.text', 'Configuración');
      cy.window().then((win) => {
        expect(win.localStorage.getItem('biochain-language')).to.eq('es');
      });

      // Logout
      cy.get('[data-cy="settings-logout-btn"]').click({ force: true });
      cy.url({ timeout: 10000 }).should('include', '/login');
      cy.window().then((win) => {
        expect(win.localStorage.getItem('authToken')).to.be.null;
        expect(win.localStorage.getItem('userRole')).to.be.null;
      });
    });
  });
});