import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';

Given('I am on the login page', () => {
  cy.visit('/login');
});

When('I enter {string} in the email field', (email: string) => {
  cy.get('input[type="email"]').type(email);
});

When('I enter {string} in the password field', (password: string) => {
  cy.get('input[type="password"]').type(password);
});

When('I click the login button', () => {
  cy.get('button[type="submit"]').click();
});

Then('I should see the dashboard', () => {
  cy.url().should('include', '/dashboard');
});
Then('I should see an error message {string}', (errorMessage: string) => {
  cy.contains(errorMessage).should('be.visible');
});