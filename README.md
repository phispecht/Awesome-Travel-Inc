# Awesome-Travel-Inc

This is an online travel platform that sells holidays to consumers and serves as a demo environment.

![Awesome Travel Inc Logo](./public/logo.png)

The application demonstrates modern authentication and user management features using Auth0, including:

- Username & password authentication
- Social login
- Multi-Factor Authentication (MFA)
- Bulk user migration
- Automated account linking using Auth0 Actions

# Getting Started

## Install dependencies

```bash
npm install
```

## Start the application

```bash
npm run dev
```

# Environment Variables

Create a `.env` file in the project root.

Example:

```env
This represents the regular application:

ISSUER_BASE_URL=https://your-tenant.us.auth0.com
AUTH0_CLIENT_ID=your-auth0-client-id
AUTH0_CLIENT_SECRET=your-auth0-client-secret

This represents the machine to machine application for migrating users:

AUTH0_BASE_URL=https://your-tenant.us.auth0.com
M2M_CLIENT_ID=your-m2m-client-id
M2M_SECRET=your-m2m-client-secret
M2M_AUTH0_CONNECTION_ID=your-auth0-database-connection-id
```

# Features

# 1. Username & Password Authentication

Traditional database authentication using Auth0's database connection.

# 2. Social Login

Users can authenticate using Google OAuth.

This allows users to log in with their existing Google account instead of creating another password.

# 4. Multi-Factor Authentication (MFA)

MFA is enabled to improve account security and reduce account takeover risk.

# 5. Bulk User Migration

The repository contains a bulk import script for migrating users into Auth0.

File:

```text
scripts/bulk-imports.js
```

The script:

- retrieves a Management API token
- hashes passwords using bcrypt
- transforms users into Auth0 import format
- bulk imports users into an Auth0 database connection

Example input file:

```json
[
  {
    "email": "demo.user@example.com",
    "password": "TempPassword123!",
    "email_verified": true
  }
]
```

Run:

```bash
node scripts/bulk-imports.js
```

Reference:

- https://auth0.com/docs/manage-users/user-migration/bulk-user-imports

---

# 6. Automated Account Linking

The repository also demonstrates automated account linking using an Auth0 Post-Login Action.

File:

```text
scripts/actions/link-email-accounts.js
```

The Action:

- runs immediately after login
- checks whether the user has a verified email
- searches for duplicate accounts with the same email
- links identities using the Auth0 Management API

Example scenario:

- User signs up using username/password
- Later logs in using Google with the same email
- Auth0 links both identities into a single customer profile

Reference:

- https://auth0.com/docs/manage-users/user-accounts/user-account-linking

# Auth0 Actions

The account linking logic is implemented directly within the Auth0 platform.

Location:

```text
Auth0 Dashboard => Actions => Library => Link Email Accounts
```

The Action is attached to:

```text
Actions => Flows => Login
```

and triggered during the Post-Login flow.
