# Estrategia de Actualización Remota — Gestor JAL

## Modelo de despliegue

Cada cliente tiene su propia instalación independiente. No hay servidor central.
El acceso remoto al servidor del cliente lo habilita el propio cliente solo durante la sesión de soporte.

---

## Actualización con Docker

Esta es la vía estándar cuando el cliente usa `docker-compose`.

### Prerequisitos
- Docker Desktop corriendo en el equipo del cliente
- Acceso SSH o PowerShell remoto habilitado
- El cliente ejecutó previamente `docker-compose up -d` desde `deploy/`

### Pasos

```powershell
# 1. Conectarse al equipo del cliente (SSH, TeamViewer o AnyDesk)
# 2. En el directorio deploy/ del proyecto:

cd C:\GestorJAL\deploy          # ruta donde está instalada la app

# 3. Detener los contenedores de aplicación (NO el de base de datos)
docker-compose stop backend frontend

# 4. Obtener la nueva imagen (si se usa un registry privado)
#    Si se distribuye como archivo .tar:
docker load -i gestor-jal-backend-v2.tar
docker load -i gestor-jal-frontend-v2.tar

# 5. Levantar con las nuevas imágenes
docker-compose up -d backend frontend

# 6. Ejecutar migraciones si las hay (solo cuando la nueva versión las incluye)
docker-compose exec backend npm run db:migrate

# 7. Verificar que el sistema responde
curl http://localhost/health
```

### Tiempo estimado: 2-5 minutos. Sin pérdida de datos (pgdata y backend-data son volúmenes persistentes).

---

## Acceso remoto durante la actualización

### Opción 1 — PowerShell Remoting en la red local
Si el técnico está en la misma red o VPN:

```powershell
# En el cliente (una vez, con permisos de Admin)
Enable-PSRemoting -Force

# Desde el equipo del técnico
Enter-PSSession -ComputerName 192.168.1.X -Credential (Get-Credential)
```

### Opción 2 — Herramientas de terceros
- **TeamViewer** / **AnyDesk**: el cliente instala y comparte el código de sesión
- Solo para soporte puntual; no depender de ellas para automatización

---

## Rollback

Si la actualización falla:

### Docker
```powershell
# Volver a la imagen anterior (Docker guarda la versión previa con tag)
docker-compose stop backend frontend
docker tag gestor-jal-backend:previous gestor-jal-backend:latest
docker-compose up -d backend frontend
```

---

## Checklist antes de cada actualización

- [ ] Crear backup antes de actualizar: desde el panel → Copias de seguridad, o `deploy/backup/respaldar.sh`
- [ ] Confirmar con el cliente la hora de la actualización (el sistema estará ~2-5 min sin servicio)
- [ ] Revisar si la nueva versión incluye migraciones de BD (`npm run db:migrate` puede necesitar ejecución manual)
- [ ] Probar el login y la generación de un documento después de la actualización
- [ ] Guardar el backup de `deploy/.env` en lugar seguro antes de modificar variables de entorno

---

## Seguridad del acceso remoto

- Habilitar el acceso remoto **solo durante la sesión de soporte** y cerrarlo al terminar
- Usar autenticación fuerte (contraseña larga + 2FA si es posible) en el escritorio remoto
- Registrar en la bitácora del cliente: fecha, motivo y cambios realizados en cada actualización
