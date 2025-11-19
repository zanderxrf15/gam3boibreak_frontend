describe('Authentication UI', () => {
  it('shows error for empty login submission', () => {
    cy.visit('/login');
    
    // click sign in without typing anything
    cy.contains('button', 'Sign In').click();
    
    // using 'required' attributes means browser handles the error.
    // check if input invalid
    cy.get('input[type="email"]').then(($input) => {
      expect($input[0].checkValidity()).to.be.false;
    });
  });

  it('allows typing in login forms', () => {
    cy.visit('/login');

    cy.get('input[type="email"]').type('testuser@example.com');
    cy.get('input[type="email"]').should('have.value', 'testuser@example.com');

    cy.get('input[type="password"]').type('password123');
    cy.get('input[type="password"]').should('have.value', 'password123');
  });
});