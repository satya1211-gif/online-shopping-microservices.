# Online Shopping Application — Spring Boot Microservices

An Online Shopping backend built with **Java 21**, **Spring Boot 4.2.1**, **Spring Cloud 2026.0.1**, **Spring Data JPA**, and **MySQL**, featuring service discovery via **Netflix Eureka** and centralized routing via **Spring Cloud Gateway (Server WebMVC)**.

## Architecture & Services

| Service | Folder | Port | Database | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Eureka Server** | `eureka-server` | `8761` | — | Service discovery registry |
| **API Gateway** | `api-gateway` | `8080` | — | Single entry point routing requests via Eureka |
| **Product Service** | `product-service` | `8081` | `productdb` | Manages products, prices, and inventory |
| **User Service** | `user-service` | `8082` | `userdb` | Manages customer accounts |
| **Order Service** | `order-service` | `8083` | `orderdb` | Manages customer orders |
| **Payment Service** | `payment-service` | `8084` | `paymentdb` | Manages order payments and transactions |

## Microservices Architecture Diagram

```mermaid
flowchart TB
    Client["Client / Postman"] -->|HTTP :8080| Gateway["API Gateway (api-gateway :8080)"]
    Gateway <-->|Service Discovery| Eureka["Eureka Server (eureka-server :8761)"]

    Gateway -->|/api/products/**| Product["Product Service (:8081)"]
    Gateway -->|/api/users/**| User["User Service (:8082)"]
    Gateway -->|/api/orders/**| Order["Order Service (:8083)"]
    Gateway -->|/api/payments/**| Payment["Payment Service (:8084)"]

    Product -.->|Registers| Eureka
    User -.->|Registers| Eureka
    Order -.->|Registers| Eureka
    Payment -.->|Registers| Eureka

    Product --> ProductDB[("MySQL: productdb")]
    User --> UserDB[("MySQL: userdb")]
    Order --> OrderDB[("MySQL: orderdb")]
    Payment --> PaymentDB[("MySQL: paymentdb")]
```

## Tech Stack

- **Language:** Java 21
- **Framework:** Spring Boot `4.2.1`, Spring Cloud `2026.0.1`
- **Service Discovery:** Spring Cloud Netflix Eureka (Server & Client)
- **API Gateway:** Spring Cloud Gateway (`spring-cloud-starter-gateway-server-webmvc`)
- **Database:** MySQL (database-per-service architecture)
- **ORM & Validation:** Spring Data JPA, Hibernate, Jakarta Validation
- **Build & Testing:** Maven, Postman, MySQL Workbench

## Prerequisites

- Java 21+
- Maven 3.9+
- MySQL Server running locally on port `3306` with databases:
  `productdb`, `userdb`, `orderdb`, `paymentdb`

## How to Run

Start the services in separate terminal tabs in this order:

1. **Eureka Server (`8761`)**
   ```bash
   cd eureka-server
   mvn spring-boot:run
