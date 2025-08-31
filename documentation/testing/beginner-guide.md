# Guía para Principiantes - Tests E2E con Cypress

Esta guía te ayudará a entender cómo están organizados y funcionan los tests E2E en este proyecto.

## 🎯 **¿Qué son los Tests E2E?**

**End-to-End (E2E) tests** simulan las acciones reales de un usuario en tu aplicación:
- Abrir el navegador
- Navegar a páginas específicas  
- Hacer click en botones y elementos
- Arrastrar y soltar elementos
- Verificar que todo funcione como se espera

## 📁 **Estructura de Archivos**

```
frontend/cypress/
├── config/
│   └── cypress.config.js          # Configuración principal de Cypress
├── integration/                   # Archivos de tests E2E
│   ├── position-board.spec.js     # Tests de carga de página
│   ├── candidate-movement.spec.js # Tests de drag & drop
│   ├── data-persistence.spec.js   # Tests de persistencia de datos
│   ├── error-handling.spec.js     # Tests de manejo de errores
│   └── data-scientist-validation.spec.js # Tests específicos Data Scientist
├── support/
│   ├── commands.js                # Comandos personalizados reutilizables
│   └── e2e.js                     # Configuración general
├── screenshots/                   # Capturas cuando tests fallan
├── videos/                        # Videos de ejecución de tests
├── GHERKIN-TO-CYPRESS-MAPPING.md  # Mapeo escenarios → código
└── BEGINNER-GUIDE.md              # Esta guía
```

## 🧪 **Anatomía de un Test**

### **1. Estructura Básica**
```javascript
describe('Nombre del Feature', () => {         // Agrupa tests relacionados
  before(() => {                              // Se ejecuta UNA vez al inicio
    cy.setupDatabase()                         // Preparar datos de test
  })

  beforeEach(() => {                           // Se ejecuta ANTES de cada test
    cy.visitPosition(1)                        // Estado inicial común
  })

  describe('Grupo de Tests', () => {           // Sub-grupo de tests
    it('should hacer algo específico', () => { // Test individual
      // Aquí va el código del test
    })
  })
})
```

### **2. Comandos Cypress Básicos**

```javascript
// NAVEGACIÓN
cy.visit('/positions/1')                      // Ir a una página
cy.reload()                                   // Recargar página
cy.go('back')                                 // Botón atrás del navegador

// BUSCAR ELEMENTOS
cy.get('[data-testid="position-title"]')      // Buscar por data-testid (recomendado)
cy.get('.card-header')                        // Buscar por clase CSS
cy.contains('John Doe')                       // Buscar por texto

// VERIFICACIONES (should)
.should('be.visible')                         // Elemento visible
.should('contain', 'texto')                   // Contiene texto específico
.should('have.length', 3)                     // Cantidad de elementos
.should('not.contain', 'texto')               // NO contiene texto

// INTERACCIONES
.click()                                      // Hacer click
.type('texto')                                // Escribir texto
.select('opción')                             // Seleccionar dropdown

// ESPERAS
cy.wait(1000)                                 // Esperar 1 segundo
cy.wait('@apiCall')                           // Esperar llamada API específica
```

### **3. Selectores data-testid**

Los `data-testid` son atributos especiales que agregamos a elementos HTML específicamente para testing:

**HTML:**
```html
<div data-testid="kanban-column-1">
  <div data-testid="candidate-card-1">John Doe</div>
</div>
```

**Test:**
```javascript
cy.get('[data-testid="kanban-column-1"]')     // Buscar columna 1
  .within(() => {                             // Buscar DENTRO de la columna
    cy.get('[data-testid="candidate-card-1"]') // Buscar tarjeta específica
      .should('contain', 'John Doe')          // Verificar contiene nombre
  })
```

**¿Por qué data-testid?**
- Son estables (no cambian con CSS o refactoring)
- Son específicos para testing
- Son fáciles de leer y entender

## 🎬 **Comandos Personalizados Explicados**

### **cy.setupDatabase()**
```javascript
cy.setupDatabase()  // Ejecuta: npm run tsx prisma/seed.ts en backend
```
**¿Qué hace?**
- Ejecuta el script de seed para llenar la base de datos con datos de prueba
- Se ejecuta una vez al inicio de cada archivo de test
- Crea candidatos, posiciones y entrevistas predefinidas

### **cy.visitPosition(id)**
```javascript
cy.visitPosition(1)  // Navega a /positions/1 y espera que cargue
```
**¿Qué hace?**
- Navega a la página de una posición específica
- Espera que el título sea visible (confirma carga completa)
- Espera que el tablero Kanban sea visible

### **cy.dragCandidate(nombre, desde, hacia)**
```javascript
cy.dragCandidate('John Doe', 1, 2)  // Mover John Doe de columna 1 a columna 2
```
**¿Qué hace?**
1. Encuentra la tarjeta del candidato por nombre
2. Extrae su ID del atributo data-testid
3. Obtiene datos del candidato via API
4. Hace PUT request para cambiar su etapa
5. Recarga la página para ver los cambios
6. Verifica que el candidato aparezca en la nueva columna

### **cy.verifyCandidateDistribution(distribución)**
```javascript
cy.verifyCandidateDistribution({
  1: 1,  // Columna 1 tiene 1 candidato
  2: 1,  // Columna 2 tiene 1 candidato  
  3: 1   // Columna 3 tiene 1 candidato
})
```
**¿Qué hace?**
- Cuenta candidatos en cada columna
- Verifica que la cantidad coincida con lo esperado

## 🚀 **Cómo Ejecutar Tests**

### **Comandos Disponibles**
```bash
# Ejecutar en modo interactivo (abre ventana)
npm run cy:open

# Ejecutar todos los tests sin ventana
npm run cy:run:headless

# Ejecutar test específico
npm run cy:run -- --spec "cypress/integration/position-board.spec.js"

# Ejecutar con ventana para debugging
npm run cy:run -- --headed --spec "cypress/integration/position-board.spec.js"
```

### **Antes de Ejecutar Tests**
1. ✅ Verificar que Docker PostgreSQL esté corriendo:
   ```bash
   docker compose ps
   ```

2. ✅ Verificar que backend esté corriendo (puerto 3010):
   ```bash
   curl http://localhost:3010/positions/1/candidates
   ```

3. ✅ Verificar que frontend esté corriendo (puerto 3000):
   ```bash
   curl -I http://localhost:3000
   ```

## 🎯 **Mapeo de Escenarios**

| Escenario Gherkin | Archivo de Test | Estado |
|-------------------|-----------------|--------|
| 1. Carga inicial del tablero | `position-board.spec.js` | ✅ 9/9 tests passing |
| 2. Mover candidato drag & drop | `candidate-movement.spec.js` | 🔄 8/10 tests passing |
| 3. Persistencia después refresh | `data-persistence.spec.js` | 🔄 4/10 tests passing |
| 4. Manejo de errores de red | `error-handling.spec.js` | 🔄 5/12 tests passing |
| 5. Validación Data Scientist | `data-scientist-validation.spec.js` | 📋 Nuevo archivo creado |

## 🐛 **Debugging Tests**

### **Cuando un Test Falla**
1. **Screenshots**: Se guardan automáticamente en `cypress/screenshots/`
2. **Videos**: Se graban en `cypress/videos/`
3. **Error Messages**: Aparecen en la consola con línea exacta del error

### **Debugging Tips**
```javascript
// Agregar logs para debugging
cy.log('Ejecutando paso X')

// Pausar ejecución para inspeccionar
cy.pause()

// Ver contenido de elemento
cy.get('[data-testid="elemento"]').debug()

// Verificar API responses
cy.request('GET', 'http://localhost:3010/api/endpoint')
  .then(console.log)
```

### **Problemas Comunes**

1. **"Timed out retrying"**
   - Elemento no aparece a tiempo
   - Solución: Aumentar timeout o verificar selector

2. **"Expected to contain"**
   - Texto o elemento esperado no está presente
   - Solución: Verificar datos de seed o selector

3. **"Network error"**
   - Backend no está corriendo
   - Solución: Ejecutar `npm run dev` en carpeta backend

## 📚 **Recursos Adicionales**

- **Cypress Documentation**: https://docs.cypress.io/
- **Best Practices**: https://docs.cypress.io/guides/references/best-practices
- **API Commands**: https://docs.cypress.io/api/table-of-contents

---

**Creado**: 2025-08-31  
**Para**: Desarrolladores principiantes en Cypress y JavaScript testing  
**Estado**: ✅ Guía completa para entender y ejecutar tests E2E