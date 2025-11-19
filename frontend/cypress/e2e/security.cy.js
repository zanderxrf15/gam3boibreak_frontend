describe('Route Security', () => {
  it('redirects guest users from protected routes', () => {
    // force visit protected route
    cy.visit('/settings');

    // automatically redirected to login
    cy.url().should('include', '/login');
    
    // error snackbar shown
    cy.contains('You must be logged in to access settings').should('be.visible');
  });
});