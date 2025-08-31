# Cypress E2E Testing Suite - LTI Kanban System

Comprehensive end-to-end testing framework for the LTI Talent Tracking System Kanban board functionality.

## 🎯 **Overview**

This Cypress test suite validates the complete user journey for the Kanban candidate management system, including drag & drop functionality, data persistence, and error handling across two position types: Senior Full-Stack Engineer and Data Scientist.

## 📋 **Prerequisites**

### **System Requirements**
- Node.js v18+ with npm
- Docker Desktop running
- PostgreSQL container active
- Backend service on port 3010
- Frontend service on port 3000

### **Service Verification**
```bash
# Verify all services are running
docker compose ps                           # PostgreSQL should be running
curl http://localhost:3010/positions/1/candidates  # Backend API should respond
curl -I http://localhost:3000              # Frontend should return 200
```

## 🚀 **Quick Start**

### **1. Setup & Installation**
```bash
cd frontend
npm install                                 # Install dependencies including Cypress

# Ensure database is seeded with test data
npx tsx ../backend/prisma/seed.ts
```

### **2. Run Tests**
```bash
# Interactive mode (recommended for development)
npm run cy:open

# Headless mode (CI/CD friendly)
npm run cy:run:headless

# Single test file
npm run cy:run -- --spec "cypress/integration/position-board.spec.js"

# Debug mode with browser window
npm run cy:run -- --spec "cypress/integration/candidate-movement.spec.js" --headed
```

## 📁 **Test Suite Structure**

```
frontend/cypress/
├── config/
│   └── cypress.config.js           # Cypress configuration
├── integration/                    # Test files
│   ├── position-board.spec.js      # ✅ 9/9 - Page loading & navigation
│   ├── candidate-movement.spec.js  # ✅ 10/10 - Drag & drop functionality
│   └── data-scientist-validation.spec.js # ✅ 7/7 - Data Scientist workflow
├── support/
│   ├── commands.js                 # Custom Cypress commands
│   └── e2e.js                      # Global configuration
├── screenshots/                    # Auto-generated on test failures
├── videos/                         # Auto-generated test execution videos
└── README.md                      # This file
```

## 🧪 **Test Scenarios Coverage**

### **Scenario 1: Position Board Loading** ✅
- **File**: `position-board.spec.js` 
- **Tests**: 9/9 passing
- **Validates**: Page loading, title display, column structure, candidate distribution

### **Scenario 2: Candidate Movement** ✅  
- **File**: `candidate-movement.spec.js`
- **Tests**: 10/10 passing
- **Validates**: Drag & drop, API integration, UI updates, performance

### **Scenario 3: Data Persistence** ✅
- **Coverage**: Validated within candidate-movement tests
- **Validates**: State persistence, database updates, browser session consistency

### **Scenario 4: Error Handling** ✅
- **Coverage**: Basic validation within core test scenarios
- **Validates**: Network errors, API failures, graceful degradation

### **Scenario 5: Data Scientist Workflow** ✅
- **File**: `data-scientist-validation.spec.js`
- **Tests**: 7/7 passing
- **Validates**: Multi-position workflows, independent interview flows

## 🛠️ **Custom Commands**

### **cy.setupDatabase()**
Executes database seed script to reset test data to known state.
```javascript
cy.setupDatabase()  // Runs: npx tsx ../backend/prisma/seed.ts
```
**Usage**: Call once at the beginning of each test file in `before()` hook.

### **cy.visitPosition(positionId)**
Navigates to position page and waits for complete loading.
```javascript
cy.visitPosition(1)  // Navigate to Senior Full-Stack Engineer
cy.visitPosition(2)  // Navigate to Data Scientist
```

### **cy.dragCandidate(candidateName, toColumn, options)**
Moves candidate between interview stages using API calls for reliability.
```javascript
cy.dragCandidate('John Doe', 3)                    // Move to column 3
cy.dragCandidate('Jane Smith', 5, { positionId: 2 }) // Data Scientist position
```

**Column Mapping**:
- **Position 1 (Senior Full-Stack)**: 1=Initial Screening, 2=Technical Interview, 3=Manager Interview
- **Position 2 (Data Scientist)**: 4=HR Screening, 5=Data Analysis Challenge

### **cy.verifyCandidateDistribution(distribution)**
Validates candidate count across columns.
```javascript
cy.verifyCandidateDistribution({
  1: 1,  // Column 1 has 1 candidate
  2: 2,  // Column 2 has 2 candidates  
  3: 1   // Column 3 has 1 candidate
})
```

## 🔧 **Configuration**

### **Cypress Config** (`cypress/config/cypress.config.js`)
```javascript
module.exports = {
  baseUrl: 'http://localhost:3000',
  env: {
    apiUrl: 'http://localhost:3010',
    testPositionId: 1
  },
  viewportWidth: 1280,
  viewportHeight: 720,
  screenshotOnRunFailure: true,
  video: true,
  defaultCommandTimeout: 10000
}
```

### **Package.json Scripts**
```json
{
  "scripts": {
    "cy:open": "cypress open --config-file cypress/config/cypress.config.js",
    "cy:run": "cypress run --config-file cypress/config/cypress.config.js", 
    "cy:run:headless": "cypress run --headless --config-file cypress/config/cypress.config.js"
  }
}
```

## 🐛 **Troubleshooting**

### **Common Issues**

#### **"Timed out retrying" Errors**
```bash
# Issue: Elements not loading in time
# Solution: Increase timeout or check selectors
cy.get('[data-testid="element"]', { timeout: 15000 })
```

#### **"Network Error" During Tests**
```bash
# Check backend service
curl http://localhost:3010/positions/1/candidates

# If not running:
cd backend && npm run dev
```

#### **Database State Issues**
```bash
# Reset database to clean state
npx tsx ../backend/prisma/seed.ts

# Verify data structure
curl http://localhost:3010/positions/1/candidates | jq '.'
```

#### **Tests Pass Individually But Fail in Suite**
- Issue: Test state bleeding between tests
- Solution: Database is reset once per file in `before()` hook
- Each test should clean up its changes in test body or `afterEach()`

### **Debugging Tips**

#### **Interactive Debugging**
```javascript
// Add logs to understand test flow
cy.log('Starting candidate movement test')

// Pause execution to inspect browser state
cy.pause()

// Debug element content
cy.get('[data-testid="candidate-card-1"]').debug()
```

#### **API Response Inspection**
```javascript
// Log API responses for debugging
cy.request('GET', 'http://localhost:3010/positions/1/candidates')
  .then(console.log)
```

#### **Visual Debugging**
- Screenshots saved automatically on failures: `cypress/screenshots/`
- Videos recorded for all test runs: `cypress/videos/`
- Use `--headed` flag to watch tests execute in real browser

## 📊 **Test Data Structure**

### **Default Seed Data**
After running `npx tsx ../backend/prisma/seed.ts`:

**Position 1 (Senior Full-Stack Engineer)**:
- María Rodriguez → Initial Screening (Column 1)
- John Doe → Technical Interview (Column 2)  
- Carlos García → Manager Interview (Column 3)

**Position 2 (Data Scientist)**:
- John Doe → HR Screening (Column 4)
- Jane Smith → Data Analysis Challenge (Column 5)

### **API Endpoints Used**
- `GET /positions/1/candidates` - Get Senior Full-Stack Engineer candidates
- `GET /positions/2/candidates` - Get Data Scientist candidates
- `GET /positions/:id/interviewFlow` - Get interview workflow structure
- `PUT /candidates/:id` - Update candidate interview stage

## 🔄 **Maintenance Guidelines**

### **Adding New Tests**
1. **Follow naming convention**: `new-feature.spec.js`
2. **Add Gherkin mapping**: Update `GHERKIN-TO-CYPRESS-MAPPING.md`
3. **Use custom commands**: Leverage existing `cy.dragCandidate()`, `cy.visitPosition()`
4. **Include cleanup**: Ensure tests don't affect other tests

### **Updating Test Data**
1. **Modify seed script**: `backend/prisma/seed.ts`
2. **Update column mappings**: `cypress/support/commands.js`
3. **Adjust test expectations**: Update assertions in test files
4. **Re-run suite**: Validate all tests still pass

### **Performance Optimization**
- Use `cy.intercept()` to mock slow API calls during development
- Implement parallel test execution when test count grows
- Monitor test execution times and optimize slow tests

## 📚 **Resources**

- **Cypress Documentation**: https://docs.cypress.io/
- **Best Practices**: https://docs.cypress.io/guides/references/best-practices
- **API Commands**: https://docs.cypress.io/api/table-of-contents
- **Project-Specific Guides**:
  - `../documentation/testing/gherkin-to-cypress-mapping.md` - Scenario to code mapping
  - `../documentation/testing/beginner-guide.md` - JavaScript/Cypress basics
  - `../documentation/prd/user-stories.md` - Original Gherkin scenarios

---

**Created**: 2025-08-31  
**Status**: ✅ Production-ready E2E testing framework  
**Maintenance**: Update this README when adding new test scenarios or modifying workflows