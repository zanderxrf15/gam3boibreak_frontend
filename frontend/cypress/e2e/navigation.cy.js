describe('App Navigation', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('navigates to Modules page and back', () => {
    // click Modules button
    cy.contains('button', 'Modules', { matchCase: false }).click();

    // verify URL change
    cy.url().should('include', '/modules');

    // verify new page content
    cy.contains('Self-Help Modules', { matchCase: false }).should('be.visible');

    // wait for loading to finish if there is any data fetching
    cy.contains(/loading/i).should('not.exist');

    // click Back button
    cy.contains('button', 'Back', { matchCase: false }).click();

    // verify that it is reverted back to homepage
    cy.url().should('eq', Cypress.config().baseUrl + '/');
  });

  it('navigates to Login page from Home', () => {
    cy.contains('button', 'Login', { matchCase: false }).click();
    cy.url().should('include', '/login');
    
    cy.contains('h1', 'Login', { matchCase: false }).should('be.visible');
  });

  it('navigates between Login and Register', () => {
    cy.visit('/login');
    
    // go to Register
    cy.contains('button', 'Register here', { matchCase: false }).click();
    cy.url().should('include', '/register');
    
    // return to Login
    cy.contains('button', 'Login here', { matchCase: false }).click();
    cy.url().should('include', '/login');
  });
});