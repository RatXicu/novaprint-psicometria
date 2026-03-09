# Novaprint — Sistema de Evaluación Psicométrica
## Guía de Instalación y Despliegue

### Requisitos
- Node.js 18 o superior
- 2GB RAM mínimo
- Puerto 3000 disponible (configurable)

### Instalación rápida

```bash
# 1. Copiar la carpeta al servidor
scp -r novaprint-psicometria/ usuario@servidor:/opt/

# 2. Instalar dependencias
cd /opt/novaprint-psicometria
npm install

# 3. Iniciar el servidor
node server.js
```

El servidor arrancará en `http://localhost:3000` y mostrará las credenciales configuradas.

### Cuentas pre-configuradas

| Usuario | Contraseña | Rol | Acceso |
|---------|-----------|-----|--------|
| `malena.admin` | `NovaPilot2026!` | Administrador | Todo el sistema |
| `reclutador1.cdmx` | `Reclu2026CDMX!` | Reclutador | Crear evaluaciones, ver reportes |
| `reclutador2.cdmx` | `Reclu2026CDMX@` | Reclutador | Crear evaluaciones, ver reportes |
| `dashboard.rh` | `RHDASH2026!` | Gerencia RH | Dashboard ejecutivo (solo lectura) |

### Datos pre-cargados
- **21 puestos** piloto de NOVA CDMX
- **6 perfiles de competencias** (10 competencias cada uno)
- **24 triadas MFC** (72 afirmaciones)
- **10 escenarios SJT** con rankings ideales
- **5 bloques IAT** (80 estímulos)
- **30 reactivos Likert** (20 sustantivos + 5 duplicados + 5 DS)
- **Algoritmo de scoring** completo con pesos configurables

### Estructura del proyecto

```
novaprint-psicometria/
├── server.js              ← Servidor Express (API + frontend)
├── package.json
├── public/
│   └── index.html         ← Frontend (3 portales en SPA)
├── src/
│   ├── database.js        ← Modelo de datos + inicialización
│   └── scoring.js         ← Motor de scoring (MFC, SJT, IAT, Likert, Fit Score)
└── data/
    └── db.json            ← Base de datos (se genera automáticamente)
```

### API Endpoints

**Autenticación:**
- `POST /api/login` — Login con username/password

**Portal Reclutador:**
- `GET /api/positions` — Lista de puestos piloto
- `GET /api/profile/:familia/:nivel` — Perfil de 10 competencias
- `POST /api/evaluations` — Crear nueva evaluación (genera token)
- `GET /api/evaluations` — Lista de evaluaciones
- `GET /api/evaluations/:id` — Detalle completo + reporte

**Portal Candidato:**
- `POST /api/candidate/auth` — Autenticación con token
- `GET /api/candidate/:evalId/items/:block` — Obtener reactivos del bloque
- `POST /api/candidate/:evalId/submit/:block` — Enviar respuestas + avanzar

**Dashboard RH:**
- `GET /api/dashboard/stats` — Estadísticas globales

**Guía de Entrevista:**
- `GET /api/interview-guide/:evalId` — Preguntas STAR por áreas de desarrollo

### Configuración del scoring

Los parámetros de scoring se pueden ajustar editando `data/db.json` → `scoring`:

```json
{
  "weights": { "mfc": 0.30, "sjt": 0.35, "iat": 0.15, "likert": 0.20 },
  "thresholds": { "ds_alert": 4.2, "ici_alert": 0.50, "icc_invalid": 0.40 }
}
```

### Producción

Para un despliegue de producción, recomendamos:
1. Usar PM2 para mantener el proceso: `pm2 start server.js`
2. Poner Nginx como reverse proxy con HTTPS
3. Configurar respaldos automáticos de `data/db.json`
4. Para escalar a más plantas, migrar de JSON a PostgreSQL

### Soporte
- **Técnico:** soporte.psicometria@novaprint.com
- **Proyecto:** malena@novaprint.com
