# Immigration Management System

A comprehensive, full-stack application for managing immigration processes, built with Spring Boot and a modern premium frontend.

### 🌟 Premium Features
- **📊 Interactive Case Journey**: A 5-step visualized timeline (Application → Adjudication) with clear "Actioned by" transparency.
- **🛡️ Secure Document Vault**: Payment-locked document repository with automated status tracking.
- **🤖 AI-Powered OCR**: Automated extraction of Passport data (Given Name, Surname, Nationality) using simulated OCR logic.
- **💳 Strategic Payment Gateway**: Integrated billing system that unlocks processing milestones upon settlement.
- **📡 VFS Tracking Unit**: Guest-accessible real-time monitoring of visa processing milestones.
- **💬 Real-time Admin Chat**: Integrated support hub for direct communication between applicants and consultants.

## 🛠️ Technology Stack
- **Backend**: Java 17, Spring Boot 3.2.2, Spring Data JPA, Spring Security, MySQL.
- **Frontend**: HTML5, Vanilla CSS (Premium Design), JavaScript.
- **Integration**: SMTP (Gmail) for emails, Local File System for document uploads.

## 📖 Essential Documentation
- [🏗️ **Project Structure**](PROJECT_STRUCTURE.md) - Deep dive into folder organization and logic locations.
- [📝 **Project Report**](docs/Project_Report.md) - Comprehensive analysis of the system and its architecture.
- [⚙️ **Setup Guide**](docs/setup.md) - Step-by-step instructions to get the project running locally.

## 🚦 Quick Start

1. **Clone the repository.**
2. **Configure MySQL**: Create a database named `immigration_db`.
3. **Update `application.properties`**: Set your MySQL and SMTP credentials.
4. **Build and Run**:
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```
5. **Access the App**: `http://localhost:9091`

---
*Built with ❤️ for professional immigration management.*
