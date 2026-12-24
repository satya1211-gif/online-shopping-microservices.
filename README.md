# Online Shopping Application — Spring Boot Microservices

An Online Shopping backend built using **Java 21**, **Spring Boot**, and **MySQL**, structured as a multi-service monorepo.

## Tech Stack
- **Language:** Java 21
- **Framework:** Spring Boot 4.2.1, Spring Data JPA, Spring Web
- **Database:** MySQL
- **Build Tool:** Apache Maven
- **Tools:** VS Code, Postman, MySQL Workbench

## Services Overview

| Service | Port | Database | Status |
| :--- | :---: | :--- | :--- |
| `product-service` | `8081` | `productdb` | Completed & Verified |
| `user-service` | `8082` | `userdb` | Completed & Verified |
| `payment-service` | `8084` | `paymentdb` | Completed & Verified |
| `order-service` | `8083` | `orderdb` | Completed & Verified |
| Eureka Server *(planned)* | `8761` | — | In Progress |
| API Gateway *(planned)* | `8080` | — | In Progress |

## Project Structure

```text
online-shopping-microservices/
├── product-service/     # Product catalog management (port 8081)
├── user-service/        # User management (port 8082)
├── order-service/       # Order processing (port 8083)
├── payment-service/     # Payment handling (port 8084)
└── .gitignore
```

## Prerequisites
- **Java 21** (`JAVA_HOME` configured)
- **Maven**
- **MySQL** running locally on port `3306`

## Database Setup
Start MySQL and create the databases before running the services:

```sql
CREATE DATABASE IF NOT EXISTS productdb;
CREATE DATABASE IF NOT EXISTS userdb;
CREATE DATABASE IF NOT EXISTS orderdb;
CREATE DATABASE IF NOT EXISTS paymentdb;
```

*(Default local configuration uses username `root` with a blank password.)*

## How to Run a Service
Navigate into any completed service directory and run it with Maven:

```bash
# Product Service
cd product-service
mvn spring-boot:run

# User Service
cd ../user-service
mvn spring-boot:run

# Payment Service
cd ../payment-service
mvn spring-boot:run
```

## Testing
API endpoints are tested using **Postman** and verified directly in **MySQL Workbench**.
