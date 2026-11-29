# Premium Provider Workflow & Management Guide

This document outlines the end-to-end lifecycle for a Premium Provider inside the Washlink platform. It covers onboarding, authentication, dashboard access, and service management.

## 1. Onboarding a Premium Provider 🏢
Premium Providers cannot currently sign themselves up directly. They must be onboarded by a Sales Representative or an Admin.

**Process:**
1. Navigate to the **Admin Panel** -> **Premium Providers**.
2. Click **Add Premium Provider**.
3. Fill out the required company, contact, and location details. The exact location can be chosen using the integrated Map Search.
4. Upon creation, the backend (`POST /api/v1/premium-providers/`) automatically assigns the provider a **3-Month Free Trial** Subscription (`subscription_status = "active"`). The Billing Model is strictly set to **Subscription** with 0% commission dynamically.

---

## 2. Authentication & Login 🔐
Premium Providers log into their own panel/app utilizing an OTP (One-Time Password) mechanism.

**Process:**
1. **Request OTP:** The provider enters their registered phone number into the provider portal.
   - **Endpoint:** `POST /api/v1/premium-providers/request-otp`
   - **Payload:** `{"phone_number": "0911XXXXXX"}`
   - The system checks if the provider is `active` and has a valid `subscription_status`. It then triggers an AfroMessage SMS to that phone number.
2. **Verify & Login:** The provider submits the received OTP.
   - **Endpoint:** `POST /api/v1/premium-providers/login`
   - **Payload:** `{"phone_number": "0911XXXXXX", "otp": "1234"}`
   - **Response:** Returns a JWT access token with the role `"premium_provider"`.

---

## 3. Redirection to Provider Panel 🖥️
Once the JWT token is successfully acquired, the frontend must save the token (in `localStorage` or contexts) and redirect the user to the dedicated **Provider Portal** (similar to the logic that redirects Sales users to the Sales dashboard).

**Key Initial Actions in the Portal:**
- Fetch provider details: `GET /api/v1/premium-providers/{provider_id}`
- Verify posting rights: `GET /api/v1/premium-providers/{provider_id}/can-post-services` (Requires active subscription trial/payment).

---

## 4. Managing Services & Categories 🧽
Currently, Premium Providers inherently offer services by defining a `services` list within their data record. These services link to **Service Categories / Subcategories**.

**How to structure a Service Offering:**
A `ServiceOffering` payload contains:
- `service_type`: Represents standard items (e.g., shirts, blankets).
- `subcategory_id`: ID of the category/subcategory this service belongs to.
- `name` & `description`
- `price` & `currency`
- `estimated_duration_minutes`

**Current System Limitation Note for Developers ⚠️:**
While the database schema natively supports a robust `services` array per provider, the primary method for updating provider information (`PUT /api/v1/premium-providers/{provider_id}`) utilizes `Form/Multipart` inputs designed for basic company profile updates and logo uploads. 

**Recommended Implementation Next Steps:**
To fully allow a provider to add their own services and choose categories within their panel, a dedicated JSON endpoint should be designed in `premium_providers.py`, for example:
`POST /api/v1/premium-providers/{id}/services` 
This would accept a JSON body matching the `ServiceOfferingSchema` to append directly to the provider's `services` array.

---

## 5. Summary of Roles & Access Restrictions
- **Admin/Sales:** Can prospect and create providers, grant approvals, and override monetization types.
- **Premium Provider:** Logs in via OTP, manages their own specific list of `services`, sees their incoming orders, and must ensure their Subscription is renewed via Chapa after the automatic 3-month trial ends.
