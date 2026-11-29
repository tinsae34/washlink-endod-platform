# WashLink Admin Panel - CRUD Operations Documentation

This document outlines all CRUD (Create, Read, Update, Delete) operations available in the WashLink Admin Panel.

---

## Table of Contents

1. [Users Management](#1-users-management)
2. [Service Providers (Regular)](#2-service-providers-regular)
3. [Premium Service Providers](#3-premium-service-providers)
4. [Drivers](#4-drivers)
5. [Items/Services](#5-itemsservices)
6. [Orders](#6-orders)
7. [Subscription Packages](#7-subscription-packages)
8. [Payments](#8-payments)
9. [Notifications](#9-notifications)
10. [Bulk Messages](#10-bulk-messages)
11. [Analytics](#11-analytics)

---

## 1. Users Management

**Page:** `src/pages/Users.tsx`  
**API:** `usersAPI`

### Operations

| Operation | Method | Endpoint | Description |
|-----------|--------|----------|-------------|
| **Read All** | GET | `/api/v1/users` | Fetch all users with optional filters (role, skip, limit) |
| **Read One** | GET | `/api/v1/users/{id}` | Get user by ID |
| **Update Role** | PUT | `/api/v1/users/{id}/role` | Update user role (user/manager/admin) |
| **Delete** | DELETE | `/api/v1/users/{id}` | Delete a user |

### Fields

- `full_name` - User's full name
- `email` - Email address (optional)
- `phone_number` - Phone number (required, unique)
- `role` - User role: `user`, `manager`, `admin`
- `is_active` - Account status
- `created_at` - Registration date
- `last_login` - Last login timestamp

### Status: ✅ Complete

---

## 2. Service Providers (Regular)

**Page:** `src/pages/Providers.tsx`  
**API:** `providersAPI`

### Operations

| Operation | Method | Endpoint | Description |
|-----------|--------|----------|-------------|
| **Create** | POST | `/api/v1/providers` | Create new service provider (FormData) |
| **Read All** | GET | `/api/v1/providers` | Fetch all providers with filters |
| **Read One** | GET | `/api/v1/providers/{id}` | Get provider by ID |
| **Update** | PUT | `/api/v1/providers/{id}` | Update provider details (FormData) |
| **Delete** | DELETE | `/api/v1/providers/{id}` | Delete a provider |
| **Approve/Reject** | POST | `/api/v1/providers/{id}/approve` | Approve or reject provider |
| **Get Stats** | GET | `/api/v1/providers/stats/summary` | Get provider statistics |

### Fields

- `first_name`, `middle_name`, `last_name` - Provider name
- `email` - Email address
- `phone_number` - Phone number
- `address` - Physical address
- `nearby_condominum` - Nearby landmark
- `latitude`, `longitude` - GPS coordinates
- `washing_machine` - Has washing machine
- `date_of_birth` - Date of birth
- `is_active` - Account status
- `rating` - Provider rating
- `total_orders_completed` - Completed orders count
- `approval_status` - `pending`, `approved`, `rejected`
- `rejection_reason` - Reason for rejection (if rejected)

### Status: ✅ Complete

---

## 3. Premium Service Providers

**Page:** `src/pages/PremiumProviders.tsx`  
**API:** `premiumProvidersAPI`

### Operations

| Operation | Method | Endpoint | Description |
|-----------|--------|----------|-------------|
| **Read All** | GET | `/api/v1/premium-providers` | Fetch all premium providers |
| **Read One** | GET | `/api/v1/premium-providers/{id}` | Get premium provider by ID |
| **Approve/Reject** | POST | `/api/v1/premium-providers/{id}/approve` | Approve or reject provider |
| **Set Monetization** | POST | `/api/v1/premium-providers/{id}/set-monetization` | Set monetization type |
| **Get Monetization Status** | GET | `/api/v1/premium-providers/{id}/monetization-status` | Get monetization details |
| **Can Post Services** | GET | `/api/v1/premium-providers/{id}/can-post-services` | Check if provider can post |

### Billing Models (Mutually Exclusive)

Premium providers must choose **ONE** billing model. These are mutually exclusive:

| Model | Fee Structure | Commission | Can Post Services |
|-------|---------------|------------|-------------------|
| **Subscription** | Fixed monthly/yearly fee | **0%** (No commission) | Only with active subscription |
| **Commission** | No upfront fee | **X%** per order | Immediately |

#### 1. Subscription Model (`subscription`)
- Provider pays a fixed monthly/yearly subscription fee
- **No commission charged on orders** (commission_rate = 0)
- Must have active subscription (`subscription_status = "active"`) to post services
- Managed via Subscription Packages page
- Fields: `subscription_status`, `subscription_expiry`

#### 2. Commission Model (`commission`)
- **No subscription fee required**
- Platform takes a configurable percentage from each completed order
- Can post services immediately
- Default commission rate: 10%
- Field: `commission_rate` (e.g., 0.10 for 10%, 0.15 for 15%)

### Fields

- `company_name` - Company name (unique)
- `trade_name` - DBA name
- `tax_id` - Tax identification number
- `business_license_number` - Business license
- `contact_person_name` - Contact person name
- `contact_person_phone` - Contact phone
- `contact_person_email` - Contact email
- `contact_person_role` - Role (e.g., Manager, Owner)
- `company_phone`, `company_email`, `website` - Company contact
- `address`, `city`, `sub_city` - Location
- `latitude`, `longitude` - GPS coordinates
- `service_radius` - Service coverage radius (km)
- `status` - `active`, `inactive`, `busy`, `offline`, `suspended`
- `is_active`, `is_available`, `is_verified` - Status flags
- `monetization_type` - `subscription` or `commission`
- `subscription_status` - `active`, `suspended`, `expired`, `pending`
- `subscription_expiry` - Subscription end date
- `commission_rate` - Commission percentage (0.0 - 1.0)
- `washing_machines_count` - Number of machines
- `has_industrial_machines`, `has_dryer`, `has_iron`, `has_dry_cleaning`, `has_express_service` - Equipment
- `max_daily_orders` - Daily order capacity
- `employees_count` - Number of employees
- `rating` - Provider rating
- `total_orders_completed` - Completed orders
- `total_revenue` - Total revenue
- `logo_url`, `banner_url`, `description` - Branding
- `priority_level` - Order assignment priority

### Status: ✅ Complete

---

## 4. Drivers

**Page:** `src/pages/Drivers.tsx`  
**API:** `driversAPI`

### Operations

| Operation | Method | Endpoint | Description |
|-----------|--------|----------|-------------|
| **Create** | POST | `/api/v1/drivers` | Create new driver |
| **Read All** | GET | `/api/v1/drivers` | Fetch all drivers |
| **Update** | PUT | `/api/v1/drivers/{id}` | Update driver details |
| **Delete** | DELETE | `/api/v1/drivers/{id}` | Delete a driver |
| **Approve/Reject** | POST | `/api/v1/drivers/{id}/approve` | Approve or reject driver |

### Fields

- `first_name`, `last_name` - Driver name
- `email` - Email address
- `phone_number` - Phone number
- `license_number` - Driver's license
- `vehicle_type` - `motorcycle`, `car`, `van`, `bicycle`, `foot`
- `vehicle_plate` - Vehicle plate number
- `vehicle_model`, `vehicle_color` - Vehicle details
- `status` - `available`, `busy`, `offline`, `on_delivery`, `suspended`
- `is_verified` - Verification status (approval)
- `is_active` - Account status
- `rating` - Driver rating
- `total_deliveries` - Total deliveries count
- `current_latitude`, `current_longitude` - Current location
- `service_radius` - Service coverage radius

### Status: ✅ Complete

---

## 5. Items/Services

**Page:** `src/pages/Items.tsx`  
**API:** `itemsAPI`

### Operations

| Operation | Method | Endpoint | Description |
|-----------|--------|----------|-------------|
| **Create** | POST | `/api/v1/items` | Create new item (FormData) |
| **Read All** | GET | `/api/v1/items` | Fetch all items with filters |
| **Read One** | GET | `/api/v1/items/{id}` | Get item by ID |
| **Update** | PUT | `/api/v1/items/{id}` | Update item (FormData) |
| **Delete** | DELETE | `/api/v1/items/{id}` | Delete an item |
| **Get Categories** | GET | `/api/v1/items/categories/list` | Get all categories |
| **Get Stats** | GET | `/api/v1/items/stats/summary` | Get item statistics |

### Fields

- `name` - Item/service name
- `description` - Description
- `price` - Price
- `currency` - Currency code (ETB, USD)
- `category` - Category (Basic, Premium, Express)
- `estimated_time` - Estimated completion time
- `is_active` - Active status

### Status: ✅ Complete

---

## 6. Orders

**Page:** `src/pages/Orders.tsx`  
**API:** `ordersAPI`

### Operations

| Operation | Method | Endpoint | Description |
|-----------|--------|----------|-------------|
| **Create (Admin)** | POST | `/api/v1/orders/admin/create` | Create order for customer |
| **Read All** | GET | `/api/v1/orders` | Fetch all orders with filters |
| **Read One** | GET | `/api/v1/orders/{id}` | Get order by ID |
| **Update Status** | PUT | `/api/v1/orders/{id}/status` | Update order status |
| **Assign** | PUT | `/api/v1/orders/{id}/assign` | Assign provider and driver |

### Order Statuses

- `pending` - Order placed, awaiting assignment
- `assigned` - Assigned to provider
- `accepted` - Provider accepted
- `rejected` - Provider rejected
- `in_progress` - Being processed
- `ready_for_pickup` - Ready for delivery pickup
- `out_for_delivery` - Driver en route
- `delivered` - Delivered to customer
- `completed` - Order completed
- `cancelled` - Order cancelled

### Fields

- `user_id` - Customer ID
- `service_provider_id` - Assigned provider
- `driver_id` - Assigned driver
- `items` - Order items array
- `price_tag` - Price tag
- `subtotal` - Subtotal amount
- `delivery` - Delivery required
- `delivery_charge` - Delivery fee
- `delivery_km` - Delivery distance
- `status` - Order status
- `service_type` - `By Hand Wash`, `Premium Laundry Service`, `Machine Wash`
- `pickup_address`, `pickup_latitude`, `pickup_longitude` - Pickup location
- `delivery_address`, `delivery_latitude`, `delivery_longitude` - Delivery location
- `note`, `special_instructions` - Customer notes

### Status: ✅ Complete

---

## 7. Subscription Packages

**Page:** `src/pages/SubscriptionPackages.tsx`  
**API:** `subscriptionPackagesAPI`

### Operations

| Operation | Method | Endpoint | Description |
|-----------|--------|----------|-------------|
| **Create** | POST | `/api/v1/subscriptions/packages` | Create new package |
| **Read All** | GET | `/api/v1/subscriptions/packages` | Fetch all packages |
| **Update** | PUT | `/api/v1/subscriptions/packages/{id}` | Update package |
| **Delete** | DELETE | `/api/v1/subscriptions/packages/{id}` | Delete package |

### Fields

- `name` - Package name (e.g., Basic, Professional, Enterprise)
- `description` - Package description
- `price` - Package price
- `currency` - Currency (ETB, USD)
- `duration_days` - Subscription duration in days
- `max_daily_orders` - Maximum daily orders allowed
- `commission_rate` - Platform commission rate (0.0 - 1.0)
- `is_active` - Package availability
- `is_popular` - Highlight as recommended
- `features` - List of included features

### Status: ✅ Complete

---

## 8. Payments

**Page:** `src/pages/Payments.tsx`  
**API:** `paymentsAPI`

### Operations

| Operation | Method | Endpoint | Description |
|-----------|--------|----------|-------------|
| **Get Methods** | GET | `/api/v1/payments/methods` | Get available payment methods |
| **Get Transactions** | GET | `/api/v1/payments/transactions` | Fetch all transactions |
| **Initiate Payment** | POST | `/api/v1/payments/initiate` | Initiate a new payment |

### Payment Methods

- `chapa` - Chapa payment gateway
- `telebirr` - Telebirr mobile money
- `cash_on_delivery` - Cash on delivery

### Payment Statuses

- `pending` - Payment initiated
- `completed` - Payment successful
- `failed` - Payment failed
- `cancelled` - Payment cancelled

### Payment Scopes

- `order` - Payment for an order
- `subscription` - Payment for subscription

### Status: ✅ Complete

---

## 9. Notifications

**API:** `notificationsAPI`

### Operations

| Operation | Method | Endpoint | Description |
|-----------|--------|----------|-------------|
| **Read All** | GET | `/api/v1/notifications` | Fetch all notifications |
| **Get Unread Count** | GET | `/api/v1/notifications/unread-count` | Get unread count |
| **Mark as Read** | PUT | `/api/v1/notifications/{id}/read` | Mark notification as read |
| **Mark All Read** | PUT | `/api/v1/notifications/mark-all-read` | Mark all as read |
| **Delete** | DELETE | `/api/v1/notifications/{id}` | Delete notification |

### Status: ✅ Complete

---

## 10. Bulk Messages

**Page:** `src/pages/BulkMessages.tsx`  
**API:** `bulkMessagesAPI`

### Operations

| Operation | Method | Endpoint | Description |
|-----------|--------|----------|-------------|
| **Send** | POST | `/api/v1/bulk-messages/send` | Send bulk message |

### Target Audiences

- `users` - All customers
- `service_providers` - All service providers
- `all` - Everyone

### Status: ✅ Complete

---

## 11. Analytics

**Page:** `src/pages/Analytics.tsx`  
**API:** `analyticsAPI`

### Operations

| Operation | Method | Endpoint | Description |
|-----------|--------|----------|-------------|
| **Dashboard Stats** | GET | `/api/v1/analytics/dashboard` | Get dashboard statistics |
| **Revenue Stats** | GET | `/api/v1/analytics/revenue?period={period}` | Get revenue by period |
| **Order Stats** | GET | `/api/v1/analytics/orders?period={period}` | Get order stats by period |

### Status: ✅ Complete

---

## API Configuration

**Base URL Configuration** (`src/services/api.ts`):

```typescript
// Development
http://localhost:8000/api/v1

// Production
https://api.washlinnk.com/api/v1
```

---

## Authentication

All API requests include credentials (cookies) for authentication. Admin users must be logged in with `admin` or `manager` role.

### Login Endpoint

```
POST /api/v1/auth/admin/login
Body: { email, password }
```

### Get Current User

```
GET /api/v1/auth/me
```

---

## Premium Provider Monetization Flow

### Subscription-Based Provider

1. Admin sets `monetization_type` to `subscription`
2. Provider must purchase a subscription package
3. System checks `subscription_status` and `subscription_expiry`
4. If active and not expired → can post services
5. If expired/suspended → cannot post services until renewed

### Commission-Based Provider

1. Admin sets `monetization_type` to `commission`
2. Provider can immediately post services
3. Platform deducts `commission_rate` from each completed order
4. No upfront payment required

---

## Summary

| Entity | Create | Read | Update | Delete | Special |
|--------|--------|------|--------|--------|---------|
| Users | ❌ | ✅ | ✅ (role) | ✅ | - |
| Providers | ✅ | ✅ | ✅ | ✅ | Approve/Reject |
| Premium Providers | ✅ | ✅ | ✅ | ✅ | Monetization, Approve |
| Drivers | ✅ | ✅ | ✅ | ✅ | Approve/Reject |
| Items | ✅ | ✅ | ✅ | ✅ | Categories |
| Orders | ✅ | ✅ | ✅ (status) | ❌ | Assign |
| Subscription Packages | ✅ | ✅ | ✅ | ✅ | - |
| Payments | ❌ | ✅ | ❌ | ❌ | Initiate |
| Notifications | ❌ | ✅ | ✅ (read) | ✅ | - |
| Bulk Messages | ✅ | ❌ | ❌ | ❌ | Send only |

---

*Last Updated: January 2026*
