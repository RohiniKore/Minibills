# MiniBill Backend

MiniBill is a simplified billing and inventory management system built with Spring Boot 3.x, Java 17, Spring Security, JWT, and PostgreSQL.

## Workspace Directory Structure

The project has been organized into two separate folders:
- `/backend`: The Spring Boot project exposing the REST API endpoints.
- `/frontend`: An empty placeholder folder reserved for the frontend application.

## Tech Stack
- **Java**: 17
- **Framework**: Spring Boot 3.x, Spring Data JPA, Spring Security
- **Security**: Stateless JWT-based authentication
- **Database**: PostgreSQL
- **Build Tool**: Maven (bundled wrapper `mvnw.cmd` included)
- **Utilities**: Lombok, Jakarta Validation

---

## Setup and Running Instructions

### 1. Database Configuration
Ensure you have a PostgreSQL server running. Create a database named `minibill` (or another name of your choice).

By default, the backend connects using the following credentials:
- **URL**: `jdbc:postgresql://localhost:5432/minibill`
- **Username**: `postgres`
- **Password**: `postgres`

You can configure these using environment variables:
```bash
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/your_database
export SPRING_DATASOURCE_USERNAME=your_username
export SPRING_DATASOURCE_PASSWORD=your_password
```

### 2. JWT Configuration
A default signing key is configured in `application.yml`, but for production environments, you must set a secure 256-bit (minimum 32 characters) secret key:
```bash
export JWT_SECRET=your-custom-secure-256-bit-key-here-must-be-long-enough-for-hs256
export JWT_EXPIRATION=86400000 # Default: 24 hours in milliseconds
```

### 3. Build and Run Backend
Use the Maven wrapper to build and run the Spring Boot application:

**Compile & Build Backend:**
```bash
# Navigate to the backend folder
cd backend

# Compile code
./mvnw.cmd clean compile

# Run tests & package
./mvnw.cmd clean package
```

**Run the Backend:**
```bash
./mvnw.cmd spring-boot:run
```
The server will start on port `8080` (accessible at `http://localhost:8080`).

### 4. Build and Run Frontend
The frontend is a Vite + React web application.

**Install Dependencies:**
```bash
# Navigate to the frontend folder
cd frontend

# Install packages
npm install
```

**Run the Frontend in Development Mode:**
```bash
npm run dev
```
The frontend will start on port `5173` (accessible at `http://localhost:5173`).

**Build Frontend for Production:**
```bash
npm run build
```
This compiles the application assets into a static `dist` bundle.

---

## Authentication Flow

1. **Register a User:**
   - `POST /api/auth/register`
   - Request Body:
     ```json
     {
       "name": "Admin User",
       "email": "admin@minibill.com",
       "password": "securepassword"
     }
     ```
2. **Login and Retrieve JWT:**
   - `POST /api/auth/login`
   - Request Body:
     ```json
     {
       "email": "admin@minibill.com",
       "password": "securepassword"
     }
     ```
   - Response:
     ```json
     {
       "token": "eyJhbGciOiJIUzI1NiJ9..."
     }
     ```
3. **Access Protected Endpoints:**
   - For all other endpoints, include the header `Authorization: Bearer <token>`. Unauthenticated requests will return `401 Unauthorized`.

---

## REST Endpoints Overview

### Categories
- `GET /api/categories` — Lists active categories by default. Use `?all=true` to include inactive categories.
- `POST /api/categories` — Create a category. (Validates name uniqueness).
- `PUT /api/categories/{id}` — Update category fields.
- `DELETE /api/categories/{id}` — Soft delete (sets `active = false`). **Block deactivation or deletion if active products are associated with the category.**

### Products
- `GET /api/products?search=&page=&size=` — Paginated list of active products. Optional `search` filters by name or SKU.
- `GET /api/products/{id}` — Get single product details.
- `POST /api/products` — Create product. (Validates SKU uniqueness).
- `PUT /api/products/{id}` — Update product.
- `DELETE /api/products/{id}` — Soft delete.

### Customers
- `GET /api/customers?search=&page=&size=` — Paginated list of active customers. Optional `search` filters by name or phone.
- `POST /api/customers` — Create customer. (Validates phone uniqueness, must be 10 digits).
- `PUT /api/customers/{id}` — Update customer.
- `DELETE /api/customers/{id}` — Soft delete.

### Invoices
- `GET /api/invoices?page=&size=` — Paginated list of invoices including customer name and totals.
- `GET /api/invoices/{id}` — Get invoice details with full item breakdown.
- `POST /api/invoices` — Create transactional invoice.
  - Request format:
    ```json
    {
      "customerId": "uuid-here",
      "items": [
        { "productId": "uuid-here", "quantity": 2 }
      ]
    }
    ```
  - Reduces stock atomically. If any item quantity exceeds stock, rejects transaction with `409 Conflict`.
  - Calculates line-item tax and invoice-wide subtotal, tax, and total.

---

## Key Assumptions & Design Decisions
- **Database Schema Generation**: We configured Hibernate `ddl-auto=update` in `application.yml` for quick start. For production, database migration tools like Flyway or Liquibase are highly recommended.
- **Deactivating Category Constraint**: To ensure data integrity, any attempt to soft-delete or deactivate a category that contains active products is blocked and returns `409 Conflict`.
- **Soft Deletes**: Deletes across Categories, Products, and Customers set `active = false` rather than deleting records from the database to preserve historical invoices.
- **Invoice Number Generation**: Sequential invoice numbers (`INV-0001`, `INV-0002`, etc.) are auto-calculated by querying the latest invoice record inside a transactional, synchronized block. In case of concurrent transaction conflicts, the database unique key constraint throws a conflict error.

---

## Future Improvements (With More Time)
1. **Refresh Token mechanism**: Add token expiration, refresh tokens, and blacklisting.
2. **Database Migrations**: Add Flyway or Liquibase to manage schema changes instead of relying on `ddl-auto: update`.
3. **Advanced Filtering**: Add filter parameters for date ranges on invoices and price ranges on products.
4. **Enhanced Test Coverage**: Add integration tests with Testcontainers (mocking PostgreSQL in a Docker container) and MockMvc controllers tests.
5. **OpenAPI / Swagger Documentation**: Integrate Springdoc OpenAPI to automatically generate interactive API docs.
