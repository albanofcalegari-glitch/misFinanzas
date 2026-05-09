# Guía de Deploy — Finanzas

## Entorno de producción

| Item | Valor |
|------|-------|
| **VPS** | Hostinger Ubuntu 24.04 — `31.97.167.30` |
| **Usuario SSH** | `root` |
| **Directorio** | `/opt/finanzas` |
| **Puerto** | `3002` |
| **Process manager** | PM2 (`pm2 restart finanzas`) |
| **Node.js** | v20.x |
| **Base de datos** | PostgreSQL local (ver `.env` en el server) |
| **Repo** | `https://github.com/albanofcalegari-glitch/misFinanzas.git` |
| **Branch** | `master` |

## Pasos de deploy

```bash
# 1. Conectar al VPS
ssh root@31.97.167.30

# 2. Ir al directorio del proyecto
cd /opt/finanzas

# 3. Traer los últimos cambios
git pull origin master

# 4. Instalar dependencias (si cambiaron)
npm install

# 5. Regenerar el cliente Prisma (si cambió el schema)
npx prisma generate

# 6. Correr migraciones pendientes
npx prisma migrate deploy

# 7. Build de producción
npx next build

# 8. Reiniciar el proceso
pm2 restart finanzas

# 9. Verificar que está online
pm2 status finanzas
curl -s -o /dev/null -w '%{http_code}' http://localhost:3002/
```

## Versión one-liner

```bash
ssh root@31.97.167.30 "cd /opt/finanzas && git pull origin master && npm install && npx prisma generate && npx prisma migrate deploy && npx next build && pm2 restart finanzas"
```

## Logs

```bash
# Ver logs en tiempo real
pm2 logs finanzas

# Solo errores
pm2 logs finanzas --err

# Últimas 100 líneas
pm2 logs finanzas --lines 100
```

## Rollback

```bash
# Ver commits recientes
cd /opt/finanzas && git log --oneline -10

# Volver a un commit anterior
git checkout <commit-hash> -- .
npx next build && pm2 restart finanzas
```

## Notas

- El `.env` vive solo en el server (`/opt/finanzas/.env`), **no se commitea**.
- PM2 fue configurado con: `pm2 start npm --name finanzas -- start -- -p 3002`
- Para guardar la config PM2 tras cambios: `pm2 save`
- El middleware de Next.js redirige a `/login` las rutas protegidas (307).
