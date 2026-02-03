---
name: gas-rate-limit-handling
description: Managing GAS quotas, simple rate limiting, and preventing abuse.
---

# Google Apps Script Rate Limit Handling

## Overview
Google Apps Script has strict concurrent and daily quotas. This skill covers strategies to handle them gracefuly.

## 1. Important Quotas (Consumer / Workspace)
- **Script Runtime**: 6 min / 30 min.
- **Triggers**: 90 min / 6 hr (daily total).
- **UrlFetch**: 20k / 100k calls per day.
- **Email**: 100 / 1500 recipients per day.
- **Concurrent Executions**: ~30 users running script simultaneously.

## 2. Exponential Backoff
APIs (Drive, Sheets, External) can throw `429 Too Many Requests` or "Service invoked too many times".
**Retry Pattern**:
```javascript
function callWithRetry(func) {
  for (let n = 0; n < 6; n++) {
    try {
      return func();
    } catch (e) {
      if (n == 5) throw e; // Last attempt failed
      Utilities.sleep((Math.pow(2, n) * 1000) + (Math.round(Math.random() * 1000)));
    }
  }
}
```

## 3. Custom Rate Limiting (Token Bucket)
Prevent abuse of your Web App by limiting requests per user.
- Use `PropertiesService` or `CacheService` to track usage.

```javascript
function checkRateLimit(userId) {
  const cache = CacheService.getScriptCache();
  const key = 'limit_' + userId;
  const count = Number(cache.get(key) || 0);
  
  if (count >= 100) return false; // Limit: 100 req / minute
  
  cache.put(key, String(count + 1), 60); // Expire in 60 sec
  return true;
}

function doGet(e) {
  // Basic fingerprinting (User ID or generic string if anonymous)
  const userId = Session.getTemporaryActiveUserKey() || 'anonymous';
  
  if (!checkRateLimit(userId)) {
    return ContentService.createTextOutput('Rate Limit Exceeded').setMimeType(ContentService.MimeType.TEXT);
  }
  // ... process request ...
}
```

## 4. Lock Service for Concurrency
If multiple users trigger a write operation (e.g., booking a slot), use LockService to serialize them and prevent double-booking. See `gas-data-persistence`.

## 5. Large Dataset Batching
Avoid standard timeouts (6 min) by processing in chunks.
- Store "last processed row" in `PropertiesService`.
- Use a Time-driven trigger to run the next batch automatically after 1 minute.
