# Salon API

Backend REST API para aplicación de gestión de salón de belleza.

## Características

- Autenticación con JWT y OTP/SMS
- Gestión de productos y tratamientos
- Sistema de reservas con aprobación administrativa
- Carrito de compras
- Integración con Google Pay
- Roles de usuario (Cliente y Administrador)

## Tecnologías

- Node.js + Express
- SQL Server
- JWT para autenticación
- Bcrypt para hash de contraseñas
- Integración con proveedores de SMS (Twilio)
- Google Pay API

## Prerequisitos

- Node.js >= 18.0.0
- SQL Server 2019 o superior
- Cuenta de Twilio (para OTP)
- Credenciales de Google Pay

## Instalación

1. Clonar el repositorio

```bash
git clone <repository-url>
cd salon-api
```

2. Instalar dependencias

```bash
npm install
```

3. Configurar variables de entorno

```bash
cp .env.example .env
# Editar .env con tus credenciales
```

4. Ejecutar migraciones

```bash
npm run migrate
```

5. Ejecutar seeds (opcional)

```bash
npm run seed
```

6. Iniciar servidor

```bash
# Desarrollo
npm run dev

# Producción
npm start
```

## Estructura del Proyecto

```
salon-api/
├── src/
│   ├── config/          # Configuración
│   ├── controllers/     # Controladores de endpoints
│   ├── routes/          # Definición de rutas
│   ├── services/        # Lógica de negocio
│   ├── middlewares/     # Middlewares (auth, validación, etc.)
│   ├── db/             # Base de datos (conexión, migraciones, modelos)
│   ├── utils/          # Utilidades
│   └── index.js        # Punto de entrada
├── tests/              # Tests
├── docs/               # Documentación
└── package.json
```

## Scripts Disponibles

- `npm start` - Iniciar servidor en producción
- `npm run dev` - Iniciar servidor en desarrollo con nodemon
- `npm test` - Ejecutar tests
- `npm run migrate` - Ejecutar migraciones de base de datos
- `npm run seed` - Ejecutar seeds
- `npm run lint` - Ejecutar linter
- `npm run lint:fix` - Corregir problemas de linting

## API Endpoints

Ver [docs/api.md](docs/api.md) para documentación completa de endpoints.

### Principales endpoints:

- `POST /api/v1/auth/register` - Registro de usuario
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/otp/send` - Enviar OTP
- `POST /api/v1/auth/otp/verify` - Verificar OTP
- `GET /api/v1/products` - Listar productos
- `POST /api/v1/bookings` - Crear reserva
- `POST /api/v1/payments/googlepay` - Procesar pago

## Seguridad

- Tokens JWT con expiración corta
- Bcrypt para hash de contraseñas (12 rounds)
- Rate limiting en endpoints sensibles
- Validación de entrada con Joi
- CORS configurado
- Helmet para headers de seguridad
- Queries parametrizadas para prevenir SQL injection

## Testing

```bash
npm test
```

## Deployment

Ver [docs/deployment.md](docs/deployment.md) para instrucciones de despliegue.

## Licencia

MIT

## Autores

Roymar y Chedrick
