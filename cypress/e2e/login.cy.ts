describe('Login Page', () => {
  beforeEach(() => {
    cy.visit('http://localhost:4200/login');
  });

  const mockAuthResponse = (overrides: Partial<any> = {}) => ({
    token: 'test-token',
    type: 'Bearer',
    id: 1,
    username: 'testuser',
    email: 'testuser@biochain.com',
    fullName: 'Test User',
    roles: ['user'],
    ...overrides
  });

  it('should display login form', () => {
    cy.get('[data-cy="login-username-input"]').should('exist');
    cy.get('[data-cy="login-password-input"]').should('exist');
    cy.get('[data-cy="login-submit-btn"]').should('exist');
  });

  it('should show validation errors for empty fields', () => {
    cy.get('[data-cy="login-submit-btn"]').click();
    cy.url().should('include', '/login');
    
    // ADD: Verify error message is displayed
    cy.get('[data-cy="error-message"]', { timeout: 3000 })
      .should('be.visible')
      .and('contain.text', 'Please fill in all fields');
  });

  it('should show error for invalid credentials', () => {
    // Stub API to deterministically return invalid-credentials error
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 401,
      body: { message: 'Invalid username or password' }
    }).as('loginInvalid');

    cy.get('[data-cy="login-username-input"]').type('invaliduser123');
    cy.get('[data-cy="login-password-input"]').type('wrongpassword');
    cy.get('[data-cy="login-submit-btn"]').click();

    cy.wait('@loginInvalid');
    
    // Should remain on login page or show error
    cy.url().should('include', '/login');
    
    // ADD: Verify specific error message for invalid credentials
    cy.get('[data-cy="error-message"]', { timeout: 3000 })
      .should('be.visible')
      .and('contain.text', 'Invalid username or password');
  });

  // NEW TEST: Login with empty username only
  it('should show error for empty username field', () => {
    cy.get('[data-cy="login-password-input"]').type('password123');
    cy.get('[data-cy="login-submit-btn"]').click();
    
    cy.url().should('include', '/login');
    
    // ADD: Verify error message
    cy.get('[data-cy="error-message"]', { timeout: 3000 })
      .should('be.visible')
      .and('contain.text', 'Username is required');
  });

  // NEW TEST: Login with empty password only
  it('should show error for empty password field', () => {
    cy.get('[data-cy="login-username-input"]').type('testuser');
    cy.get('[data-cy="login-submit-btn"]').click();
    
    cy.url().should('include', '/login');
    
    // ADD: Verify error message
    cy.get('[data-cy="error-message"]', { timeout: 3000 })
      .should('be.visible')
      .and('contain.text', 'Password is required');
  });

  it('should navigate to register page', () => {
    cy.contains('Register here').click();
    cy.url().should('include', '/register');
  });

  it('should toggle password visibility', () => {
    cy.get('[data-cy="login-password-input"]').should('have.attr', 'type', 'password');
    cy.get('button.password-toggle').click();
    cy.get('[data-cy="login-password-input"]').should('have.attr', 'type', 'text');
  });

  it('should clear form fields', () => {
    cy.get('[data-cy="login-username-input"]').type('testuser');
    cy.get('[data-cy="login-password-input"]').type('password123');
    
    cy.get('[data-cy="login-username-input"]').clear();
    cy.get('[data-cy="login-password-input"]').clear();
    
    cy.get('[data-cy="login-username-input"]').should('have.value', '');
    cy.get('[data-cy="login-password-input"]').should('have.value', '');
  });

  it('should register new user with random credentials', () => {
    // Stub API to avoid backend dependency
    cy.intercept('POST', '**/api/auth/register', (req) => {
      const username = req.body?.username ?? `user_${Date.now()}`;
      const email = req.body?.email ?? `test_${Date.now()}@biochain.com`;
      req.reply({
        statusCode: 200,
        body: mockAuthResponse({ username, email })
      });
    }).as('registerOk');

    // Generate unique credentials
    const testUser = {
      username: `user_${Date.now()}`,
      email: `test_${Date.now()}@biochain.com`,
      password: 'TestPass123!',
      fullName: 'Test User Full Name',
      phoneNumber: '+212700000000'
    };

    // Save credentials to localStorage for later tests
    cy.window().then((win) => {
      win.localStorage.setItem('testUser', JSON.stringify(testUser));
    });

    // Navigate to register page
    cy.visit('http://localhost:4200/register');
    cy.wait(500);

    // Fill registration form with generated credentials
    cy.get('[data-cy="register-username-input"]').type(testUser.username);
    cy.get('[data-cy="register-email-input"]').type(testUser.email);
    cy.get('[data-cy="register-fullName-input"]').type(testUser.fullName);
    cy.get('[data-cy="register-phoneNumber-input"]').type(testUser.phoneNumber);
    cy.get('[data-cy="register-password-input"]').type(testUser.password);
    cy.get('[data-cy="register-confirmPassword-input"]').type(testUser.password);

    // Verify all fields filled
    cy.get('[data-cy="register-username-input"]').should('have.value', testUser.username);
    cy.get('[data-cy="register-email-input"]').should('have.value', testUser.email);

    // Submit registration
    cy.get('[data-cy="register-submit-btn"]').click();

    cy.wait('@registerOk');

    // Registration redirects to dashboard and shows flash success message there
    cy.url().should('include', '/dashboard');
    cy.get('[data-cy="success-message"]', { timeout: 5000 })
      .should('be.visible')
      .and('contain.text', 'Registration successful');

    cy.log('✓ User registered successfully');
  });

  it('should login with registered credentials', () => {
    // Stub login API to avoid backend dependency
    cy.intercept('POST', '**/api/auth/login', (req) => {
      const username = req.body?.username ?? 'testuser';
      req.reply({
        statusCode: 200,
        body: mockAuthResponse({ username })
      });
    }).as('loginOk');

    // Get credentials from localStorage
    cy.window().then((win) => {
      const testUserStr = win.localStorage.getItem('testUser');
      if (testUserStr) {
        const testUser = JSON.parse(testUserStr);
        
        // Navigate to login page
        cy.visit('http://localhost:4200/login');
        cy.wait(500);

        // Fill login form with same credentials
        cy.get('[data-cy="login-username-input"]').type(testUser.username);
        cy.get('[data-cy="login-password-input"]').type(testUser.password);

        // Verify fields filled
        cy.get('[data-cy="login-username-input"]').should('have.value', testUser.username);
        cy.get('[data-cy="login-password-input"]').should('have.value', testUser.password);

        // Submit login
        cy.get('[data-cy="login-submit-btn"]').click();

        cy.wait('@loginOk');

        // ADD: Verify success message or redirect
        cy.url().should('not.include', '/login');
        cy.get('[data-cy="success-message"]', { timeout: 3000 })
          .should('be.visible')
          .and('contain.text', 'Login successful');

        // Store auth token for logout test
        cy.window().then((w) => {
          w.localStorage.setItem('authToken', 'test-token-' + Date.now());
          w.localStorage.setItem('username', testUser.username);
          w.localStorage.setItem('userRole', 'user');
        });

        cy.log('✓ Login successful with registered credentials');
      } else {
        cy.log('⚠ No test user found - skipping login test');
      }
    });
  });

  it('should logout after successful login', () => {
    // Set auth state
    cy.window().then((win) => {
      win.localStorage.setItem('authToken', 'test-token-' + Date.now());
      win.localStorage.setItem('username', 'testuser');
      win.localStorage.setItem('userRole', 'user');
    });

    // Navigate to dashboard
    cy.visit('http://localhost:4200/dashboard');
    cy.wait(500);

    // Find and click logout button
    cy.get('[data-cy="logout-button"]').should('exist');
    cy.get('[data-cy="logout-button"]').click();
    cy.wait(1000);

    // Should redirect to login page
    cy.url().should('include', '/login');
    
    // ADD: Verify logout success message
    cy.get('[data-cy="success-message"]', { timeout: 3000 })
      .should('be.visible')
      .and('contain.text', 'Logged out successfully');
    
    cy.log('✓ Logout successful - redirected to login');
  });

  it('should complete full authentication flow: Register → Login → Logout', () => {
    // Stub register + login APIs for deterministic flow
    cy.intercept('POST', '**/api/auth/register', (req) => {
      const username = req.body?.username ?? `flowuser_${Date.now()}`;
      const email = req.body?.email ?? `flow_${Date.now()}@biochain.com`;
      req.reply({
        statusCode: 200,
        body: mockAuthResponse({ username, email })
      });
    }).as('flowRegisterOk');

    cy.intercept('POST', '**/api/auth/login', (req) => {
      const username = req.body?.username ?? 'flowuser';
      req.reply({
        statusCode: 200,
        body: mockAuthResponse({ username })
      });
    }).as('flowLoginOk');

    // Step 1: Register with unique credentials
    const flowUser = {
      username: `flowuser_${Date.now()}`,
      email: `flow_${Date.now()}@biochain.com`,
      password: 'FlowPass123!',
      fullName: 'Flow Test User',
      phoneNumber: '+212701234567'
    };

    cy.visit('http://localhost:4200/register');
    cy.wait(500);

    // Fill and submit registration
    cy.get('[data-cy="register-username-input"]').type(flowUser.username);
    cy.get('[data-cy="register-email-input"]').type(flowUser.email);
    cy.get('[data-cy="register-fullName-input"]').type(flowUser.fullName);
    cy.get('[data-cy="register-phoneNumber-input"]').type(flowUser.phoneNumber);
    cy.get('[data-cy="register-password-input"]').type(flowUser.password);
    cy.get('[data-cy="register-confirmPassword-input"]').type(flowUser.password);
    cy.get('[data-cy="register-submit-btn"]').click();

    cy.wait('@flowRegisterOk');
    
    // Registration redirects to dashboard and shows flash success message there
    cy.url().should('include', '/dashboard');
    cy.get('[data-cy="success-message"]', { timeout: 5000 })
      .should('be.visible')
      .and('contain.text', 'Registration successful');
    
    cy.log('✓ Step 1 - Registration complete');

    // Step 2: Login with same credentials
    cy.visit('http://localhost:4200/login');
    cy.wait(500);

    cy.get('[data-cy="login-username-input"]').type(flowUser.username);
    cy.get('[data-cy="login-password-input"]').type(flowUser.password);
    cy.get('[data-cy="login-submit-btn"]').click();

    cy.wait('@flowLoginOk');

    // ADD: Verify login success
    cy.get('[data-cy="success-message"]', { timeout: 3000 })
      .should('be.visible')
      .and('contain.text', 'Login successful');

    // Set auth state for dashboard access
    cy.window().then((win) => {
      win.localStorage.setItem('authToken', 'flow-token-' + Date.now());
      win.localStorage.setItem('username', flowUser.username);
      win.localStorage.setItem('userRole', 'user');
    });
    cy.log('✓ Step 2 - Login complete');

    // Step 3: Access dashboard and logout
    cy.visit('http://localhost:4200/dashboard');
    cy.wait(500);

    cy.get('[data-cy="logout-button"]').should('exist');
    cy.get('[data-cy="logout-button"]').click();
    cy.wait(1000);

    // Verify logged out
    cy.url().should('include', '/login');
    
    // ADD: Verify logout success
    cy.get('[data-cy="success-message"]', { timeout: 3000 })
      .should('be.visible')
      .and('contain.text', 'Logged out successfully');
    
    cy.log('✓ Step 3 - Logout complete');

    cy.log('✅ Full authentication flow completed successfully');
  });
});