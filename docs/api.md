# Salon API Documentation

## Base URL

```
Development: http://localhost:3000/api/v1
Production: https://your-api-domain.com/api/v1
```

## Authentication

La API utiliza JWT (JSON Web Tokens) para autenticación. Después del login exitoso, incluye el token en todas las peticiones protegidas:

```
Authorization: Bearer <access_token>
```

## Endpoints

### Authentication

#### Register User

```http
POST /auth/register
Content-Type: application/json

{
  "phone": "+50612345678",
  "name": "Juan",
  "lastName": "Pérez",
  "password": "SecurePass123!"
}

Response 201:
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "phone": "+50612345678",
    "name": "Juan",
    "lastName": "Pérez",
    "role": "USER"
  }
}
```

#### Login

```http
POST /auth/login
Content-Type: application/json

{
  "phone": "+50612345678",
  "password": "SecurePass123!"
}

Response 200:
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "phone": "+50612345678",
    "name": "Juan",
    "lastName": "Pérez",
    "role": "USER"
  }
}
```

#### Send OTP

```http
POST /auth/otp/send
Content-Type: application/json

{
  "phone": "+50612345678"
}

Response 200:
{
  "message": "OTP sent successfully",
  "expiresIn": "5 minutes"
}
```

#### Verify OTP

```http
POST /auth/otp/verify
Content-Type: application/json

{
  "phone": "+50612345678",
  "code": "123456"
}

Response 200:
{
  "message": "OTP verified successfully"
}
```

### Products

#### Get All Products

```http
GET /products?page=1&per=20&search=shampoo
Authorization: Bearer <token> (optional)

Response 200:
{
  "items": [
    {
      "id": "uuid",
      "name": "Shampoo Profesional",
      "description": "Shampoo hidratante...",
      "price": 12000.00,
      "stock": 50,
      "imageUrl": "https://...",
      "createdAt": "2024-01-15T10:30:00"
    }
  ],
  "meta": {
    "total": 100,
    "page": 1,
    "per": 20,
    "totalPages": 5
  }
}
```

#### Get Product by ID

```http
GET /products/:id
Authorization: Bearer <token> (optional)

Response 200:
{
  "id": "uuid",
  "name": "Shampoo Profesional",
  "description": "Shampoo hidratante...",
  "price": 12000.00,
  "stock": 50,
  "imageUrl": "https://...",
  "createdAt": "2024-01-15T10:30:00"
}
```

#### Create Product (Admin only)

```http
POST /products
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Nuevo Producto",
  "description": "Descripción...",
  "price": 15000.00,
  "stock": 30,
  "imageUrl": "https://..."
}

Response 201:
{
  "id": "uuid",
  "name": "Nuevo Producto",
  ...
}
```

### Cart

#### Get Cart

```http
GET /cart
Authorization: Bearer <token>

Response 200:
{
  "id": "uuid",
  "subtotal": 45000.00,
  "items": [
    {
      "id": "uuid",
      "productId": "uuid",
      "name": "Shampoo Profesional",
      "imageUrl": "https://...",
      "quantity": 2,
      "priceAtAddition": 12000.00,
      "stock": 50
    }
  ]
}
```

#### Add to Cart

```http
POST /cart
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "uuid",
  "quantity": 2
}

Response 200:
{
  "id": "uuid",
  "subtotal": 24000.00,
  "items": [...]
}
```

#### Update Cart Item

```http
PUT /cart/:itemId
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 3
}

Response 200:
{
  "id": "uuid",
  "subtotal": 36000.00,
  "items": [...]
}
```

#### Remove from Cart

```http
DELETE /cart/:itemId
Authorization: Bearer <token>

Response 204 No Content
```

### Bookings

#### Get Bookings

```http
GET /bookings?state=PENDING&page=1&per=20
Authorization: Bearer <token>

Response 200:
{
  "items": [
    {
      "id": "uuid",
      "userId": "uuid",
      "treatmentId": "uuid",
      "treatmentName": "Corte de Cabello",
      "scheduledDate": "2024-02-15",
      "scheduledTime": "10:00",
      "state": "PENDING",
      "note": "Preferencia de estilo...",
      "createdAt": "2024-01-10T12:00:00"
    }
  ],
  "meta": {...}
}
```

#### Get Available Slots

```http
GET /bookings/available?date=2024-02-15
Authorization: Bearer <token>

Response 200:
["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"]
```

#### Create Booking

```http
POST /bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "treatmentId": "uuid",
  "date": "2024-02-15",
  "time": "10:00",
  "note": "Preferencia de estilo..."
}

Response 201:
{
  "id": "uuid",
  "state": "PENDING",
  ...
}
```

#### Update Booking State (Admin only)

```http
PATCH /bookings/:id/state
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "state": "APPROVED"
}

Response 200:
{
  "id": "uuid",
  "state": "APPROVED",
  ...
}
```

### Payments

#### Process Google Pay Payment

```http
POST /payments/googlepay
Authorization: Bearer <token>
Content-Type: application/json

{
  "paymentToken": "encrypted_payment_token",
  "cartId": "uuid",
  "amount": 45000.00
}

Response 200:
{
  "invoiceId": "uuid",
  "status": "PAID",
  "providerTxId": "GP-123456789",
  "amount": 45000.00,
  "currency": "CRC"
}
```

#### Get Invoices

```http
GET /payments/invoices?page=1&per=20
Authorization: Bearer <token>

Response 200:
{
  "items": [
    {
      "id": "uuid",
      "userId": "uuid",
      "amount": 45000.00,
      "currency": "CRC",
      "paymentProvider": "GOOGLE_PAY",
      "providerTxId": "GP-123456789",
      "createdAt": "2024-01-15T14:30:00"
    }
  ],
  "meta": {...}
}
```

### Admin

#### Get Dashboard Stats

```http
GET /admin/dashboard
Authorization: Bearer <admin_token>

Response 200:
{
  "totalUsers": 250,
  "totalProducts": 45,
  "pendingBookings": 12,
  "totalSales": 4500000.00
}
```

#### Get Sales Report

```http
GET /admin/reports/sales?from=2024-01-01&to=2024-01-31
Authorization: Bearer <admin_token>

Response 200:
[
  {
    "date": "2024-01-15",
    "total": 125000.00,
    "count": 8
  },
  ...
]
```

## Error Responses

### 400 Bad Request

```json
{
  "error": {
    "message": "Validation error",
    "details": [...]
  }
}
```

### 401 Unauthorized

```json
{
  "error": {
    "message": "Invalid or expired token"
  }
}
```

### 403 Forbidden

```json
{
  "error": {
    "message": "Require Admin Role"
  }
}
```

### 404 Not Found

```json
{
  "error": {
    "message": "Resource not found"
  }
}
```

### 500 Internal Server Error

```json
{
  "error": {
    "message": "Internal Server Error"
  }
}
```

## Rate Limiting

- General endpoints: 100 requests per 15 minutes per IP
- Login endpoint: 5 requests per 15 minutes per IP
- OTP endpoint: 2 requests per minute per IP

## Pagination

Endpoints que retornan listas soportan paginación:

- `page`: Número de página (default: 1)
- `per`: Items por página (default: 20, max: 100)

## Data Validation

### Phone Format

```
+506XXXXXXXX (10-15 digits with country code)
```

### Password Requirements

- Mínimo 8 caracteres
- Se recomienda usar letras, números y símbolos

### Booking Time Slots

- Formato: HH:MM (24 horas)
- Horario disponible: 09:00 - 18:00

## Testing

Usa las credenciales de prueba creadas con seeds:

**Admin:**

- Phone: +50612345678
- Password: Admin123!

**User:**

- Phone: +50687654321
- Password: Admin123!
