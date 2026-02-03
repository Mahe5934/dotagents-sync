---
name: gas-trigger-management
description: Managing simple and installable triggers for automated execution.
---

# Google Apps Script Trigger Management

## Overview
Triggers allow scripts to run automatically based on events (time-driven, edit-driven, etc.).

## 1. Simple Triggers
Run automatically without authorization (limited privileges).
- `onOpen(e)`: When a file is opened. Used to add Custom Menus.
- `onEdit(e)`: When a user changes a value in a Spreadsheet.
- **Restrictions**: Cannot call services requiring auth (e.g., GmailApp, UrlFetchApp). Max 30 sec runtime.

```javascript
function onOpen() {
  SpreadsheetApp.getUi()
      .createMenu('My Menu')
      .addItem('Run Task', 'myFunction')
      .addToUi();
}
```

## 2. Installable Triggers
Require specific authorization. Created manually or programmatically.
- **Time-driven**: Run every N minutes/hours/days.
- **Spreadsheet**: On Open, On Edit, On Change, On Form Submit.
- **Calendar**: On Event Updated.

### Programmatic Creation
```javascript
function createTimeTrigger() {
  ScriptApp.newTrigger('myDailyFunction')
      .timeBased()
      .everyDays(1)
      .atHour(9)
      .create();
}
```

## 3. Quotas & Limits
- **Total Triggers**: 20 per script.
- **Execution Time**: 6 mins / 30 mins.
- **Too Many Triggers**: Avoid creating a trigger for every single row. Use one trigger that checks a queue.

## 4. Error Handling
- Triggers fail silently or send an email to the developer.
- **Pattern**: Wrap trigger logic in `try...catch` and log errors to a Sheet or external service for visibility.
