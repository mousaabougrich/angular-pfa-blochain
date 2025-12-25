# Cypress E2E Testing

## Overview
This project uses Cypress for end-to-end testing of the BioChain Admin Panel.

## Installation
Cypress has been installed as a dev dependency. If you need to reinstall:
```bash
npm install --save-dev cypress
```

## Running Tests

### Interactive Mode (Cypress Test Runner)
Open Cypress Test Runner to run tests interactively:
```bash
npm run cypress:open
```

Or with the dev server:
```bash
npm run e2e:open
```

### Headless Mode (CI/CD)
Run all tests in headless mode:
```bash
npm run cypress:run
```

Or with the dev server:
```bash
npm run e2e
```

## Test Structure

```
cypress/
├── e2e/                    # E2E test files
│   ├── login.cy.ts         # Login page tests
│   ├── dashboard.cy.ts     # Dashboard tests
│   ├── users.cy.ts         # Users page tests
│   ├── blockchain.cy.ts    # Blockchain page tests
│   ├── staking.cy.ts       # Staking page tests
│   └── navigation.cy.ts    # Navigation & routing tests
├── fixtures/               # Test data
├── support/                # Custom commands & configuration
│   ├── commands.ts         # Custom Cypress commands
│   └── e2e.ts             # Support file
└── tsconfig.json          # TypeScript config for Cypress
```

## Available Test Suites

### Login Tests (`login.cy.ts`)
- Display login form
- Validate form fields
- Login with valid/invalid credentials
- Navigate to register

### Dashboard Tests (`dashboard.cy.ts`)
- Display dashboard components
- Render charts
- Show statistics
- Navigate to other pages
- Toggle theme

### Users Tests (`users.cy.ts`)
- Display users list
- Search and filter users
- View user details
- Pagination

### Blockchain Tests (`blockchain.cy.ts`)
- Display blockchain data
- Show blocks and transactions
- Search by hash
- Refresh data

### Staking Tests (`staking.cy.ts`)
- Display staking information
- Show staking pools
- View staking history

### Navigation Tests (`navigation.cy.ts`)
- Test all route navigation
- Verify auth guard protection
- Test browser navigation

## Custom Commands

### Login Command
```typescript
cy.login('email@example.com', 'password');
```

### Logout Command
```typescript
cy.logout();
```

## Configuration

The Cypress configuration is in `cypress.config.ts`:
- Base URL: `http://localhost:4200`
- Viewport: 1280x720
- Video recording: Disabled
- Screenshots: Enabled on failure

## Writing New Tests

1. Create a new test file in `cypress/e2e/` with `.cy.ts` extension
2. Use the `describe` and `it` blocks to structure your tests
3. Use `beforeEach` for setup that runs before each test
4. Follow the AAA pattern: Arrange, Act, Assert

Example:
```typescript
describe('My Feature', () => {
  beforeEach(() => {
    cy.visit('/my-page');
  });

  it('should do something', () => {
    // Arrange
    cy.get('.element').should('exist');
    
    // Act
    cy.get('button').click();
    
    // Assert
    cy.url().should('include', '/success');
  });
});
```

## Best Practices

1. **Use data attributes** for selecting elements: `data-cy="element-id"`
2. **Keep tests independent**: Each test should be able to run on its own
3. **Use custom commands**: Create reusable commands for common actions
4. **Wait for elements**: Use Cypress's built-in retry logic instead of fixed waits
5. **Clean up**: Reset state between tests using `beforeEach`
6. **Use fixtures**: Store test data in fixture files for reusability

## Debugging

- Use `cy.debug()` to pause test execution
- Use `cy.pause()` to pause tests in interactive mode
- Check screenshots in `cypress/screenshots/` after failed tests
- Use `.only()` to run a single test: `it.only('test name', () => {})`
- Use `.skip()` to skip tests: `it.skip('test name', () => {})`

## CI/CD Integration

To run tests in CI/CD pipelines:
```bash
npm run e2e
```

This will:
1. Start the development server
2. Wait for it to be ready
3. Run all Cypress tests
4. Stop the server

## Resources

- [Cypress Documentation](https://docs.cypress.io/)
- [Best Practices](https://docs.cypress.io/guides/references/best-practices)
- [Cypress Real World App](https://github.com/cypress-io/cypress-realworld-app)
