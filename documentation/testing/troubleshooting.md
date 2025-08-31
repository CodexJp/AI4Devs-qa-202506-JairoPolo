# Cypress E2E Testing Troubleshooting Guide

Quick reference for resolving common issues with the LTI Cypress test suite.

## 🚨 **Emergency Quick Fixes**

### **Tests Won't Start**
```bash
# Check if all services are running
./verify-services.sh

# If services are down, start them:
docker compose up -d                    # PostgreSQL
cd backend && npm run dev               # Backend API
cd frontend && npm start                # Frontend React app
```

### **All Tests Failing**
```bash
# Reset database to clean state
cd backend
npx tsx prisma/seed.ts

# Clear Cypress cache
cd frontend
npx cypress cache clear
npm run cy:cache:clear

# Restart Cypress
npm run cy:open
```

## 🔧 **Common Error Messages & Solutions**

### **"Network Error" / "ECONNREFUSED"**
**Error**: `cy.request() failed trying to load: http://localhost:3010`

**Causes & Solutions**:
```bash
# 1. Backend not running
cd backend && npm run dev

# 2. Wrong port configuration
# Check cypress.config.js baseUrl and env.apiUrl

# 3. Database connection failed
docker compose ps  # Verify PostgreSQL is running
```

### **"Timed out retrying after 4000ms"**
**Error**: `Expected to find element: [data-testid="candidate-card-1"], but never found it.`

**Causes & Solutions**:
```javascript
// 1. Element loading slowly
cy.get('[data-testid="candidate-card-1"]', { timeout: 15000 })

// 2. Wrong selector
cy.get('[data-testid*="candidate-card"]') // Use partial match

// 3. Page not fully loaded
beforeEach(() => {
  cy.visitPosition(1)
  cy.get('[data-testid="kanban-board"]').should('be.visible')
})
```

### **"Cannot read properties of undefined"**
**Error**: `Cannot read properties of undefined (reading 'interviewSteps')`

**Causes & Solutions**:
```javascript
// 1. API response structure changed
cy.request('GET', '/positions/1/interviewFlow')
  .then((response) => {
    console.log('Response structure:', response.body)
    // Verify actual structure before accessing nested properties
  })

// 2. Missing data in database
// Run: npx tsx prisma/seed.ts

// 3. Wrong API endpoint
// Check if endpoint exists in backend/src/presentation/routes/
```

### **"Expected 3, but received 0" (Candidate Count)**
**Error**: Candidate distribution test fails

**Causes & Solutions**:
```bash
# 1. Database not seeded
cd backend && npx tsx prisma/seed.ts

# 2. Previous test modified data without cleanup
# Add proper afterEach() cleanup in tests

# 3. API endpoint returning empty data
curl http://localhost:3010/positions/1/candidates | jq '.'
```

## 🎯 **Test-Specific Issues**

### **Position Board Loading Tests**
```javascript
// Issue: Position title not found
// Solution: Wait for page load completion
cy.visitPosition(1)
cy.get('[data-testid="position-title"]', { timeout: 10000 })
  .should('be.visible')
```

### **Candidate Movement Tests**
```javascript
// Issue: Drag & drop not working
// Solution: Use API-based movement instead of UI simulation
cy.dragCandidate('John Doe', 2) // Uses API call internally

// Issue: UI not updating after movement
// Solution: Add wait for API completion
cy.dragCandidate('John Doe', 2)
cy.wait(1000) // Allow time for state update
```

### **Data Persistence Tests**
```javascript
// Issue: Changes not persisting
// Solution: Verify API response before reload
cy.dragCandidate('John Doe', 2)
cy.request('GET', 'http://localhost:3010/positions/1/candidates')
  .then((response) => {
    // Verify change in API before testing UI persistence
  })
cy.reload()
```

### **Error Handling Tests**
```javascript
// Issue: Intercepts not working
// Solution: Ensure intercept is set before action
cy.intercept('PUT', '/candidates/*', { statusCode: 500 }).as('updateError')
cy.dragCandidate('John Doe', 2)
cy.wait('@updateError')
```

## 🗃️ **Database Issues**

### **Inconsistent Test Data**
```bash
# Problem: IDs not sequential, data structure unexpected
# Solution: Reset database completely
cd backend

# Drop all data and reset sequences
npm run prisma:reset  # Or manual reset:
npx prisma migrate reset --force
npx prisma generate
npx tsx prisma/seed.ts
```

### **Connection Issues**
```bash
# Problem: Database connection refused
# Solution: Verify Docker PostgreSQL
docker compose ps
docker compose logs postgres

# If container stopped:
docker compose up -d
```

### **Seed Script Failures**
```bash
# Problem: Error running seed.ts
# Solution: Check dependencies and permissions
cd backend
npm install tsx --save-dev  # Ensure tsx is installed
npx tsx --version           # Verify tsx works
npx tsx prisma/seed.ts      # Run with explicit tsx
```

## 🖥️ **Development Environment Issues**

### **Port Conflicts**
```bash
# Problem: Port 3000 or 3010 already in use
# Solution: Find and kill conflicting processes
lsof -i :3000  # Find process using port 3000
lsof -i :3010  # Find process using port 3010

# Kill specific process
kill -9 <PID>

# Or use different ports in cypress.config.js
```

### **Node.js Version Issues**
```bash
# Problem: Cypress compatibility issues
# Solution: Verify Node.js version
node --version  # Should be v18+

# Use nvm to manage versions
nvm use 18
nvm install 18.x.x
```

### **Cache Issues**
```bash
# Problem: Cypress behaving unexpectedly
# Solution: Clear all caches
cd frontend
rm -rf node_modules/.cache
npm run cy:cache:clear
npx cypress cache clear
npm install
```

## 📱 **Cross-Browser Issues**

### **Chrome/Firefox Differences**
```javascript
// Problem: Tests pass in Chrome but fail in Firefox
// Solution: Add browser-specific handling
if (Cypress.browser.name === 'firefox') {
  cy.wait(500) // Firefox may need extra time
}
```

### **Headless vs Headed Differences**
```bash
# Problem: Tests pass in headed mode but fail headless
# Solution: Run with specific browser options
npm run cy:run -- --browser chrome --headed

# Or add delays for headless mode
```

## 🔄 **Continuous Integration Issues**

### **CI Environment Differences**
```javascript
// Problem: Tests pass locally but fail in CI
// Solution: Add CI-specific configuration
if (Cypress.env('CI')) {
  cy.wait(2000) // Extra time in CI environment
}
```

### **Resource Constraints**
```bash
# Problem: Tests timeout in CI
# Solution: Adjust timeouts in cypress.config.js
{
  defaultCommandTimeout: 15000,  # Increase from 10000
  requestTimeout: 10000,         # Increase for API calls
  responseTimeout: 30000         # Increase for slow responses
}
```

## 📞 **Getting Help**

### **Debug Information to Collect**
When reporting issues, include:
1. **Error message**: Full Cypress error output
2. **Environment**: OS, Node.js version, browser
3. **Service status**: Output of `./verify-services.sh`
4. **Database state**: Output of API call to verify data
5. **Screenshots/Videos**: From `cypress/screenshots/` and `cypress/videos/`

### **Useful Commands for Issue Reporting**
```bash
# System information
node --version
npm --version
npx cypress --version

# Service verification
./verify-services.sh

# API data verification
curl http://localhost:3010/positions/1/candidates | jq '.'

# Test data reset
cd backend && npx tsx prisma/seed.ts
```

### **escalation Path**
1. **Check this guide** for common solutions
2. **Review logs** in screenshots/videos directories
3. **Verify services** using verify-services.sh script
4. **Reset environment** (database, cache, services)
5. **Check documentation** in cypress/README.md and BEST-PRACTICES.md

---

**Created**: 2025-08-31  
**Purpose**: Quick issue resolution for LTI Cypress E2E testing  
**Maintenance**: Update when new issues patterns are identified