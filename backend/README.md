    # AssetFlow Employee Backend

    ## Overview
    This backend provides a modular REST API for the employee module of AssetFlow ERP. It is designed to support the existing frontend routes and pages without requiring any UI changes.

    ## Main Routes
    - /api/auth
    - /api/profile
    - /api/dashboard
    - /api/assets
    - /api/bookings
    - /api/maintenance
    - /api/transfers
    - /api/returns
    - /api/notifications

    ## Authentication
    All protected routes require a Bearer JWT token.

    ## Sample Requests

    ### Register
    POST /api/auth/register
    {
    "fullName": "Alex Smith",
    "email": "alex@example.com",
    "password": "Password123"
    }

    ### Login
    POST /api/auth/login
    {
    "email": "alex@example.com",
    "password": "Password123"
    }

    ### Dashboard
    GET /api/dashboard
    Authorization: Bearer <token>

    ### Bookings
    GET /api/bookings
    Authorization: Bearer <token>

    ### Maintenance
    POST /api/maintenance
    Authorization: Bearer <token>
    {
    "assetId": 1,
    "issue": "Screen flickering",
    "priority": "High"
    }

    ## Response Format
    Success:
    {
    "success": true,
    "message": "",
    "data": {}
    }

    Failure:
    {
    "success": false,
    "message": "",
    "errors": []
    }
