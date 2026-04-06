# 🏗️ Project Architecture & Structure

This document provides a clear overview of the **Immigration Management System** codebase to help developers and maintainers navigate the project efficiently.

---

## 📂 Directory Layout

### 🔹 Backend (`src/main/java/com/immigration/`)
The backend is a **Spring Boot 3.2.2** application following a standard N-Tier architecture.

| Package | Responsibility |
| :--- | :--- |
| **`.controller`** | REST API endpoints for Visa, Documents, Chat, and Payments. |
| **`.service`** | Core logic (OCR Simulation, Auto-progression, Document Vaulting). |
| **`.entity`** | JPA Entities representing the database schema (MySQL). |
| **`.repository`** | Spring Data JPA interfaces for database operations. |
| **`.exception`** | Global error handlers and custom business exceptions. |
| **`.config`** | Resource mapping and security configurations. |

### 🔹 Frontend (`src/main/resources/static/`)
The frontend is a **Premium Vanilla JS** application integrated directly into the Spring Boot resource handler.

| Folder | Contents |
| :--- | :--- |
| **`/js`** | Functional logic: `upload.js` (OCR), `client-portal.js` (Case Journey). |
| **`/css`** | Styling: `dashboard.css` (Glassmorphism & Gradients). |
| **Root (`/`)** | Professional HTML5 templates (Portal, Tracking, Admin Dashboard). |

### 🔹 Documentation (`docs/`)
| File | Purpose |
| :--- | :--- |
| **`Project_Report.md`** | 70+ page comprehensive project analysis and findings. |
| **`setup.md`** | Quick-start guide for local deployment. |

---

## 🛠️ Key Workflows

### 1. The Case Journey
Applications move through 5 distinct steps:
1. `Applied` → 2. `Documents Submitted` → 3. `Compliance Secured` → 4. `VFS Biometrics` → 5. `Final Adjudication`.
*Logic Location:* `DocumentService.java` & `client-portal.js`.

### 2. AI OCR Simulation
Extracts data from Passport uploads to auto-populate registration fields.
*Logic Location:* `upload.js` & `DocumentController.java`.

### 3. Secure Vault & Payment Lock
Documents can only be uploaded if the client's payment status is `SETTLED`.
*Logic Location:* `DocumentService.java` & `upload.js`.

### 4. VFS Tracking
A guest-accessible unit for monitoring visa progress using a high-fidelity timeline.
*Logic Location:* `vfs-tracking.html`.
