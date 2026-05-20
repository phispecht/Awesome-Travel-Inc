require("dotenv").config();

const express = require("express");
const { auth, requiresAuth } = require("express-openid-connect");
const path = require("path");
const fs = require("fs");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

const config = {
  authRequired: false,
  auth0Logout: true,
  secret: process.env.SECRET,
  baseURL: process.env.BASE_URL,
  clientID: process.env.CLIENT_ID,
  issuerBaseURL: process.env.ISSUER_BASE_URL,
};

app.use(auth(config));

function renderTemplate(fileName, replacements = {}) {
  const filePath = path.join(__dirname, "views", fileName);
  let html = fs.readFileSync(filePath, "utf8");

  for (const key in replacements) {
    html = html.replaceAll(`{{${key}}}`, replacements[key]);
  }
  return html;
}

app.get("/", (req, res) => {
  const isAuthenticated = req.oidc.isAuthenticated();

  res.send(
    renderTemplate("home.html", {
      title: "Awesome Travel Inc",
      welcomeMessage: isAuthenticated
        ? `Welcome ${req.oidc.user.name || "Traveler"}`
        : "",
      authButtons: isAuthenticated
        ? `<a class="button ghost" href="/profile">Profile</a>
        <a class="button light" href="/logout">Log out</a>`
        : `<a class="button light" href="/login">Log in</a>`,
      heroButton: isAuthenticated
        ? ` <a class="button yellow" href="/profile">View Profile</a>`
        : `<a class="button yellow" href="/login">Log in and get started</a>`,
    }),
  );
});

app.get("/profile", requiresAuth(), (req, res) => {
  const user = req.oidc.user;
  const idToken = req.oidc.idTokenClaims;

  res.send(
    renderTemplate("profile.html", {
      title: "Profile - Awesome Travel Inc",
      profileImage: user.picture
        ? `<img src="${user.picture}" width="90" alt="Profile" />`
        : "",
      name: user.name || user.nickname || "Traveler",
      email: user.email || "N/A",
      token: JSON.stringify(idToken, null, 2),
    }),
  );
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
