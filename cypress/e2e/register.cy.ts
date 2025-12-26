describe('Register Page', () => {
  beforeEach(() => {
    cy.visit('http://localhost:4200/register');
  });

  it('should display register form', () => {
    // Check that form elements exist (some may be scrolled out of view)
    cy.get('[data-cy="register-username-input"]').should('exist');
    cy.get('[data-cy="register-email-input"]').should('exist');
    cy.get('[data-cy="register-password-input"]').should('exist');
    cy.get('[data-cy="register-confirmPassword-input"]').should('exist');
    cy.get('[data-cy="register-submit-btn"]').should('exist');
  });

  it('should display optional fields', () => {
    cy.get('[data-cy="register-fullName-input"]').should('be.visible');
    cy.get('[data-cy="register-phoneNumber-input"]').should('be.visible');
  });

  it('should show validation errors for empty required fields', () => {
    cy.get('[data-cy="register-submit-btn"]').click();
    cy.url().should('include', '/register');

    cy.get('[data-cy="error-message"]')
      .should('be.visible')
      .and('contain.text', 'Please fill in all required fields');
  });

  it('should show error if passwords do not match', () => {
    cy.get('[data-cy="register-username-input"]').type('testuser');
    cy.get('[data-cy="register-email-input"]').type('test@biochain.com');
    cy.get('[data-cy="register-password-input"]').type('password123');
    cy.get('[data-cy="register-confirmPassword-input"]').type('differentpass');
    cy.get('[data-cy="register-submit-btn"]').click();
    
    // Should remain on register page or show error message
    cy.url().should('include', '/register');

    cy.get('[data-cy="error-message"]')
      .should('be.visible')
      .and('contain.text', 'Passwords do not match');
  });

  it('should show error if password is too short', () => {
    cy.get('[data-cy="register-username-input"]').type('testuser');
    cy.get('[data-cy="register-email-input"]').type('test@biochain.com');
    cy.get('[data-cy="register-password-input"]').type('short');
    cy.get('[data-cy="register-confirmPassword-input"]').type('short');
    cy.get('[data-cy="register-submit-btn"]').click();
    
    cy.url().should('include', '/register');

    cy.get('[data-cy="error-message"]')
      .should('be.visible')
      .and('contain.text', 'Password must be at least 6 characters long');
  });

  it('should show error for invalid email', () => {
    cy.get('[data-cy="register-username-input"]').type('testuser');
    cy.get('[data-cy="register-email-input"]').type('invalid-email');
    cy.get('[data-cy="register-password-input"]').type('password123');
    cy.get('[data-cy="register-confirmPassword-input"]').type('password123');
    cy.get('[data-cy="register-submit-btn"]').click();

    cy.url().should('include', '/register');
    cy.get('[data-cy="error-message"]')
      .should('be.visible')
      .and('contain.text', 'Please enter a valid email address');
  });

  it('should show error for username too short', () => {
    cy.get('[data-cy="register-username-input"]').type('ab');
    cy.get('[data-cy="register-email-input"]').type('test@biochain.com');
    cy.get('[data-cy="register-password-input"]').type('password123');
    cy.get('[data-cy="register-confirmPassword-input"]').type('password123');
    cy.get('[data-cy="register-submit-btn"]').click();

    cy.url().should('include', '/register');
    cy.get('[data-cy="error-message"]')
      .should('be.visible')
      .and('contain.text', 'Username must be at least 3 characters long');
  });

  it('should navigate to login page', () => {
    cy.contains('Login here').click();
    cy.url().should('include', '/login');
  });

  it('should toggle password visibility', () => {
    cy.get('[data-cy="register-password-input"]').should('have.attr', 'type', 'password');
    cy.get('button.password-toggle').eq(0).click();
    cy.get('[data-cy="register-password-input"]').should('have.attr', 'type', 'text');
  });

  it('should toggle confirm password visibility', () => {
    cy.get('[data-cy="register-confirmPassword-input"]').should('have.attr', 'type', 'password');
    cy.get('button.password-toggle').eq(1).click();
    cy.get('[data-cy="register-confirmPassword-input"]').should('have.attr', 'type', 'text');
  });

  it('should accept valid email format', () => {
    cy.get('[data-cy="register-email-input"]').type('valid.email+test@biochain.com');
    cy.get('[data-cy="register-email-input"]').should('have.value', 'valid.email+test@biochain.com');
  });

  it('should accept phone number format', () => {
    cy.get('[data-cy="register-phoneNumber-input"]').type('+212701234567');
    cy.get('[data-cy="register-phoneNumber-input"]').should('have.value', '+212701234567');
  });

  it('should fill optional fields when provided', () => {
    cy.get('[data-cy="register-username-input"]').type('completeuser');
    cy.get('[data-cy="register-email-input"]').type('complete@biochain.com');
    cy.get('[data-cy="register-fullName-input"]').type('Complete User Name');
    cy.get('[data-cy="register-phoneNumber-input"]').type('+212600000000');
    cy.get('[data-cy="register-password-input"]').type('password123');
    cy.get('[data-cy="register-confirmPassword-input"]').type('password123');
    
    cy.get('[data-cy="register-fullName-input"]').should('have.value', 'Complete User Name');
    cy.get('[data-cy="register-phoneNumber-input"]').should('have.value', '+212600000000');
  });

  it('should clear form fields', () => {
    cy.get('[data-cy="register-username-input"]').type('testuser');
    cy.get('[data-cy="register-email-input"]').type('test@example.com');
    
    cy.get('[data-cy="register-username-input"]').clear();
    cy.get('[data-cy="register-email-input"]').clear();
    
    cy.get('[data-cy="register-username-input"]').should('have.value', '');
    cy.get('[data-cy="register-email-input"]').should('have.value', '');
  });

  it('should register with all fields and redirect to dashboard', () => {
    cy.intercept('POST', '**/api/auth/register', {
      statusCode: 200,
      body: {
        token: 'test-token',
        type: 'Bearer',
        id: 1,
        username: 'mockuser',
        email: 'mock@biochain.com',
        fullName: 'Mock User',
        roles: ['user']
      }
    }).as('registerOk');

    const uniqueUsername = `newuser_${Date.now()}`;
    const uniqueEmail = `user_${Date.now()}@biochain.com`;
    const password = 'TestPassword123!';
    
    // Fill all required fields
    cy.get('[data-cy="register-username-input"]').type(uniqueUsername);
    cy.get('[data-cy="register-email-input"]').type(uniqueEmail);
    cy.get('[data-cy="register-fullName-input"]').type('New Test User');
    cy.get('[data-cy="register-phoneNumber-input"]').type('+212700000000');
    cy.get('[data-cy="register-password-input"]').type(password);
    cy.get('[data-cy="register-confirmPassword-input"]').type(password);
    
    // Verify all fields are filled
    cy.get('[data-cy="register-username-input"]').should('have.value', uniqueUsername);
    cy.get('[data-cy="register-email-input"]').should('have.value', uniqueEmail);
    cy.get('[data-cy="register-fullName-input"]').should('have.value', 'New Test User');
    cy.get('[data-cy="register-phoneNumber-input"]').should('have.value', '+212700000000');
    
    // Submit the form
    cy.get('[data-cy="register-submit-btn"]').click();

    cy.wait('@registerOk');
    cy.url().should('include', '/dashboard');
    cy.get('[data-cy="success-message"]')
      .should('be.visible')
      .and('contain.text', 'Registration successful');
  });
});
