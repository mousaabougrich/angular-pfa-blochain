/// <reference types="cypress" />
// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

declare global {
  namespace Cypress {
    interface Chainable {
      login(username: string, password: string): Chainable<void>;
      logout(): Chainable<void>;
      register(username: string, email: string, password: string, confirmPassword: string): Chainable<void>;
      registerFull(username: string, email: string, fullName: string, phoneNumber: string, password: string, confirmPassword: string): Chainable<void>;
    }
  }
}

// Custom command for login using username and password
Cypress.Commands.add('login', (username: string, password: string) => {
  cy.visit('http://localhost:4200/login');
  cy.get('[data-cy="login-username-input"]').type(username);
  cy.get('[data-cy="login-password-input"]').type(password);
  cy.get('[data-cy="login-submit-btn"]').click();
});

// Custom command for logout
Cypress.Commands.add('logout', () => {
  cy.get('[data-cy="logout-button"]').click();
  cy.url().should('include', '/login');
});

// Custom command for registration with minimal fields
Cypress.Commands.add('register', (username: string, email: string, password: string, confirmPassword: string) => {
  cy.visit('http://localhost:4200/register');
  cy.get('[data-cy="register-username-input"]').type(username);
  cy.get('[data-cy="register-email-input"]').type(email);
  cy.get('[data-cy="register-password-input"]').type(password);
  cy.get('[data-cy="register-confirmPassword-input"]').type(confirmPassword);
  cy.get('[data-cy="register-submit-btn"]').click();
});

// Custom command for registration with all fields
Cypress.Commands.add('registerFull', (username: string, email: string, fullName: string, phoneNumber: string, password: string, confirmPassword: string) => {
  cy.visit('http://localhost:4200/register');
  cy.get('[data-cy="register-username-input"]').type(username);
  cy.get('[data-cy="register-email-input"]').type(email);
  cy.get('[data-cy="register-fullName-input"]').type(fullName);
  cy.get('[data-cy="register-phoneNumber-input"]').type(phoneNumber);
  cy.get('[data-cy="register-password-input"]').type(password);
  cy.get('[data-cy="register-confirmPassword-input"]').type(confirmPassword);
  cy.get('[data-cy="register-submit-btn"]').click();
});

export {};
