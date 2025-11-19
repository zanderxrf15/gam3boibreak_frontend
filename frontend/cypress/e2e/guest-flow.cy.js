describe('Guest User Experience', () => {
  beforeEach(() => {
    // visit homepage before each test
    cy.visit('/');
  });

  it('loads the home page with default state', () => {
    // check if main title exists
    cy.contains('gam3boi break', { matchCase: false }).should('be.visible');
    
    // check if session count is 0
    cy.contains('0').should('be.visible');
    
    // check if Login/Register buttons are visible
    cy.contains('button', 'Login').should('be.visible');
    cy.contains('button', 'Register').should('be.visible');
  });

  it('allows a guest to start a session', () => {
    // find input and type duration
    cy.get('input[type="number"]').clear().type('30');

    // click start button
    cy.contains('button', 'start game sesh').click();

    // check for Snackbar feedback
    cy.contains('sesh started! break in 30 minutes.', { timeout: 6000 })
      .should('be.visible');
  });
});