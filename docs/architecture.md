# System Architecture

This document describes the high-level architecture and component design of the Immigration Management System.

## Architecture Overview

The system follows a classic **3-Tier Architecture**:

1.  **Frontend Layer**: HTML, CSS, and JavaScript served by Spring Boot as static assets.
2.  **Logic Layer (API)**: Spring Boot REST Controllers, Services, and business logic.
3.  **Data Layer**: MySQL database with Spring Data JPA for object-relational mapping.

## System Diagram

```mermaid
graph TD
    subgraph Client_Side
        CP[Client Portal]
        AD[Admin Dashboard]
        VT[VFS Tracking]
    end

    subgraph Backend_Server_Spring_Boot
        AC[AuthController]
        VC[VisaController]
        DC[DocumentController]
        EC[EligibilityController]
        AIC[AIController]
        
        AS[AuthService]
        VS[VisaService]
        DS[DocumentService]
        ES[EligibilityService]
        AIS[AIService]
    end

    subgraph Database_MySQL
        DB[(immigration_db)]
    end

    CP --> AC
    CP --> VC
    CP --> DC
    AD --> VC
    AD --> DC
    VT --> VC
    
    AC --> AS
    VC --> VS
    DC --> DS
    EC --> ES
    AIC --> AIS
    
    AS --> DB
    VS --> DB
    DS --> DB
    ES --> DB
```

## Core Backend Components

-   **`VisaController` / `VisaService`**: Manages the lifecycle of visa applications (cases) and status history.
-   **`DocumentController`**: Handles multipart file uploads, status updates (Approved/Rejected), and storage logic.
-   **`EligibilityController`**: Implements custom scoring algorithms for different countries.
-   **`AIController`**: Provides an interface for AI-driven consultations.
-   **`NotificationController`**: Orchestrates email notifications via JavaMailSender.

## Database Schema (Key Entities)

-   **`User`**: System users (Admins, Clients).
-   **`Client`**: Extended profile information for visa applicants.
-   **`VisaCase`**: The core application record, linked to a client.
-   **`Document`**: Files associated with a visa case, tracking status (Pending, Approved, Rejected).
-   **`VisaStatusHistory`**: Audit trail for every change in an application's status.
-   **`Payment`**: Records of application fee payments.

## Security Model

Security is implemented using **Spring Security**:
-   **Role-Based Access Control**: Admins can manage all cases and users; Clients can only view/manage their own applications.
-   **Form-Based Login**: Secured endpoints for dashboard and portal access.
-   **CORS Configuration**: Restricts cross-origin requests to trusted domains.
