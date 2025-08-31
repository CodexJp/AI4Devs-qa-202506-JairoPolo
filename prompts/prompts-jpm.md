# 🛠️ Herramientas Utilizadas

* IDE: CursorAI
* Modelo: Claude Sonnet 4

# 🚀 Desarrollo del Ejercicio

## 1. Configuración de entorno local de desarrollo

1. Levanté backend
2. Corregí migraciones de base de datos 
3. Ejecuté migraciones de base de datos 
4. Cree carpeta y archivos de documentación [documentation](../documentation)
5. Cree carpeta y archivo [prompts](prompts-jpm.md)

## 2. Contexto y documentación

1. Mejora de redacción y enriquecimiento de historias de usuario [user-stories](../documentation/user-stories.md)
2. Documentación de base de datos [database](../documentation/database.md)
3. Plan de ejecución de historias de usuario [execution-plan](../documentation/execution-plan.md)

## 3. Ejecución: Prompts

### Prompt #1: Mejora de Historia de Usuario #1: Obtener todos los candidatos en curso de una posición 

```markdown
#### Variables
- `{HISTORIA_ORIGINAL}`: @documentation/requirements.md 

- `{STACK_TECNOLOGICO}`: Utiliza el contexto que ta tienes en las reglas de Cursor, en el README de la base de código y en @documentation/database.md 

Eres un experto en producto y análisis técnico. A esta historia de usuario le falta detalle técnico y específico para permitir al desarrollador ser totalmente autónomo a la hora de completarla.

### Historia de Usuario Original:
{HISTORIA_ORIGINAL}

### Contexto Técnico:
- **Stack tecnológico**: {STACK_TECNOLOGICO}

### Análisis y Mejora Requerida:

Por favor entiende la necesidad y proporciona una **historia mejorada** que sea más clara, específica y concisa acorde a las mejores prácticas de producto, incluyendo:

#### 📝 **Descripción Funcional Completa**
- Diagrama de secuencia del requerimiento funcional en formato mermaid
- Funcionalidad detallada paso a paso
- Flujo de usuario específico
- Criterios de aceptación claros y medibles

#### 🔧 **Especificaciones Técnicas**
- Lista exhaustiva de campos a tocar
- Estructura y URL de los endpoints necesarios
- Ficheros específicos a modificar acorde a la arquitectura
- Modelos de datos afectados

#### ✅ **Criterios de Aceptación**
- Pasos específicos para considerar la tarea completada
- Casos de prueba básicos a verificar
- Validaciones funcionales requeridas

#### 📚 **Impacto en Documentación y Testing**
- Documentación técnica a actualizar
- Tests unitarios necesarios
- Tests de integración recomendados (solo si ya el proyecto cuenta con test de integración)

### Formato de Respuesta:
1. Devuelve la historia mejorada en **formato markdown** con estructura clara y secciones bien definidas.
2. Si el usuario está de acuerdo con tu plan, debes agregarlo en @documentation/user-stories.md 
```

### Prompt #2: Solicitud para agregar formato gherkin a los escenarios de la historia de usuario

```markdown
Puedes modificar @documentation/user-stories.md para que los escenarios E2E también tengan descripción en formato gherkin y así enriquecer la historia de usuario?
```

### Prompt #3: Definición de plan de trabajo de la historia de usuario

```markdown
Crea un plan de trabajo detallado para la ejecución de la historia de usuario definida dentro de @documentation/user-stories.md. No ejecutes nada, ni escribas código. Si estoy conforme con el resultado, documentaremos el plan de trabajo definido con etapas y subtareas dentro del archivo @documentation/execution-plan.md
```

### Prompt #4: Corrección del plan de trabajo

```markdown
Modificaciones del plan de trabajo

1. Necesito que me expliques para qué esto:  
   Crear `cypress/fixtures/positions.json` con datos de test estáticos.  
   **Pregunta:** ¿Por qué, si se supone que vas a ejecutar pruebas directamente sobre la UI real, que interactúa con el backend de la aplicación?  

2. No incluyas en el plan el paso: **6.2 CI/CD Integration**
```

### Prompt #5 Guardar plan de tranajo de historia de usuario

```markdown
Listo, por favor agrega el plan te trabajo de la historia de usuario en @documentation/execution-plan.md
```

### Prompt #6: Ejecutar plan de trabajo de historia de usuario

```markdown
Toma el plan de trabajo de la historia de usuario en @documentation/execution-plan.md e inicia con la ejecución de la Fase 1. No pases a la siguiente fase, hasta que yo apruebe paso a paso, la ejecución de actividades de desarrollo. 
```

### Prompt #7: Iteraciones para ejecución de las fases del plan de trabajo de la historia de usuario 

```markdown
Conjunto de iteraciones para ejecución de todas las fases. Ejemplo: 

- Ejecuta la fase #1
- Ejecuta la fase #2
- Corrección y feedback...
- Ejecuta la fase #3
```

### Prompt #8: Limpieza de casos de pruebas fallidos inecesarios

```markdown
Ejecuté el comando: npm run cy:run:headless para recolectar evidencias de ejecución de test E2E y me fallaron varios.     
       Spec                                              Tests  Passing  Failing  Pending  Skipped  
  ┌────────────────────────────────────────────────────────────────────────────────────────────────┐
  │ ✔  candidate-movement.spec.js               01:12       10       10        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✖  data-persistence.spec.js                 01:20       10        4        6        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  data-scientist-validation.spec.js        00:25        7        7        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✖  data-scientist-workflow.spec.js          01:00        7        4        3        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✖  error-handling.spec.js                   01:28       12        6        6        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✖  performance-validation.spec.js           00:31        7        5        2        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  position-board.spec.js                   00:16        9        9        -        -        - │
  └────────────────────────────────────────────────────────────────────────────────────────────────┘
    ✖  4 of 7 failed (57%)                      06:16       62       45       17        -        -  

Pero el fallo lo veo en test que tu sugeriste y que están por fuera de la historia de usuario original            @documentation/prd/user-stories.md. Puedes verificar en @frontend/cypress/screenshots/ a ver si con la videncia es fácil arreglarlos o directamente los eliminamos de la implementación para que solo queden los escenarios de pruebas funcionales que si nos importan comom: candidate-movement.spec.js data-scientist-validation.spec.js position-board.spec.js
```

### Prompt #9: Generación de PR

```markdown
Actúa como un desarrollador senior experto en documentación técnica. 

Analiza el contexto disponible del proyecto y genera el cuerpo completo de un Pull Request para la rama actual. 

**Instrucciones de análisis automático:**
- Examina el archivo @execution-plan.md para extraer historias de usuario desarrolladas
- Analiza los archivos modificados/creados mediante git diff para entender los cambios
- Identifica el stack tecnológico basado en la estructura del proyecto
- Extrae ejemplos de respuesta de archivos de test o documentación API disponibles
- Revisa commits recientes para entender el alcance del desarrollo

**Estructura requerida:**

# Pull Request: [Título auto-generado basado en las funcionalidades]

## 📋 Resumen
[Descripción concisa de 2-3 líneas de los incrementos funcionales desarrollados]

## 🚀 Historia de Usuario #[N]: [Nombre de la funcionalidad]

### 📝 Descripción de la Historia de Usuario
[Formato: Como... Quiero... Para que... - extraído del execution plan]

### 🔄 Diagrama de Secuencia
[Diagrama auto-generado mostrando el flujo de interacción entre actores, frontend, backend y base de datos en formato mermaid]

### 🏗️ Implementación Técnica
**📁 Archivos creados:**
- [Lista auto-generada de archivos nuevos]

**🔧 Archivos modificados:**
- [Lista auto-generada con descripción de cambios principales]

### 🧪 Evidencia de Pruebas de Aceptación
[Tabla con casos de prueba ejecutados y resultados - extraer de tests disponibles]

### 💻 Ejemplo de Consumo
[Ejemplo real de request/response si está disponible]

---

[Repetir sección por cada historia de usuario implementada]

## ✅ Criterios de Aceptación Completados
- [ ] [Auto-generar checkboxes basado en las funcionalidades implementadas]

**Estado:** ✅ READY FOR REVIEW

**Restricciones:**
- Sé conciso, no verboso
- Enfócate en indicadores críticos de incrementos funcionales
- Incluye solo evidencia relevante de pruebas de aceptación
- Usa emojis para mejorar legibilidad
- Si no encuentras información específica, omítela en lugar de inventarla
- SIEMPRE incluye diagrama de secuencia Mermaid para cada historia de usuario (es crítico para comprensión del equipo)

Genera el cuerpo del PR analizando automáticamente el contexto disponible.
```