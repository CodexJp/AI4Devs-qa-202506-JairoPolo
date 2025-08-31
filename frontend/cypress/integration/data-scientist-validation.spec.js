// Data Scientist Position Validation Tests
// 🎯 IMPLEMENTS: Gherkin Scenario 5 - "Validación de etapas de Data Scientist"
// 📖 See: /cypress/GHERKIN-TO-CYPRESS-MAPPING.md for complete scenario mapping
//
// Validates Data Scientist position workflow with 2-stage interview process

describe('Data Scientist Position Validation', () => {
  before(() => {
    cy.setupDatabase()
  })

  beforeEach(() => {
    // ✅ GHERKIN: "Given navego a la posición 'Data Scientist' con ID 2"
    cy.visitPosition(2) // Data Scientist position
  })

  describe('Data Scientist Position Structure', () => {
    // ✅ GHERKIN: "Then veo el título 'Data Scientist'"
    it('should display Data Scientist position title correctly', () => {
      cy.get('[data-testid="position-title"]')
        .should('be.visible')
        .and('contain', 'Data Scientist')
    })

    // ✅ GHERKIN: "And veo 2 columnas: 'HR Screening' y 'Data Analysis Challenge'"
    it('should show exactly 2 interview stages for Data Scientist', () => {
      const expectedStages = ['HR Screening', 'Data Analysis Challenge']
      
      // Verify exactly 2 columns exist
      cy.get('[data-testid="kanban-board"]')
        .within(() => {
          cy.get('[data-testid*="kanban-column"]')
            .should('have.length', 2)
        })

      // Verify column names match Data Scientist workflow
      expectedStages.forEach((stageName, index) => {
        cy.get(`[data-testid="kanban-column-${index + 4}"]`) // IDs 4,5 for Data Scientist steps
          .should('be.visible')
          .within(() => {
            cy.get('.card-header')
              .should('contain', stageName)
          })
      })
    })

    // ✅ GHERKIN: "And veo al menos 1 candidato en alguna de las columnas"
    it('should display candidates in Data Scientist workflow columns', () => {
      // Verify at least one candidate is visible
      cy.get('[data-testid*="candidate-card"]')
        .should('have.length.at.least', 1)

      // Verify specific Data Scientist candidates are visible
      cy.get('[data-testid="kanban-column-4"]')
        .should('contain', 'John Doe')
      
      cy.get('[data-testid="kanban-column-5"]')
        .should('contain', 'Jane Smith')
    })
  })

  describe('Data Scientist Workflow Operations', () => {
    // ✅ GHERKIN: "And puedo mover candidatos entre estas 2 etapas"
    it('should enable candidate movement between HR Screening and Data Analysis stages', () => {
      // Find a candidate in HR Screening column and move to Data Analysis
      cy.get('[data-testid="kanban-column-4"]')
        .find('[data-testid*="candidate-card"]')
        .first()
        .should('be.visible')
        .then(($card) => {
          const candidateName = $card.find('.card-title').text()
          
          // Move from HR Screening (4) to Data Analysis Challenge (5)
          cy.dragCandidate(candidateName, 5, { positionId: 2 })
          
          // Verify movement completed
          cy.get('[data-testid="kanban-column-5"]')
            .should('contain', candidateName)
          
          // Cleanup: move back to original position
          cy.dragCandidate(candidateName, 4, { positionId: 2 })
        })
    })

    it('should handle Data Scientist specific interview flow independently', () => {
      // Verify Data Scientist workflow is independent from Senior Full-Stack Engineer
      
      // Check that Data Scientist position has its own candidates and flow
      cy.request('GET', 'http://localhost:3010/positions/2/candidates')
        .then((response) => {
          expect(response.body).to.have.length.at.least(1)
          
          // Verify candidates have appropriate Data Scientist interview steps
          response.body.forEach((candidate) => {
            expect(['HR Screening', 'Data Analysis Challenge'])
              .to.include(candidate.currentInterviewStep)
          })
        })
    })

    it('should validate Data Scientist interview flow configuration', () => {
      // Verify the Data Scientist position has correct interview flow setup
      cy.request('GET', 'http://localhost:3010/positions/2/interviewFlow')
        .then((response) => {
          const interviewSteps = response.body.interviewFlow.interviewFlow.interviewSteps
          
          expect(interviewSteps).to.have.length(2)
          expect(interviewSteps.map(step => step.name)).to.deep.equal([
            'HR Screening',
            'Data Analysis Challenge'
          ])
        })
    })
  })

  describe('Cross-Position Validation', () => {
    it('should maintain independence between position workflows', () => {
      // Test that changes in Data Scientist position don't affect Senior Full-Stack Engineer
      
      // Make change in Data Scientist position
      cy.get('[data-testid*="candidate-card"]')
        .first()
        .then(($card) => {
          const candidateName = $card.find('.card-title').text()
          cy.dragCandidate(candidateName, 5, { positionId: 2 })
          
          // Navigate to Senior Full-Stack Engineer position
          cy.visitPosition(1)
          
          // Verify Senior Full-Stack Engineer data unchanged
          cy.get('[data-testid="position-title"]')
            .should('contain', 'Senior Full-Stack Engineer')
          
          cy.get('[data-testid*="kanban-column"]')
            .should('have.length', 3) // Should still have 3 columns
          
          // Return to Data Scientist and cleanup
          cy.visitPosition(2)
          cy.dragCandidate(candidateName, 4, { positionId: 2 })
        })
    })
  })
})