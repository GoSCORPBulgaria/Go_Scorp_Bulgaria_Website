# Netlify Forms relay

This script relays Netlify Forms webhook submissions to the Google Sheet bound to the script. It reads applicant fields from the webhook's `data` object, creates a header row on the first submission, and appends each submission as one row. It does not log applicant data.

## Set up the relay

1. Create or copy the Google Sheet for the edition, then open **Extensions → Apps Script** from that Sheet.
2. Replace the editor contents with `relay.gs` and save.
3. Generate a private secret and store it as the Netlify environment variable `APPS_SCRIPT_SECRET`. Copy the same value to **Project Settings → Script Properties** in Apps Script, using the property name `APPS_SCRIPT_SECRET`. Keep the value out of the repository and do not share it in messages or logs.
4. Choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**, then deploy and authorize the script.
5. In Netlify, add an outgoing webhook notification for the `apply` form. Use the deployed Web App URL with `?secret=` followed by the same secret value. Enter the URL only in Netlify's protected settings; do not commit it or put it in public content.
6. Share the Sheet only with the current edition's approved `applicationData.accessList`.

The script checks the URL secret against the Script Property before parsing or writing the submission. Do not print or log webhook bodies, form values, secrets, or the full webhook URL. Google Apps Script's Web App response does not provide a configurable HTTP status code through `ContentService`; the JSON body reports validation errors.

## Test and maintain

After the site has been deployed, send a clearly fake test application through the deployed site and confirm one row is added to the intended Sheet. Remove the test submission from both the Sheet and Netlify Forms. Keep real applicant data out of development and test runs.

When adding or renaming form fields, the relay adds new `data` keys to the header row before appending the next row. Text beginning with a spreadsheet formula character is stored as text to prevent user-entered values from being interpreted as formulas.
