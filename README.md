# Military Asset Management System

A full-stack web application designed to manage military assets, monitor stock movements, and maintain inventory records across multiple military bases.

## Project Overview

The Military Asset Management System provides a centralized platform to manage assets such as vehicles, equipment, fuel, and medical supplies across different military bases.

It helps authorized users track inventory levels, record stock transactions, monitor low-stock items, generate reports, and maintain accountability through audit logs.

## Technology Stack

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Axios
- Lucide React

**Backend**
- Python
- Django
- Django REST Framework
- JWT Authentication

**Database**
- MySQL

**Development Tools**
- Visual Studio Code
- Postman
- Git and GitHub

## Key Features

- JWT-based user authentication.
- Role-based access control.
- Asset and military base management.
- Inventory tracking across multiple bases.
- Purchase, transfer, issue, return, and expenditure transactions.
- Stock balance validation to prevent insufficient-stock transactions.
- Dashboard with inventory statistics.
- Low-stock alerts.
- Inventory movement reports.
- CSV report export.
- Audit logging for stock transactions.

## User Roles

| Role | Permissions |
|---|---|
| Admin | View inventory, create transactions, access audit logs |
| Logistics Officer | View inventory and create transactions |
| Base Commander | View inventory and transactions |
| Viewer | Read-only inventory access |

## Project Structure

```text
inventory-management/
│
├── backend/
│   ├── accounts/
│   ├── audit/
│   ├── config/
│   ├── inventory/
│   ├── transactions/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── database/
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd inventory-management
```

### 2. Backend Setup

```bash
cd backend

python -m venv venv
```

Activate the virtual environment.

**Windows:**
```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Database Configuration

Create a MySQL database:

```sql
CREATE DATABASE inventory_management;
```

Configure your database credentials in the backend `.env` file.

Example:

```env
DB_NAME=inventory_management
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306
```

Do not commit your actual `.env` file or database credentials.

### 4. Apply Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

Create an administrator account:

```bash
python manage.py createsuperuser
```

Start the backend:

```bash
python manage.py runserver
```

Backend URL:

```text
http://127.0.0.1:8000/
```

### 5. Frontend Setup

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173/
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/token/` | Obtain JWT tokens |
| POST | `/api/token/refresh/` | Refresh access token |
| GET | `/api/me/` | Get current user details |
| GET | `/api/assets/` | List assets |
| GET | `/api/bases/` | List military bases |
| GET | `/api/categories/` | List asset categories |
| GET, POST | `/api/transactions/` | View and create transactions |
| GET | `/api/dashboard/` | Dashboard statistics |
| GET | `/api/reports/` | Inventory reports |
| GET | `/api/audit-logs/` | View audit logs |

Authenticated API requests use JWT Bearer tokens.

## Inventory Calculation

The system calculates stock balances based on recorded inventory movements.

```text
Closing Stock =
Opening Stock
+ Purchases
+ Transfers In
- Transfers Out
- Issues
+ Returns
- Expenditure
```

Stock validation prevents transactions from being created when the available source-base quantity is insufficient.

## Reporting

The reporting module provides:
- Opening and closing stock balances.
- Purchases and transfers.
- Issues, returns, and expenditure.
- Net stock movements.
- Low-stock identification.
- CSV export.

## Security

- JWT authentication.
- Role-based permissions.
- Restricted transaction creation.
- Admin-only audit log access.
- Server-side stock validation.

## Future Improvements

- Base-level data access restrictions.
- Asset assignment and tracking.
- Advanced analytics and visual reports.
- Automated testing.
- Deployment to a cloud platform.

## Author

**Nagaraj Dharmadas**

Information Science and Engineering

GitHub: https://github.com/nagaraj-d0
