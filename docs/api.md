# API Reference

This document provides a guide to the RESTful API endpoints available in the Immigration Management System.

## Overview

- **Base URL**: `http://localhost:9091/api`
- **Response Format**: `application/json`
- **Content-Type**: `application/json`

## Authentication

### Login
Authenticates a user and returns their profile and role.
- **Endpoint**: `POST /auth/login`
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "user": {
      "email": "user@example.com",
      "fullName": "John Doe",
      "role": "ADMIN"
    }
  }
  ```

## Visa Case Management

### Apply for Visa
Creates or updates a visa application and triggers confirmation emails.
- **Endpoint**: `POST /visa/apply`
- **Request Body**: `VisaApplyRequest` (JSON)

### Get All Cases
Retrieves all visa applications (Admin only).
- **Endpoint**: `GET /visa/all`

### Get Case by Email
Retrieves the visa application associated with a specific client.
- **Endpoint**: `GET /visa/by-email?email=user@example.com`

### Update Case Status
Updates the stage/status of a visa case and records it in history.
- **Endpoint**: `POST /visa/{id}/status-update`
- **Request Body**:
  ```json
  {
    "stage": "Approved",
    "note": "All documents verified.",
    "actorEmail": "admin@example.com"
  }
  ```

### Get Status History
Retrieves the audit trail for a specific visa case.
- **Endpoint**: `GET /visa/{id}/history`

## Document Management

### Upload Document
Uploads a file and associates it with a client/case.
- **Endpoint**: `POST /documents/upload`
- **Content-Type**: `multipart/form-data`

### Update Document Status
Approves or rejects an uploaded document.
- **Endpoint**: `POST /documents/{id}/status`
- **Request Body**:
  ```json
  {
    "status": "APPROVED",
    "remarks": "Verified by Admin"
  }
  ```

## Eligibility Checker

### Check Eligibility
Calculates the eligibility score based on country-specific rules.
- **Endpoint**: `POST /eligibility/check`
- **Request Body**: `EligibilityRequest` (JSON)

## Notifications

### Get System Notifications
Retrieves recent system notifications for a user.
- **Endpoint**: `GET /notifications/user?email=user@example.com`
