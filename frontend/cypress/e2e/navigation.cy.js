describe('App Navigation', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('navigates to Modules page and back', () => {
    // click Modules button
    cy.contains('button', 'Modules').click();

    // verify URL change
    cy.url().should('include', '/modules');

    // verify new page content
    cy.contains('Self-Help Modules', { matchCase: false }).should('be.visible');

    // click Back button
    cy.contains('button', 'Back', { matchCase: false }).click();

    // verify that it is reverted back to homepage
    cy.url().should('eq', Cypress.config().baseUrl + '/');
  });

  it('navigates to Login page from Home', () => {
    cy.contains('button', 'Login').click();
    cy.url().should('include', '/login');
    
    cy.contains('h1', 'Login', { matchCase: false }).should('be.visible');
  });

  it('navigates between Login and Register', () => {
    cy.visit('/login');
    
    // go to Register
    cy.contains('button', 'Register here').click();
    cy.url().should('include', '/register');
    
    // return to Login
    cy.contains('button', 'Login here').click();
    cy.url().should('include', '/login');
  });
});