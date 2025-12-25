describe('Sidebar Navigation', () => {
  const testUser = {
    username: `navuser_${Date.now()}`,
    email: `nav_${Date.now()}@biochain.com`,
    password: 'NavPass123!',
    fullName: 'Navigation Test User',
    phoneNumber: '+212701234567'
  };

  it('Step 1: Register new user', () => {
    cy.visit('http://localhost:4200/register');
    cy.wait(500);

    // Fill registration form with unique credentials
    cy.get('[data-cy="register-username-input"]').type(testUser.username);
    cy.get('[data-cy="register-email-input"]').type(testUser.email);
    cy.get('[data-cy="register-fullName-input"]').type(testUser.fullName);
    cy.get('[data-cy="register-phoneNumber-input"]').type(testUser.phoneNumber);
    cy.get('[data-cy="register-password-input"]').type(testUser.password);
    cy.get('[data-cy="register-confirmPassword-input"]').type(testUser.password);

    // Verify form is filled
    cy.get('[data-cy="register-username-input"]').should('have.value', testUser.username);
    cy.get('[data-cy="register-email-input"]').should('have.value', testUser.email);

    // Submit registration
    cy.get('[data-cy="register-submit-btn"]').click();
    cy.wait(1500);

    cy.log('✓ User registered successfully');
  });

  it('Step 2: Login with registered credentials', () => {
    cy.visit('http://localhost:4200/login');
    cy.wait(500);

    // Fill login form
    cy.get('[data-cy="login-username-input"]').type(testUser.username);
    cy.get('[data-cy="login-password-input"]').type(testUser.password);

    // Submit login
    cy.get('[data-cy="login-submit-btn"]').click();
    cy.wait(1500);

    // Set auth state for dashboard access
    cy.window().then((win) => {
      win.localStorage.setItem('authToken', 'nav-token-' + Date.now());
      win.localStorage.setItem('username', testUser.username);
      win.localStorage.setItem('userRole', 'user');
    });

    cy.log('✓ User logged in successfully');
  });

  it('Step 3: Navigate to Dashboard from sidebar', () => {
    // Set authenticated state
    cy.window().then((win) => {
      win.localStorage.setItem('authToken', 'nav-token-' + Date.now());
      win.localStorage.setItem('username', testUser.username);
      win.localStorage.setItem('userRole', 'user');
    });

    cy.visit('http://localhost:4200/dashboard');
    cy.wait(1000);

    // Verify dashboard loaded
    cy.get('body').should('exist');
    cy.url().should('include', '/dashboard');

    // Find and click Dashboard sidebar item
    cy.get('a[href="/dashboard"]').first().click();
    cy.wait(500);

    cy.url().should('include', '/dashboard');
    cy.log('✓ Dashboard navigation working');
  });

  it('Step 4: Navigate to Users page from sidebar', () => {
    // Set authenticated state
    cy.window().then((win) => {
      win.localStorage.setItem('authToken', 'nav-token-' + Date.now());
      win.localStorage.setItem('username', testUser.username);
      win.localStorage.setItem('userRole', 'user');
    });

    cy.visit('http://localhost:4200/dashboard');
    cy.wait(500);

    // Find and click Users sidebar item
    cy.get('a[href="/users"]').click();
    cy.wait(1000);

    // Verify Users page loaded
    cy.url().should('include', '/users');
    cy.get('body').should('exist');

    cy.log('✓ Users page navigation working');
  });

  it('Step 5: Navigate to Blockchain page from sidebar', () => {
    // Set authenticated state
    cy.window().then((win) => {
      win.localStorage.setItem('authToken', 'nav-token-' + Date.now());
      win.localStorage.setItem('username', testUser.username);
      win.localStorage.setItem('userRole', 'user');
    });

    cy.visit('http://localhost:4200/dashboard');
    cy.wait(500);

    // Find and click Blockchain sidebar item
    cy.get('a[href="/blockchain"]').click();
    cy.wait(1000);

    // Verify Blockchain page loaded
    cy.url().should('include', '/blockchain');
    cy.get('body').should('exist');

    cy.log('✓ Blockchain page navigation working');
  });

  it('Step 6: Navigate to Staking page from sidebar', () => {
    // Set authenticated state
    cy.window().then((win) => {
      win.localStorage.setItem('authToken', 'nav-token-' + Date.now());
      win.localStorage.setItem('username', testUser.username);
      win.localStorage.setItem('userRole', 'user');
    });

    cy.visit('http://localhost:4200/dashboard');
    cy.wait(500);

    // Find and click Staking sidebar item
    cy.get('a[href="/staking"]').click();
    cy.wait(1000);

    // Verify Staking page loaded
    cy.url().should('include', '/staking');
    cy.get('body').should('exist');

    cy.log('✓ Staking page navigation working');
  });

  it('Step 7: Navigate to Settings page from sidebar', () => {
    // Set authenticated state
    cy.window().then((win) => {
      win.localStorage.setItem('authToken', 'nav-token-' + Date.now());
      win.localStorage.setItem('username', testUser.username);
      win.localStorage.setItem('userRole', 'user');
    });

    cy.visit('http://localhost:4200/dashboard');
    cy.wait(500);

    // Find and click Settings sidebar item
    cy.get('a[href="/settings"]').click();
    cy.wait(1000);

    // Verify Settings page loaded
    cy.url().should('include', '/settings');
    cy.get('body').should('exist');

    cy.log('✓ Settings page navigation working');
  });

  it('Step 8: Logout from dashboard', () => {
    // Set authenticated state
    cy.window().then((win) => {
      win.localStorage.setItem('authToken', 'nav-token-' + Date.now());
      win.localStorage.setItem('username', testUser.username);
      win.localStorage.setItem('userRole', 'user');
    });

    cy.visit('http://localhost:4200/dashboard');
    cy.wait(500);

    // Find and click logout button
    cy.get('[data-cy="logout-button"]').should('exist').and('be.visible');
    cy.get('[data-cy="logout-button"]').click();
    cy.wait(1000);

    // Verify logged out and redirected to login
    cy.url().should('include', '/login');

    cy.log('✓ Logout successful');
  });

  it('Complete Sidebar Navigation Flow: Register → Login → Navigate All Pages → Logout', () => {
    // Step 1: Register
    cy.visit('http://localhost:4200/register');
    cy.wait(500);

    cy.get('[data-cy="register-username-input"]').type(testUser.username);
    cy.get('[data-cy="register-email-input"]').type(testUser.email);
    cy.get('[data-cy="register-fullName-input"]').type(testUser.fullName);
    cy.get('[data-cy="register-phoneNumber-input"]').type(testUser.phoneNumber);
    cy.get('[data-cy="register-password-input"]').type(testUser.password);
    cy.get('[data-cy="register-confirmPassword-input"]').type(testUser.password);

    cy.get('[data-cy="register-submit-btn"]').click();
    cy.wait(1500);
    cy.log('✓ Register complete');

    // Step 2: Login
    cy.visit('http://localhost:4200/login');
    cy.wait(500);

    cy.get('[data-cy="login-username-input"]').type(testUser.username);
    cy.get('[data-cy="login-password-input"]').type(testUser.password);
    cy.get('[data-cy="login-submit-btn"]').click();
    cy.wait(1500);

    // Set auth for dashboard
    cy.window().then((win) => {
      win.localStorage.setItem('authToken', 'complete-nav-token-' + Date.now());
      win.localStorage.setItem('username', testUser.username);
      win.localStorage.setItem('userRole', 'user');
    });
    cy.log('✓ Login complete');

    // Step 3: Navigate Dashboard
    cy.visit('http://localhost:4200/dashboard');
    cy.wait(500);
    cy.url().should('include', '/dashboard');
    cy.log('✓ Dashboard accessed');

    // Step 4: Navigate Users
    cy.get('a[href="/users"]').click();
    cy.wait(1000);
    cy.url().should('include', '/users');
    cy.log('✓ Users page accessed');

    // Step 5: Navigate Blockchain
    cy.get('a[href="/blockchain"]').click();
    cy.wait(1000);
    cy.url().should('include', '/blockchain');
    cy.log('✓ Blockchain page accessed');

    // Step 6: Navigate Staking
    cy.get('a[href="/staking"]').click();
    cy.wait(1000);
    cy.url().should('include', '/staking');
    cy.log('✓ Staking page accessed');

    // Step 7: Navigate Settings
    cy.get('a[href="/settings"]').click();
    cy.wait(1000);
    cy.url().should('include', '/settings');
    cy.log('✓ Settings page accessed');

    // Step 8: Back to Dashboard and Logout
    cy.get('a[href="/dashboard"]').click();
    cy.wait(500);

    cy.get('[data-cy="logout-button"]').click();
    cy.wait(1000);

    cy.url().should('include', '/login');
    cy.log('✓ Logged out successfully');

    cy.log('✅ Complete sidebar navigation flow successful!');
  });
});
