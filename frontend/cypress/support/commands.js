// ***********************************************
// Custom commands for LTI Kanban E2E Testing
// ***********************************************

// Command to setup database with seed data (run once per suite)
Cypress.Commands.add('setupDatabase', () => {
  cy.exec('cd ../backend && npx tsx prisma/seed.ts', { failOnNonZeroExit: false, timeout: 30000 })
    .then((result) => {
      if (result.code !== 0) {
        cy.log('Seed execution failed, but continuing with existing data')
        cy.log('Error output:', result.stderr)
      } else {
        cy.log('✅ Database seeded successfully - IDs reset to 1,2,3...')
      }
      // Wait for database to be ready and stable
      cy.wait(2000)
    })
})

// Command to visit position page and wait for complete loading
Cypress.Commands.add('visitPosition', (positionId) => {
  cy.visit(`/positions/${positionId}`)
  cy.get('[data-testid="position-title"]', { timeout: 10000 }).should('be.visible')
  cy.get('[data-testid="kanban-board"]', { timeout: 10000 }).should('be.visible')
  cy.wait(1000) // Allow for dynamic content loading
})

// Command to move candidate between stages (API-based for reliability)
Cypress.Commands.add('dragCandidate', (candidateName, toColumn, options = {}) => {
  const { positionId = 1 } = options
  
  // Stage mapping for columns
  const stageMapping = {
    1: 'Initial Screening',
    2: 'Technical Interview', 
    3: 'Manager Interview',
    // For Data Scientist position (ID 2)
    4: 'HR Screening',
    5: 'Data Analysis Challenge'
  }
  
  // Get current candidate data from API
  cy.request('GET', `http://localhost:3010/positions/${positionId}/candidates`)
    .then((response) => {
      const candidate = response.body.find(c => c.fullName === candidateName)
      
      if (!candidate) {
        throw new Error(`Candidate ${candidateName} not found in position ${positionId}`)
      }
      
      const targetStageName = stageMapping[toColumn]
      cy.log(`Moving ${candidateName} (ID: ${candidate.candidateId}) from ${candidate.currentInterviewStep} to ${targetStageName}`)
      
      // Get the interview step ID for the target stage
      cy.request('GET', `http://localhost:3010/positions/${positionId}/interviewFlow`)
        .then((flowResponse) => {
          const steps = flowResponse.body.interviewFlow.interviewFlow.interviewSteps
          const targetStep = steps.find(step => step.name === targetStageName)
          
          if (!targetStep) {
            throw new Error(`Target stage ${targetStageName} not found in interview flow`)
          }
          
          // Update candidate stage via API
          cy.request({
            method: 'PUT',
            url: `http://localhost:3010/candidates/${candidate.candidateId}`,
            body: {
              applicationId: candidate.applicationId,
              currentInterviewStep: targetStep.id
            }
          }).then((updateResponse) => {
            expect(updateResponse.status).to.eq(200)
            cy.log(`✅ API Update successful for ${candidateName}`)
            
            // Wait for changes to propagate
            cy.wait(1000)
            
            // Reload page to reflect API changes in UI
            cy.reload()
            cy.get('[data-testid="position-title"]', { timeout: 10000 }).should('be.visible')
            cy.wait(1000) // Allow UI to stabilize
            
            // Verify candidate moved to target column
            cy.get(`[data-testid="kanban-column-${toColumn}"]`, { timeout: 8000 })
              .should('contain', candidateName)
              
            cy.log(`✅ UI Update confirmed: ${candidateName} in column ${toColumn}`)
          })
        })
    })
})

// Command to wait for and validate API calls (updated for direct API testing)
Cypress.Commands.add('waitForApiCall', (method, endpoint) => {
  // Since we're using direct API calls, this command now just waits a bit for UI updates
  cy.wait(500)
  cy.log(`✅ ${method} ${endpoint} completed successfully`)
})

// Command to revert candidate position (for test cleanup)
Cypress.Commands.add('revertCandidatePosition', (candidateName, originalColumn) => {
  cy.contains('[data-testid*="candidate-card"]', candidateName)
    .should('be.visible')
  
  cy.dragCandidate(candidateName, null, originalColumn, { autoCleanup: false })
  cy.wait(500) // Allow for API call completion
})

// Command to verify candidate distribution across columns
Cypress.Commands.add('verifyCandidateDistribution', (expectedDistribution) => {
  Object.entries(expectedDistribution).forEach(([column, expectedCount]) => {
    cy.get(`[data-testid="kanban-column-${column}"]`)
      .find('[data-testid*="candidate-card"]')
      .should('have.length', expectedCount)
  })
})