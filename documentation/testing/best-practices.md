# Cypress E2E Testing Best Practices - LTI System

Comprehensive guide for developing reliable and maintainable E2E tests for the LTI Kanban system.

## 📋 **Test Structure Guidelines**

### **File Organization**
```
cypress/
├── integration/              # Test files
│   ├── {feature}.spec.js     # Feature-specific tests  
│   └── {workflow}.spec.js    # User workflow tests
├── support/
│   ├── commands.js           # Custom commands
│   └── e2e.js               # Global configuration
├── fixtures/ (unused)       # Static test data (we use real DB)
└── screenshots/videos/      # Auto-generated artifacts
```

### **Test File Naming Convention**
- **Feature Tests**: `{feature-name}.spec.js` (e.g., `candidate-movement.spec.js`)
- **Workflow Tests**: `{workflow-name}.spec.js` (e.g., `data-scientist-workflow.spec.js`)
- **Integration Tests**: `{integration-type}.spec.js` (e.g., `data-persistence.spec.js`)

### **Test Structure Template**
```javascript
// {Feature} Tests
// 🎯 IMPLEMENTS: Gherkin Scenario X - "Scenario Name"
// 📖 See: /cypress/GHERKIN-TO-CYPRESS-MAPPING.md for complete scenario mapping

describe('{Feature Name}', () => {
  before(() => {
    cy.setupDatabase() // Database reset once per file
  })

  beforeEach(() => {
    cy.visitPosition(1) // Setup for each test
  })

  describe('{Feature Category}', () => {
    it('should {specific behavior}', () => {
      // Test implementation
    })
    
    // Include cleanup if test modifies data
    afterEach(() => {
      // Cleanup specific to this test if needed
    })
  })
})
```

## 🎯 **Data-TestId Naming Standards**

### **Naming Convention**
```javascript
// Pattern: [component-type]-[component-name]-[identifier]
data-testid="candidate-card-123"
data-testid="kanban-column-2"  
data-testid="position-title"
data-testid="error-message"
```

### **Component-Specific Standards**

#### **Kanban Board Elements**
```javascript
// Board container
data-testid="kanban-board"

// Columns with step ID
data-testid="kanban-column-{stepId}"    // e.g., "kanban-column-1"

// Candidate cards with candidate ID  
data-testid="candidate-card-{candidateId}"  // e.g., "candidate-card-123"

// Position information
data-testid="position-title"
data-testid="position-description"
```

#### **Interactive Elements**
```javascript
// Buttons
data-testid="btn-{action}"              // e.g., "btn-save", "btn-cancel"

// Forms
data-testid="form-{purpose}"            // e.g., "form-candidate-edit"
data-testid="input-{field}"             // e.g., "input-email", "input-phone"

// Navigation
data-testid="nav-{destination}"         // e.g., "nav-positions", "nav-candidates"

// Status indicators
data-testid="status-{type}"             // e.g., "status-loading", "status-error"
```

#### **Content Areas**
```javascript
// Information displays
data-testid="info-{type}"               // e.g., "info-candidate", "info-position"

// Lists and tables
data-testid="list-{content}"            // e.g., "list-candidates", "list-positions"
data-testid="table-{content}"           // e.g., "table-interviews"

// Modal dialogs
data-testid="modal-{purpose}"           // e.g., "modal-confirm-delete"
```

### **Selector Best Practices**

#### **✅ Recommended Selectors**
```javascript
// 1. data-testid (preferred)
cy.get('[data-testid="candidate-card-123"]')

// 2. Semantic HTML with context
cy.get('button').contains('Save')
cy.get('h1[data-testid="position-title"]')

// 3. ARIA attributes for accessibility validation
cy.get('[aria-label="Move candidate"]')
cy.get('[role="button"]')
```

#### **❌ Avoid These Selectors**
```javascript
// Class names (can change with CSS updates)
cy.get('.btn-primary')

// Tag-only selectors (too broad)
cy.get('button')

// Text-only selectors (brittle with i18n)
cy.get('Save')

// Index-based selectors (brittle with dynamic content)
cy.get('div:nth-child(3)')
```

## 🧪 **Test Development Patterns**

### **Data Setup Strategy**
```javascript
// ✅ Database reset once per test file
before(() => {
  cy.setupDatabase() // Resets entire database to known state
})

// ✅ Navigation setup per test
beforeEach(() => {
  cy.visitPosition(1) // Navigate to test position
})

// ✅ Cleanup after data-modifying tests
afterEach(() => {
  // Only if test modifies data
  cy.dragCandidate('John Doe', 1) // Reset to initial position
})
```

### **API Integration Testing**
```javascript
// ✅ Test both UI and API
it('should move candidate via drag & drop', () => {
  // 1. Perform UI action
  cy.dragCandidate('John Doe', 2)
  
  // 2. Verify API call was made
  cy.request('GET', 'http://localhost:3010/positions/1/candidates')
    .then((response) => {
      const johnDoe = response.body.find(c => c.candidate.firstName === 'John')
      expect(johnDoe.currentInterviewStep).to.equal('Technical Interview')
    })
  
  // 3. Verify UI reflects change
  cy.get('[data-testid="kanban-column-2"]')
    .should('contain', 'John Doe')
})
```

### **Error Handling Testing**
```javascript
// ✅ Simulate network errors
it('should handle API errors gracefully', () => {
  // Intercept and force error
  cy.intercept('PUT', '/candidates/*', { statusCode: 500 }).as('updateError')
  
  // Perform action that should fail
  cy.dragCandidate('John Doe', 2)
  
  // Verify error handling
  cy.wait('@updateError')
  cy.get('[data-testid="error-message"]')
    .should('be.visible')
    .and('contain', 'Error updating candidate')
  
  // Verify rollback behavior
  cy.get('[data-testid="kanban-column-1"]')
    .should('contain', 'John Doe') // Should remain in original position
})
```

### **Performance Testing**
```javascript
// ✅ Measure page load performance
it('should load position page within performance budget', () => {
  const startTime = Date.now()
  
  cy.visitPosition(1)
  
  cy.get('[data-testid="kanban-board"]')
    .should('be.visible')
    .then(() => {
      const loadTime = Date.now() - startTime
      expect(loadTime).to.be.lessThan(3000) // 3 second budget
    })
})
```

## 🔧 **Custom Commands Best Practices**

### **Command Design Principles**
```javascript
// ✅ Single responsibility
Cypress.Commands.add('dragCandidate', (candidateName, toColumn, options = {}) => {
  // Focused on one specific action
})

// ✅ Configurable with defaults
Cypress.Commands.add('visitPosition', (positionId = 1) => {
  // Sensible defaults with override capability
})

// ✅ Include validation
Cypress.Commands.add('verifyCandidateDistribution', (distribution) => {
  // Built-in assertions for reliability
})
```

### **Command Documentation**
```javascript
/**
 * Moves a candidate between interview stages using API call for reliability
 * @param {string} candidateName - Full name of candidate to move
 * @param {number} toColumn - Target column ID (1-5)
 * @param {Object} options - Additional options
 * @param {number} options.positionId - Position ID (default: 1)
 * @example
 * cy.dragCandidate('John Doe', 2)
 * cy.dragCandidate('Jane Smith', 5, { positionId: 2 })
 */
Cypress.Commands.add('dragCandidate', (candidateName, toColumn, options = {}) => {
  // Implementation...
})
```

## 🎪 **Debugging & Troubleshooting Guidelines**

### **Interactive Debugging**
```javascript
// ✅ Add strategic logging
cy.log('Starting candidate movement test')

// ✅ Pause execution for inspection  
cy.pause() // Stops execution, allows manual inspection

// ✅ Debug specific elements
cy.get('[data-testid="candidate-card-123"]').debug()

// ✅ Screenshot at critical points
cy.screenshot('before-drag-operation')
```

### **API Response Debugging**
```javascript
// ✅ Log API responses for troubleshooting
cy.request('GET', 'http://localhost:3010/positions/1/candidates')
  .then((response) => {
    console.log('API Response:', response.body)
    // Test assertions here
  })

// ✅ Verify API payload structure
cy.intercept('PUT', '/candidates/*').as('updateCandidate')
cy.dragCandidate('John Doe', 2)
cy.wait('@updateCandidate').then((interception) => {
  expect(interception.request.body).to.have.property('currentInterviewStep')
})
```

### **Common Issues & Solutions**

#### **"Timed out retrying" Errors**
```javascript
// ❌ Generic timeout
cy.get('[data-testid="element"]')

// ✅ Explicit timeout with context
cy.get('[data-testid="element"]', { timeout: 15000 })
  .should('be.visible')
```

#### **Flaky Tests Due to Async Operations**
```javascript
// ❌ Immediate assertion after action
cy.dragCandidate('John Doe', 2)
cy.get('[data-testid="kanban-column-2"]').should('contain', 'John Doe')

// ✅ Wait for API completion
cy.dragCandidate('John Doe', 2)
cy.wait(1000) // Allow API time to complete
cy.get('[data-testid="kanban-column-2"]').should('contain', 'John Doe')
```

#### **Test State Bleeding**
```javascript
// ❌ No cleanup
it('should move candidate', () => {
  cy.dragCandidate('John Doe', 2)
  // Test ends, John Doe remains in column 2
})

// ✅ Proper cleanup
it('should move candidate', () => {
  cy.dragCandidate('John Doe', 2)
  // Test logic...
  
  // Cleanup
  cy.dragCandidate('John Doe', 1) // Return to original position
})
```

## 📊 **Test Quality Metrics**

### **Success Criteria**
- **Reliability**: 0% flaky tests (100% reproducible)
- **Performance**: Suite executes in <5 minutes
- **Coverage**: All Gherkin scenarios implemented
- **Maintainability**: Clear test structure and documentation

### **Code Quality Standards**
```javascript
// ✅ Clear test descriptions
it('should move candidate from Initial Screening to Technical Interview', () => {
  // Test implementation
})

// ✅ Specific assertions
cy.get('[data-testid="kanban-column-2"]')
  .should('contain', 'John Doe')
  .and('not.contain', 'Jane Smith')

// ✅ Error context
cy.dragCandidate('John Doe', 2)
  .should('complete successfully')
  .then(() => {
    cy.log('✅ Candidate movement completed')
  })
```

### **Performance Guidelines**
- **Database Setup**: Once per file maximum (`before()` hook)
- **Page Navigation**: Minimize unnecessary page loads
- **API Calls**: Batch requests when possible
- **Assertions**: Use efficient selectors with appropriate timeouts

## 🔄 **Maintenance Workflows**

### **Adding New Tests**
1. **Map to Gherkin**: Add scenario to `user-stories.md`
2. **Update Mapping**: Document in `GHERKIN-TO-CYPRESS-MAPPING.md`
3. **Implement Test**: Follow naming and structure conventions
4. **Add Cleanup**: Ensure test doesn't affect others
5. **Update Documentation**: Update README status tables

### **Updating Test Data**
1. **Modify Seed**: Update `backend/prisma/seed.ts`
2. **Update Commands**: Adjust column mappings in `cypress/support/commands.js`
3. **Test Validation**: Run full suite to verify compatibility
4. **Documentation**: Update any affected documentation

### **Debugging Failed Tests**
1. **Screenshots**: Check `cypress/screenshots/` for failure context
2. **Videos**: Review `cypress/videos/` for complete test execution
3. **Logs**: Use `cy.log()` statements for detailed debugging
4. **Interactive Mode**: Use `npm run cy:open` for step-by-step debugging

## 🛡️ **Quality Assurance Checklist**

### **Before Submitting New Tests**
- [ ] Test passes consistently (3+ runs)
- [ ] Proper data-testid selectors used
- [ ] Gherkin scenario mapping documented
- [ ] Cleanup implemented for data-modifying tests
- [ ] Error handling tested where applicable
- [ ] Performance within acceptable bounds
- [ ] Comments explain complex logic
- [ ] Follows project naming conventions

### **Code Review Guidelines**
- [ ] Test names clearly describe expected behavior
- [ ] Selectors are stable and semantic
- [ ] No hardcoded values that could break with data changes
- [ ] Appropriate use of custom commands
- [ ] Error scenarios covered
- [ ] Documentation updated accordingly

---

**Created**: 2025-08-31  
**Maintained by**: QA Team  
**Last Updated**: During Phase 6 implementation  
**Next Review**: When adding new test scenarios or framework updates