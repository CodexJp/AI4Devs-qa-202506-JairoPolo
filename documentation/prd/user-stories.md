# Historia de Usuario Mejorada: Pruebas E2E para Sistema de Gestión de Candidatos

## 📋 **Descripción Funcional**

**Como** QA Engineer del sistema LTI  
**Quiero** implementar pruebas E2E completas para la interfaz de gestión de candidatos  
**Para** garantizar que el tablero Kanban funcione correctamente y los cambios de estado se persistan adecuadamente

### 🔄 **Diagrama de Secuencia**

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend (React)
    participant B as Backend (Express)
    participant DB as PostgreSQL
    
    U->>F: Accede a /position/:id
    F->>B: GET /position/:id/candidates
    B->>DB: SELECT applications JOIN candidates JOIN interviewSteps
    DB-->>B: Datos candidatos por etapa
    B-->>F: JSON estructura Kanban
    F-->>U: Render tablero con columnas/tarjetas
    
    U->>F: Arrastra candidato entre columnas
    F->>F: Actualiza UI optimistically
    F->>B: PUT /candidates/:candidateId
    Note over F,B: Body: { currentInterviewStep: newStepId }
    B->>DB: UPDATE application SET currentInterviewStep
    DB-->>B: Confirmación actualización
    B-->>F: 200 OK + datos actualizados
    F->>F: Confirma cambio UI
```

## 🎯 **Funcionalidad Detallada**

### **Escenario 1: Carga Inicial del Tablero**
1. **Navegación**: Usuario accede a `/position/1` (Senior Full-Stack Engineer)
2. **Carga datos**: Sistema consulta candidatos y etapas de entrevista
3. **Renderizado**: Tablero Kanban muestra columnas:
   - `Initial Screening` (2 candidatos)
   - `Technical Interview` (1 candidato) 
   - `Manager Interview` (1 candidato)

### **Escenario 2: Cambio de Etapa (Drag & Drop)**
1. **Interacción**: Usuario arrastra tarjeta de "John Doe" desde "Initial Screening" a "Technical Interview"
2. **Actualización UI**: Tarjeta se mueve visualmente de inmediato
3. **Persistencia**: Sistema envía PUT a `/candidates/:id` con nueva etapa
4. **Confirmación**: Backend actualiza `application.currentInterviewStep` y responde 200

## 🔧 **Especificaciones Técnicas**

### **Endpoints Afectados**
```typescript
GET /position/:id/candidates -> {
  position: Position,
  applications: Array<{
    id: number,
    candidate: Candidate,
    currentInterviewStep: InterviewStep,
    notes?: string
  }>
}

PUT /candidates/:id -> {
  currentInterviewStep: number
}
```

### **Archivos a Modificar**
```
cypress/
├── e2e/
│   └── position.cy.js           # ✅ Crear - Pruebas E2E principales
├── fixtures/
│   └── positions.json           # ✅ Crear - Datos de test
└── support/
    ├── commands.js              # ✅ Modificar - Comandos personalizados
    └── e2e.js                   # ✅ Verificar configuración

frontend/src/
├── components/
│   ├── KanbanBoard.tsx          # 🔍 Verificar selectores data-testid
│   └── CandidateCard.tsx        # 🔍 Verificar selectores data-testid
└── pages/
    └── PositionDetail.tsx       # 🔍 Verificar selectores data-testid

backend/src/
└── presentation/routes/
    └── candidateRoutes.ts       # 🔍 Verificar endpoint PUT existe
```

### **Modelos de Datos**
- `Application.currentInterviewStep` → Campo principal a actualizar
- `InterviewStep.orderIndex` → Para validar secuencia correcta
- `Position.interviewFlowId` → Para cargar etapas específicas

## ✅ **Criterios de Aceptación**

### **AC1: Carga de Página**
- [ ] Título de posición visible en `[data-testid="position-title"]`
- [ ] Columnas Kanban renderizan con nombres correctos `[data-testid="kanban-column-{stepId}"]`
- [ ] Tarjetas candidatos aparecen en columna correspondiente `[data-testid="candidate-card-{candidateId}"]`
- [ ] Al menos 2 candidatos visible por posición

### **AC2: Drag & Drop Funcional**
- [ ] Tarjeta se puede arrastrar entre columnas
- [ ] UI actualiza inmediatamente (optimistic update)
- [ ] Request PUT `/candidates/:id` se ejecuta con payload correcto
- [ ] Response 200 confirma actualización
- [ ] Refresh página mantiene nueva posición

### **AC3: Validaciones de Estado**
- [ ] No se permite mover a etapas inexistentes
- [ ] Candidatos aparecen solo en una columna
- [ ] Estado persiste después de reload
- [ ] Manejo de errores de red (rollback UI)

## 🧪 **Casos de Prueba Específicos**

### **Escenarios E2E en Formato Gherkin**

#### **Feature: Gestión del Tablero Kanban de Candidatos**

```gherkin
Feature: Gestión del Tablero Kanban de Candidatos
  Como QA Engineer
  Quiero verificar que el tablero Kanban funcione correctamente
  Para garantizar una experiencia de usuario fluida en el proceso de selección

  Background:
    Given la base de datos está poblada con datos de prueba
    And el backend está ejecutándose en "http://localhost:3010"
    And el frontend está ejecutándose en "http://localhost:3000"

  Scenario: Carga inicial del tablero de posición
    Given existe una posición "Senior Full-Stack Engineer" con ID 1
    And la posición tiene 3 candidatos en diferentes etapas
    When navego a "/position/1"
    Then veo el título "Senior Full-Stack Engineer"
    And veo 3 columnas de etapas de entrevista
    And veo las columnas "Initial Screening", "Technical Interview", "Manager Interview"
    And veo al menos 1 candidato en cada columna
    And cada tarjeta de candidato muestra nombre y información básica

  Scenario: Mover candidato entre etapas mediante drag & drop
    Given estoy en la página de la posición con ID 1
    And veo a "John Doe" en la columna "Initial Screening"
    When arrastro la tarjeta de "John Doe" a la columna "Technical Interview"
    Then la tarjeta se mueve visualmente a la nueva columna
    And se ejecuta una llamada PUT a "/candidates/:id"
    And el payload contiene el nuevo currentInterviewStep
    And recibo una respuesta 200 del servidor
    And la tarjeta permanece en la nueva columna

  Scenario: Persistencia de cambios después del refresh
    Given he movido a "John Doe" a "Technical Interview"
    And el cambio se ha guardado exitosamente
    When recargo la página
    Then "John Doe" aparece en la columna "Technical Interview"
    And no aparece en su ubicación anterior
    And el estado del tablero es consistente

  Scenario: Manejo de errores de red durante drag & drop
    Given estoy en la página de la posición
    And simulo un error de red 500
    When intento mover un candidato a otra etapa
    Then veo un mensaje de error
    And la tarjeta regresa a su posición original
    And el estado del tablero se mantiene consistente

  Scenario: Validación de etapas de Data Scientist
    Given navego a la posición "Data Scientist" con ID 2
    When la página carga completamente
    Then veo el título "Data Scientist"
    And veo 2 columnas: "HR Screening" y "Data Analysis Challenge"
    And veo al menos 1 candidato en alguna de las columnas
    And puedo mover candidatos entre estas 2 etapas
```

### **Test Suite: Position Board E2E (Cypress)**
```javascript
describe('Position Kanban Board', () => {
  it('loads position with candidates in correct columns')
  it('moves candidate between interview stages')
  it('persists stage changes after page refresh') 
  it('handles network errors gracefully')
  it('displays correct candidate count per stage')
  it('validates Data Scientist position workflow')
})
```

### **Test Data Requirements**
```json
{
  "positions": [
    {
      "id": 1,
      "title": "Senior Full-Stack Engineer",
      "candidateCount": 3,
      "stages": ["Initial Screening", "Technical Interview", "Manager Interview"]
    },
    {
      "id": 2, 
      "title": "Data Scientist",
      "candidateCount": 2,
      "stages": ["HR Screening", "Data Analysis Challenge"]
    }
  ]
}
```

## 📚 **Impacto en Documentación**

### **Documentación a Actualizar**
- `README.md` → Sección "Testing" con comandos Cypress
- `CLAUDE.md` → Comandos de testing E2E
- `cypress/README.md` → Guía de pruebas específica

### **Tests Requeridos**

#### **E2E Tests (Cypress)**
```
cypress/e2e/
├── position-board.cy.js        # Carga y navegación tablero
├── candidate-movement.cy.js    # Drag & drop entre etapas  
├── data-persistence.cy.js      # Persistencia estado
└── error-handling.cy.js        # Manejo errores de red
```

#### **Configuración de Testing**
```javascript
// cypress.config.js
{
  baseUrl: 'http://localhost:3000',
  env: {
    apiUrl: 'http://localhost:3010',
    testPositionId: 1
  }
}
```

---

**Creado**: 2025-08-31  
**Estado**: ✅ Aprobado para implementación