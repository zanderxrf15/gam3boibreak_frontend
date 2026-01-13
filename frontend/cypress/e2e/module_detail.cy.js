describe('Module Detail Navigation', () => {
  beforeEach(() => {
    // start from modules page
    cy.visit('/modules');
  });

  it('navigates to a specific module detail and back', () => {
    // make sure page loaded
    cy.contains('Self-Help Modules', { matchCase: false }).should('be.visible');
    
    // wait for any loading indicator to disappear
    cy.contains(/loading/i).should('not.exist');

    // click first module card
    cy.get('h3').first().parent().click();

    // verify url contains module id
    cy.url().should('include', '/modules/');

    // wait for loading to finish inside detail view
    cy.contains('Loading article...', { matchCase: false }).should('not.exist');
    
    // verify color container border
    cy.get(String.raw`div.border-\[\#00FFFF\]`).should('be.visible');
    
    // check if title visible and right color
    cy.get('h1.neon-glow').should('be.visible').and('have.class', 'text-[#00FFFF]');
    
    // click back button inside the module
    cy.contains('button', 'Back to Modules', { matchCase: false }).click();

    // verify return to modules list
    cy.url().should('eq', Cypress.config().baseUrl + '/modules');
    cy.contains('Self-Help Modules', { matchCase: false }).should('be.visible');
  });

  it('shows error state for invalid module id', () => {
    // visit non-existent id 
    cy.visit('/modules/invalid-id-123');

    // wait for loading state to pass
    cy.contains('Loading article...', { matchCase: false }).should('not.exist');

    // verify error message matches component styling
    cy.contains('Module not found.', { matchCase: false })
      .should('be.visible')
      .and('have.class', 'text-red-500');
  });
});