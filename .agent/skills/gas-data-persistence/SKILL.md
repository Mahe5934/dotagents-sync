---
name: gas-data-persistence
description: Best practices for state management, caching, and concurrency control in GAS.
---

# Google Apps Script Data Persistence

## Overview
GAS stateless execution requires specific services to persist data between runs.

## 1. Properties Service
Key-value stores (Strings only).
- **ScriptProperties**: Global for the script, shared by all users. (API Keys, Config).
- **UserProperties**: scoped to the current user. (User settings).
- **DocumentProperties**: scoped to the document (if bound).

```javascript
// SET
PropertiesService.getScriptProperties().setProperty('API_KEY', 'xyz');

// GET
const key = PropertiesService.getScriptProperties().getProperty('API_KEY');

// DELETE
PropertiesService.getScriptProperties().deleteProperty('API_KEY');
```

## 2. Cache Service
Temporary key-value store (Strings). Much faster than Properties or Sheets. Max size 100KB per key.
- **Private**: `CacheService.getUserCache()`
- **Public**: `CacheService.getScriptCache()`
- **Expiration**: Max 6 hours (`21600` seconds).

```javascript
const cache = CacheService.getScriptCache();
let data = cache.get('my_heavy_data');
if (!data) {
  data = fetchHeavyData(); // Expensive operation
  cache.put('my_heavy_data', data, 1500); // Cache for 25 mins
}
```

## 3. Lock Service
Prevent race conditions (e.g., two users writing to the same row simultaneously).
- **ScriptLock**: Locks code section for all users of the script.
- **DocumentLock**: Locks code section for the current document.

```javascript
const lock = LockService.getScriptLock();
try {
  lock.waitLock(30000); // Wait up to 30 sec for lock
  // ... critical section (write to Sheet) ...
} catch (e) {
  Logger.log('Could not get lock');
} finally {
  lock.releaseLock();
}
```

## 4. JDBC (External DB)
Connect to MySQL, PostgreSQL, or Oracle databases.
- Use `Jdbc.getConnection(url, user, pass)`.
- **Note**: Requires allowlisting Google's IP ranges if the DB is behind a firewall.
