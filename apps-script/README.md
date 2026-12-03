# Netlify Forms relay

This script relays Netlify Forms webhook submissions to the Google Sheet bound to the script. A Netlify Function forwards the webhook to Apps Script and follows Google's ContentService redirect before acknowledging Netlify. The script reads applicant fields from the webhook's `data` object, creates a header row on the first submission, and appends each submission as one row. It stores the Netlify submission ID in a helper column so webhook retries do not create duplicate rows. It does not log applicant data.

## Set up the relay

1. Create or copy the Google Sheet for the edition, then open **Extensions → Apps Script** from that Sheet.
2. Replace the editor contents with `relay.gs` and save.
3. Generate a private secret and store it as the Netlify environment variable `APPS_SCRIPT_SECRET`. Copy the same value to **Project Settings → Script Properties** in Apps Script, using the property name `APPS_SCRIPT_SECRET`. Keep the value out of the repository and do not share it in messages or logs.
4. Choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**, then deploy and authorize the script.
5. In Netlify's environment variables, set `APPS_SCRIPT_URL` to the deployed Web App URL ending in `/exec`, without a query string.
6. In Netlify, add an outgoing webhook notification for the `apply` form. Set its URL to `https://<your-site>/.netlify/functions/apply-relay?secret=<the-same-secret>`. Enter the secret only in Netlify's protected settings; do not commit it or put it in public content.
7. Share the Sheet only with the current edition's approved `applicationData.accessList`.

The Netlify Function checks the webhook URL secret against `APPS_SCRIPT_SECRET`, then forwards the request to Apps Script with the same secret. The script checks it against its Script Property before parsing or writing the submission. The function follows Google's ContentService redirect and only returns success after Apps Script confirms the write (or confirms the event was already processed). Do not print or log webhook bodies, form values, secrets, or the full webhook URL.

## Test and maintain

After the site has been deployed, send a clearly fake test application through the deployed site and confirm one row is added to the intended Sheet. Remove the test submission from both the Sheet and Netlify Forms. Keep real applicant data out of development and test runs.

When adding or renaming form fields, the relay adds new `data` keys to the header row before appending the next row. The `_netlify_submission_id` helper column is used to ignore webhook retries; keep it in the Sheet. Text beginning with a spreadsheet formula character is stored as text to prevent user-entered values from being interpreted as formulas.
