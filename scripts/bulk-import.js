require("dotenv").config();

const axios = require("axios");
const fs = require("fs");
const FormData = require("form-data");
const bcrypt = require("bcryptjs");
const path = require("path");

const inputPath = path.join(__dirname, "users.sample.json");
const outputPath = path.join(__dirname, "users.auth0-import.json");

// This script retrieves an Auth0 Management API access token and bulk imports
// users into an Auth0 database connection.
// A JSON file named `users.sample.json` must be added to the
// `scripts/` folder before running the import.
// The `users.sample.json` file represents the dummy users used for the migration.
//
// The file must contain an array of user objects:
//
// Example:
// [
//   {
//     "email": "demo.user@example.com",
//     "password": "TempPassword123!",
//     "email_verified": true
//   }
// ]
//
// Further information:
// https://auth0.com/docs/manage-users/user-migration/bulk-user-imports
//
// Run the script with: node scripts/bulk-import.js

// get access token
async function getManagementApiToken() {
  const response = await axios.post(
    `${process.env.AUTH0_ISSUER_BASE_URL}/oauth/token`,
    {
      client_id: process.env.M2M_CLIENT_ID,
      client_secret: process.env.M2M_SECRET,
      audience: `${process.env.AUTH0_ISSUER_BASE_URL}/api/v2/`,
      grant_type: "client_credentials",
    },
  );

  return response.data.access_token;
}

// Hashes users' passwords for demonstration purposes
// In production, passwords should always be hashed
function prepareUsersForImport() {
  const users = JSON.parse(fs.readFileSync(inputPath, "utf8"));

  const auth0Users = users.map((user) => {
    const { email, email_verified, password } = user;
    const passwordHash = bcrypt.hashSync(password, 10);

    return {
      email: email,
      email_verified: email_verified,
      custom_password_hash: {
        algorithm: "bcrypt",
        hash: {
          value: passwordHash,
        },
      },
    };
  });

  fs.writeFileSync(outputPath, JSON.stringify(auth0Users, null, 2));

  return outputPath;
}

// bulk import users into auth0's database
async function bulkImportUsers() {
  try {
    const token = await getManagementApiToken();
    const importFilePath = prepareUsersForImport();

    const form = new FormData();

    form.append("users", fs.createReadStream(importFilePath));
    form.append("connection_id", process.env.M2M_AUTH0_CONNECTION_ID);

    const response = await axios.post(
      `${process.env.AUTH0_ISSUER_BASE_URL}/api/v2/jobs/users-imports`,
      form,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          ...form.getHeaders(),
        },
      },
    );

    console.log("Bulk import job created:");
    console.log(response.data);
  } catch (error) {
    console.error("Bulk import failed:");
    console.error(error.response?.data || error.message);
  }
}

bulkImportUsers();
