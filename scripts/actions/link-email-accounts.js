// Note: The action is directly implemented in auth0's platform
// you can find it in Actions -> Library -> Link Email Accounts
// The action is then triggered on post-login

exports.onExecutePostLogin = async (event, api) => {
  const { email, email_verified, user_id, identities } = event.user;

  // Only continue if the user has a verified email
  // to avoid linking untrusted accounts
  if (!email || !email_verified) return;

  // Request a Management API access token
  const tokenRes = await fetch(
    `https://${event.secrets.AUTH0_DOMAIN}/oauth/token`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        client_id: event.secrets.MGMT_CLIENT_ID,
        client_secret: event.secrets.MGMT_CLIENT_SECRET,
        audience: `https://${event.secrets.AUTH0_DOMAIN}/api/v2/`,
        grant_type: "client_credentials",
      }),
    },
  );

  const { access_token } = await tokenRes.json();

  // Search for other users with the same email address
  const usersRes = await fetch(
    `https://${event.secrets.AUTH0_DOMAIN}/api/v2/users-by-email?email=${email}`,
    {
      headers: {
        authorization: `Bearer ${access_token}`,
      },
    },
  );

  const users = await usersRes.json();

  // Find another account with the same email
  const existingUser = users.find((u) => u.user_id !== user_id);

  // Stop if no matching account exists
  if (!existingUser) return;

  // Link the current identity (e.g. Google)
  // to the existing primary account
  await fetch(
    `https://${event.secrets.AUTH0_DOMAIN}/api/v2/users/${existingUser.user_id}/identities`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${access_token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        provider: identities[0].provider,
        user_id: identities[0].user_id,
      }),
    },
  );

  console.log("Successfully linked user accounts");
};
