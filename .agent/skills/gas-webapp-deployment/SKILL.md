---
name: gas-webapp-deployment
description: Deploying Apps Script as a Web App to serve HTML or JSON APIs.
---

# Google Apps Script Web App Deployment

## Overview
Apps Script can be deployed as a web application accessible via a public URL. This skill covers `doGet` and `doPost` handlers.

## 1. The Handlers
You must implement `doGet(e)` and/or `doPost(e)` function in your global scope.
- `e`: Parameter object containing query params, post data, etc.

## 2. Serving HTML (UI)
Use `HtmlService` to serve pages.
```javascript
function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('Index')
      .setTitle('My App')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
```
### Templating
Pass server-side data to client-side HTML.
```javascript
const template = HtmlService.createTemplateFromFile('Index');
template.data = { foo: 'bar' };
return template.evaluate();
```
*In HTML:* `<?= data.foo ?>`

## 3. Serving JSON (API)
Use `ContentService` to build a REST API.
```javascript
function doGet(e) {
  const data = { status: 'ok', timestamp: new Date() };
  return ContentService.createTextOutput(JSON.stringify(data))
      .setMimeType(ContentService.MimeType.JSON);
}
```

## 4. Deployment & Versioning
- **New Deployment**: required to push changes to the "Production" URL (executing as User).
- **Test Deployment**: `/dev` URL always runs options from latest code (Head).
- **Permissions**:
    - **Execute as**: Me (Developer) vs User (Visitor).
    - **Access**: Only Myself, Domain, or Anyone (Anonymous).

## 5. Security Check
- **CORS**: GAS does not support CORS headers modifications. Client-side fetch from other domains may fail if not handled via redirects (GAS returns 302).
- **Sanitization**: Always validate `e.parameter` input.
