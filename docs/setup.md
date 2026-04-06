# Setup Guide

This guide will walk you through the steps to set up the Immigration Management System on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:
- **Java Development Kit (JDK) 17** or higher.
- **Apache Maven** (for building the project).
- **MySQL Server 8.0** or higher.
- **Git** (optional, for cloning).

## Database Configuration

1. **Create Database**: Open your MySQL terminal or workbench and run:
   ```sql
   CREATE DATABASE immigration_db;
   ```
2. **User Permissions**: Ensure your MySQL user has full privileges on this database.

## Application Configuration

Open `src/main/resources/application.properties` and configure the following:

### Database Settings
- `spring.datasource.url`: Ensure the host and port match your MySQL setup.
- `spring.datasource.username`: Your MySQL username (default is `root`).
- `spring.datasource.password`: Your MySQL password.

### Email (SMTP) Settings
The system uses Gmail SMTP by default for sending notifications.
- `spring.mail.username`: Your Gmail address.
- `spring.mail.password`: Your Gmail **App Password** (not your regular password).
  > [!NOTE]
  > To generate an App Password, you must have 2-Step Verification enabled on your Google Account.

### File Uploads
- `file.upload-dir`: The directory where documents will be stored (default is `uploads`).

## Building and Running

1. **Navigate to the project root**:
   ```powershell
   cd c:\Users\Lenovo\Downloads\immigration-system
   ```
2. **Build the project**:
   ```powershell
   ./mvnw clean install
   ```
3. **Run the application**:
   ```powershell
   ./mvnw spring-boot:run
   ```
4. **Access the application**:
   Open your browser and go to `http://localhost:9091`.

## Troubleshooting

- **CORS Issues**: Ensure the `CorsConfig.java` allows requests from your frontend's origin (e.g., `http://localhost:9091` or `http://127.0.0.1:9091`).
- **Build Failures**: Check `build-fail.log` if the project fails to compile.
- **Port Conflict**: If port 9091 is in use, change `server.port` in `application.properties`.
