---
name: gas-amp-interactive-email
description: Creating dynamic, interactive emails (AMP for Email) with Apps Script backends.
---

# Google Apps Script AMP Interactive Email

## Overview
AMP for Email allows emails to contain interactive elements (forms, lists, accordions) that stay up-to-date and permit actions without leaving the inbox.

## 1. Structure
An AMP email is a MIME multipart message with `text/x-amp-html` part.
In GAS:
```javascript
GmailApp.sendEmail(recipient, subject, body, {
    htmlBody: '<b>Old HTML fallback</b>',
    ampBody: '<html am4email>...</html>' // The AMP content
});
```

## 2. Common Components
- `amp-list`: Fetches dynamic data JSON and renders a template.
- `amp-form`: Submits data via XHR to a backend (your script).
- `amp-bind`: Client-side state and interactivity.

## 3. The Backend (Your Script)
To serve dynamic data to `amp-list` or handle `amp-form`, deploy your script as a **Web App** (`doGet`/`doPost`).
- **Important**: Return appropriate CORS headers for AMP (Google's cache) to read it.
- **Security**: Validate the `AMP-Email-Sender-Hash` header if needed.

```javascript
function doGet(e) {
  const data = { items: [{ title: 'Item 1' }, { title: 'Item 2' }] };
  return ContentService.createTextOutput(JSON.stringify(data))
      .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  // Handle form submission
  return ContentService.createTextOutput(JSON.stringify({ result: 'Success' }))
      .setMimeType(ContentService.MimeType.JSON);
}
```

## 4. Requirements & Testing
- **Playground**: Test code at `amp.gmail.dev/playground/`.
- **Sender Auth**: Functioning AMP emails require your sender address to be authorized in the recipient's organization or globally registered with Google (for external sending).
- **SPF/DKIM**: Must be set up for the sending domain.

## 5. Use Cases
- Live Dashboards: Email shows real-time status from a Sheet.
- Approval Workflows: "Approve" button update the Sheet directly.
