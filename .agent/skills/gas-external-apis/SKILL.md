---
name: gas-external-apis
description: Connecting to external services and APIs using UrlFetchApp.
---

# Google Apps Script External APIs

## Overview
This skill covers using `UrlFetchApp` to make HTTP requests to external APIs, handling authentication, and parsing responses.

## 1. Making Requests
Use `UrlFetchApp.fetch(url, params)`.
- **GET**: Default method.
- **POST**: Specify method and payload.

```javascript
const response = UrlFetchApp.fetch('https://api.example.com/data');
const json = JSON.parse(response.getContentText());
```

### POST with JSON Payload
```javascript
const options = {
  method: 'post',
  contentType: 'application/json',
  payload: JSON.stringify({ key: 'value' }),
  headers: { 'Authorization': 'Bearer ' + token }
};
const response = UrlFetchApp.fetch('https://api.example.com/post', options);
```

## 2. OAuth2 Integration
GAS does not have built-in OAuth2 flow management for external APIs (only for Google services).
- **Library**: Use the standard `AppsScriptOAuth2` library (ID: `1B7FSrk5Zi6L1rSxxTDgDEUsPzlukDsi4KGuTMorsTQHhGBzBkMun4iDF`).
- **Pattern**:
    1. Create Service object.
    2. Check `service.hasAccess()`.
    3. If no access, return Authorization URL to user.
    4. Handle callback in `doGet()`.

## 3. Parsing Responses
- **JSON**: `JSON.parse(response.getContentText())`
- **XML**: `XmlService.parse(response.getContentText())`
- **Blob**: `response.getBlob()` (for files/images)

## 4. Error Handling & Quotas
- **Mute Http Exceptions**: By default, fetch throws on 4xx/5xx. Set `muteHttpExceptions: true` to handle them manually.
```javascript
const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
if (response.getResponseCode() !== 200) {
  Logger.log('Error: ' + response.getContentText());
}
```
- **Quotas**: ~20MB payload size limit. ~50k-100k fetch calls/day (depending on account).

## 5. Async / Parallel Requests
GAS is synchronous. To fetch in parallel, use `UrlFetchApp.fetchAll()`.
```javascript
const requests = [
  { url: 'https://api.example.com/1', method: 'get' },
  { url: 'https://api.example.com/2', method: 'get' }
];
const responses = UrlFetchApp.fetchAll(requests); // Returns array of HTTPResponse
```
