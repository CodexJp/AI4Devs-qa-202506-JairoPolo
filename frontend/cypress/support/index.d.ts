// Type definitions for custom Cypress commands

declare namespace Cypress {
  interface Chainable {
    /**
     * Setup database with seed data (run once per test suite)
     * @example cy.setupDatabase()
     */
    setupDatabase(): Chainable<void>

    /**
     * Visit position page and wait for complete loading
     * @param positionId - The ID of the position to visit
     * @example cy.visitPosition(1)
     */
    visitPosition(positionId: number): Chainable<void>

    /**
     * Drag candidate between columns with optional automatic cleanup
     * @param candidateName - Full name of candidate to move
     * @param fromColumn - Source column identifier
     * @param toColumn - Target column identifier  
     * @param options - Options including autoCleanup flag
     * @example cy.dragCandidate('John Doe', 'initial', 'technical')
     */
    dragCandidate(candidateName: string, fromColumn: string | null, toColumn: string, options?: { autoCleanup?: boolean }): Chainable<string>

    /**
     * Wait for and validate API calls
     * @param method - HTTP method (GET, PUT, POST, etc.)
     * @param endpoint - API endpoint pattern to wait for
     * @example cy.waitForApiCall('PUT', '/candidates/')
     */
    waitForApiCall(method: string, endpoint: string): Chainable<void>

    /**
     * Revert candidate to original position (for test cleanup)
     * @param candidateName - Full name of candidate to revert
     * @param originalColumn - Original column identifier
     * @example cy.revertCandidatePosition('John Doe', 'initial')
     */
    revertCandidatePosition(candidateName: string, originalColumn: string): Chainable<void>

    /**
     * Verify candidate distribution across columns matches expected counts
     * @param expectedDistribution - Object mapping column IDs to expected candidate counts
     * @example cy.verifyCandidateDistribution({ 'initial': 1, 'technical': 1, 'manager': 1 })
     */
    verifyCandidateDistribution(expectedDistribution: Record<string, number>): Chainable<void>
  }
}