describe('Shift', () => {
  beforeEach(() => {
    cy.deleteAllButArs();
    cy.createDemoEntities();
    cy.createDatabaseInfoForShifts();
  });

  afterEach(() => {
    cy.deleteAllButArs();
  });

  it('new shift button is disabled when activity is not approved', () => {
    cy.demoMemberLogin();
    cy.intercept('GET', '/users/*/getInstitution').as('getInstitution');

    cy.get('[data-cy="institution"]').click();
    cy.get('[data-cy="activities"]').click();
    cy.wait('@getInstitution');

    cy.intercept('GET', '/activities/*/shifts').as('getShifts');
    cy.get('[data-cy="manageShifts"]').first().click();
    cy.wait('@getShifts');

    cy.get('[data-cy="newShift"]').should('be.disabled');
  });


  it('create shift successfully', () => {
    const LOCATION = 'Lisbon Community Center Main Auditorium';
    const SHIFT_PARTICIPANTS_LIMIT = '3';

    cy.intercept('POST', '/activities//shift').as('createShift');
    cy.intercept('GET', '/users//getInstitution').as('getInstitution');
    cy.intercept('GET', '/activities/*/shifts').as('getShifts');

    cy.demoMemberLogin();
    cy.get('[data-cy="institution"]').click();
    cy.get('[data-cy="activities"]').click();
    cy.wait('@getInstitution');

    cy.get('[data-cy="manageShifts"]').eq(1).click();
    cy.wait('@getShifts');

    cy.get('[data-cy="newShift"]').should('not.be.disabled').click();

    const now = new Date();
    const startTime = new Date(now);
    startTime.setDate(now.getDate() + 1);
    startTime.setHours(8, 0, 0, 0);
    const endTime = new Date(now);
    endTime.setDate(now.getDate() + 2);
    endTime.setHours(18, 0, 0, 0);

    cy.get('[data-cy="locationInput"]').type(LOCATION);
    cy.get('[data-cy="participantsLimitInput"]').type(SHIFT_PARTICIPANTS_LIMIT);
    cy.get('#startTimeInput').find('input').type(startTime.toISOString().slice(0, 16), { force: true });
    cy.get('#endTimeInput').find('input').type(endTime.toISOString().slice(0, 16), { force: true });

    cy.get('[data-cy="saveShift"]').click();
    cy.wait('@createShift');

    cy.get('[data-cy="activityShiftsTable"] tbody tr')
      .should('have.length', 1)
      .eq(0)
      .children()
      .eq(3)
      .should('contain', LOCATION);
  });
});
