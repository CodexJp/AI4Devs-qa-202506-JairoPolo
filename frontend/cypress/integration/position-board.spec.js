// Position Board UI Validation Tests
// 🎯 IMPLEMENTS: Gherkin Scenario 1 - "Carga inicial del tablero de posición"
// 📖 See: /cypress/GHERKIN-TO-CYPRESS-MAPPING.md for complete scenario mapping
//
// Validates Kanban board interface, column structure, and candidate display

describe('Position Board - UI Validation', () => {
  before(() => {
    cy.setupDatabase()
  })

  beforeEach(() => {
    cy.visitPosition(1) // Senior Full-Stack Engineer position
  })

  describe('Board Structure Validation', () => {
    // ✅ GHERKIN: "Then veo el título 'Senior Full-Stack Engineer' And veo 3 columnas de etapas"
    it('should display correct position title and board layout', () => {
      cy.get('[data-testid="position-title"]')
        .should('be.visible')
        .and('contain', 'Senior Full-Stack Engineer')

      cy.get('[data-testid="kanban-board"]')
        .should('be.visible')
        .within(() => {
          cy.get('[data-testid*="kanban-column"]')
            .should('have.length', 3)
        })
    })

    // ✅ GHERKIN: "And veo las columnas 'Initial Screening', 'Technical Interview', 'Manager Interview'"
    it('should show all interview stages with correct titles', () => {
      const expectedStages = ['Initial Screening', 'Technical Interview', 'Manager Interview']
      
      expectedStages.forEach((stageName, index) => {
        cy.get(`[data-testid="kanban-column-${index + 1}"]`)
          .should('be.visible')
          .within(() => {
            cy.get('.card-header')
              .should('contain', stageName)
          })
      })
    })

    // ✅ GHERKIN: "And veo al menos 1 candidato en cada columna"
    it('should display candidates in correct columns based on current interview step', () => {
      // Verify expected candidate distribution
      cy.verifyCandidateDistribution({
        1: 1, // Initial Screening: María Rodriguez
        2: 1, // Technical Interview: John Doe  
        3: 1  // Manager Interview: Carlos García
      })
    })
  })

  describe('Candidate Card Validation', () => {
    // ✅ GHERKIN: "And cada tarjeta de candidato muestra nombre y información básica"
    it('should display candidate information correctly', () => {
      // Check John Doe in Technical Interview column
      cy.get('[data-testid="kanban-column-2"]')
        .within(() => {
          cy.get('[data-testid="candidate-card-1"]')
            .should('be.visible')
            .within(() => {
              cy.get('.card-title').should('contain', 'John Doe')
              cy.get('[role="img"][aria-label="rating"]')
                .should('have.length', 5) // Rating of 5
            })
        })

      // Check Carlos García in Manager Interview column
      cy.get('[data-testid="kanban-column-3"]')
        .within(() => {
          cy.get('[data-testid="candidate-card-3"]')
            .should('be.visible')
            .within(() => {
              cy.get('.card-title').should('contain', 'Carlos García')
              cy.get('[role="img"][aria-label="rating"]')
                .should('have.length', 4) // Rating of 4.5 rounds to 4
            })
        })
    })

    it('should make candidate cards interactive and clickable', () => {
      cy.get('[data-testid="candidate-card-1"]')
        .should('be.visible')
        .click()

      // Should open candidate details offcanvas
      cy.get('.offcanvas')
        .should('be.visible')
        .within(() => {
          cy.get('.offcanvas-title').should('contain', 'Detalles del Candidato')
          // Verify candidate name appears in the body
          cy.get('.offcanvas-body').should('contain', 'John Doe')
        })

      // Close the offcanvas
      cy.get('.btn-close').click()
      cy.get('.offcanvas').should('not.be.visible')
    })
  })

  describe('Navigation and Controls', () => {
    it('should have working back navigation to positions list', () => {
      cy.get('button')
        .contains('Volver a Posiciones')
        .should('be.visible')
        .click()

      cy.url().should('include', '/positions')
    })

    it('should handle page refresh correctly', () => {
      cy.reload()
      
      cy.get('[data-testid="position-title"]', { timeout: 10000 })
        .should('be.visible')
        .and('contain', 'Senior Full-Stack Engineer')

      cy.get('[data-testid*="candidate-card"]')
        .should('have.length', 3)
    })
  })

  describe('Responsive Design Validation', () => {
    it('should display correctly on mobile viewport', () => {
      cy.viewport('iphone-x')
      
      cy.get('[data-testid="kanban-board"]')
        .should('be.visible')

      cy.get('[data-testid*="kanban-column"]')
        .should('have.length', 3)
        .each(($column) => {
          cy.wrap($column).should('be.visible')
        })
    })

    it('should display correctly on tablet viewport', () => {
      cy.viewport('ipad-2')
      
      cy.get('[data-testid="position-title"]')
        .should('be.visible')

      cy.get('[data-testid="kanban-board"]')
        .should('be.visible')
        .within(() => {
          cy.get('[data-testid*="kanban-column"]')
            .should('have.length', 3)
        })
    })
  })
})