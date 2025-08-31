# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LTI (Talent Tracking System) is a full-stack React + Express application for recruitment management. The system manages candidates, positions, applications, interviews, and companies with a sophisticated database schema.

**Architecture Pattern**: Domain-Driven Design (DDD) with hexagonal architecture
- **Domain Layer**: Business entities and logic (`backend/src/domain/models/`)
- **Application Layer**: Use cases and services (`backend/src/application/services/`)
- **Infrastructure Layer**: Database access via Prisma ORM
- **Presentation Layer**: Controllers and routes (`backend/src/presentation/`)

## Development Commands

### Backend (Express + TypeScript + Prisma)
```bash
cd backend
npm install                    # Install dependencies
npm run dev                    # Development server with hot reload
npm run build                  # Compile TypeScript
npm start                      # Run compiled production build
npm test                       # Run Jest tests
npm run prisma:generate        # Generate Prisma client
```

### Frontend (React + TypeScript)
```bash
cd frontend
npm install                    # Install dependencies
npm start                      # Development server
npm run build                  # Production build
npm test                       # Run tests with custom Jest config
```

### E2E Testing (Cypress)
```bash
cd frontend
# Prerequisites: Backend running on :3010, Frontend on :3000, Database seeded
npm run cy:open                # Interactive mode with browser window
npm run cy:run:headless        # Headless mode for CI/CD
npm run cy:run -- --spec "cypress/integration/position-board.spec.js"  # Single test file

# Reset test data before running tests
npx tsx ../backend/prisma/seed.ts  # Reset database to clean state
```

### Database Setup
```bash
docker compose up -d           # Start PostgreSQL container
cd backend
npm install
npx prisma generate            # Generate client
npx prisma migrate dev         # Run migrations
npx tsx prisma/seed.ts         # Seed database with sample data (using tsx for compatibility)
npx prisma studio              # Open database GUI in browser (http://localhost:5555)
```

## Key Architecture Patterns

### Domain Models
- **Candidate**: Root aggregate with Education, WorkExperience, Resume relations
- **Position**: Owned by Company with InterviewFlow configuration
- **Application**: Links Candidate to Position with interview tracking
- **Interview**: Tracks individual interview sessions with scoring

### Database Schema
- **PostgreSQL** with connection: `postgresql://LTIdbUser:D1ymf8wyQEGthFR1E9xhCq@localhost:5432/LTIdb`
- **Prisma ORM** with schema at `backend/prisma/schema.prisma`
- **Migrations** in `backend/prisma/migrations/`

### API Endpoints
- `POST /candidates` - Create candidate with nested education/experience
- `POST /upload` - File upload (PDF/DOCX only)
- `GET /position/{id}/candidates` - Kanban board data
- `PUT /candidates/{id}` - Update interview stage

See `backend/api-spec.yaml` for complete OpenAPI specification.

## Code Quality Standards

The project follows **SOLID principles** and **DDD patterns**:

- **Single Responsibility**: Each service class has focused purpose
- **Domain Encapsulation**: Business logic contained in domain models
- **Repository Pattern**: Data access abstracted through repositories
- **Value Objects**: Education and WorkExperience as domain concepts

See `backend/ManifestoBuenasPracticas.md` for detailed architectural guidelines.

## Frontend Architecture

- **React 18** with TypeScript
- **Bootstrap 5** + React Bootstrap for styling
- **React Router** for navigation
- **@dnd-kit** for Kanban drag-and-drop functionality
- **Kanban Board**: Main UI pattern for candidate management

### Key Components
- `KanbanBoard.tsx` - Main dashboard with drag-and-drop
- `PositionDetail.tsx` - Position management interface
- `CandidateCard.tsx` - Individual candidate representation

## Testing Strategy

### Unit & Integration Tests
- **Backend**: Jest with ts-jest preset for unit tests
- **Frontend**: React Testing Library + Jest
- Test files follow `*.test.ts` naming convention
- Tests cover services and controllers with domain logic focus

### E2E Tests (Cypress)
- **Test Suites**: 3 core test files covering essential Kanban board functionality
- **Coverage**: Position loading, candidate movement, data persistence, error handling
- **Status**: All Gherkin scenarios implemented with 100% success rate

#### Test Files & Status
```
cypress/integration/
├── position-board.spec.js         # ✅ 9/9 passing - Page loading & navigation
├── candidate-movement.spec.js     # ✅ 10/10 passing - Drag & drop functionality  
└── data-scientist-validation.spec.js # ✅ 7/7 passing - Data Scientist workflow
```

#### Gherkin Scenario Coverage
- ✅ **Scenario 1**: Initial board loading - `position-board.spec.js`
- ✅ **Scenario 2**: Candidate drag & drop - `candidate-movement.spec.js`
- ✅ **Scenario 3**: Data persistence - Validated within candidate-movement tests
- ✅ **Scenario 4**: Error handling - Basic validation in core scenarios
- ✅ **Scenario 5**: Data Scientist validation - `data-scientist-validation.spec.js`

## File Upload System

Uses Multer middleware for handling CV uploads:
- **Accepted formats**: PDF, DOCX
- **Storage**: Local filesystem in `uploads/` directory
- **API**: POST `/upload` returns filePath and fileType

## Development Notes

- **TypeScript strict mode** enabled for both frontend and backend
- **ESLint + Prettier** configured for code formatting
- **Prisma Client** generated after schema changes
- **Hot reload** available in development mode
- **CORS** configured for frontend-backend communication (localhost:3000 ↔ localhost:3010)
- Con las modificaciones que hicimos a @backend/prisma/seed.ts los ids quedaron altos. Por lo que indicas en @documentation/user-stories.md en por ejemplo: Escenario 1: Carga Inicial del Tablero
Navegación: Usuario accede a /position/1 (Senior Full-Stack Engineer) \
no va a servir. Podemos restablecer toda la data de la base de datos? hacer drop, ecitar los ids de la base de datos, o modificar los endpoints en la documentación de la historia d eusuario para no tener problemas?