# MYXTO — Guía de comandos

## Inicio rápido con Docker

```bash
# 1. Clona y entra al proyecto
cd "TIENDA MYXTO"

# 2. Crea el .env del backend
cp backend/.env.example backend/.env

# 3. Levanta todo con Docker
docker-compose up -d

# 4. Ejecuta el seed (datos de prueba)
docker-compose exec backend python seed.py
```

## Sin Docker (desarrollo local)

### Backend

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Editar .env con tu URL de PostgreSQL

# Crear tablas
python seed.py

# Iniciar servidor
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Editar .env con VITE_API_URL

npm run dev
```

## URLs de desarrollo

| Servicio | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| Docs API | http://localhost:8000/api/docs |
| Admin | http://localhost:5173/admin |

## Credenciales de prueba

| | |
|---|---|
| Email | admin@myxto.co |
| Password | Admin123! |
| Rol | superadmin |

## Migraciones con Alembic

```bash
cd backend

# Crear nueva migración
alembic revision --autogenerate -m "descripción"

# Aplicar migraciones
alembic upgrade head

# Ver historial
alembic history
```

## Despliegue

### Frontend → Vercel
```bash
cd frontend
npm run build
# Conectar repo a Vercel, configurar env vars
```

### Backend → Railway
```bash
# Conectar repo a Railway
# Configurar variables de entorno desde .env.example
# Railway detecta Dockerfile automáticamente
```
