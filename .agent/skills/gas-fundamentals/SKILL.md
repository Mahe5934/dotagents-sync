---
name: gas-fundamentals
description: Core Google Apps Script concepts, environment setup, and project structure.
---

# Google Apps Script Fundamentals

## Overview
This skill covers the essential concepts for developing with Google Apps Script (GAS), including environment setup, project structure, and core runtime behaviors.

## 1. Project Setup
### Browser Editor vs. Local Development
- **Browser**: Accessible at script.google.com. Good for quick scripts and bound scripts.
- **Local (Recommended)**: Use `clasp` (Command Line Apps Script Projects) for version control and TypeScript support.

### CLASP Setup
```bash
npm install -g @google/clasp
clasp login
clasp create --type standalone --title "My Project"
clasp push # Upload code
clasp pull # Download code
```

## 2. Project Structure
Apps Script projects do not have modules or imports in the traditional Node.js sense.
- **Global Scope**: All files in a project share the same global scope.
- **File Order**: Files are concatenated. Be careful with initialization order.
- **Recommended Structure**:
    - `Code.js` (or `main.js`): Entry points and global orchestration.
    - `Utils.js`: Helper functions.
    - `Config.js`: Configuration constants.

## 3. Core Concepts
### Logging
- Use `console.log()` for Stackdriver Logging (viewable in GCP console/Apps Script dashboard).
- Use `Logger.log()` for simple debugging (viewable in execution transcript).

### Quotas & Limitations
GAS has strict quotas (e.g., execution time, email limits).
- **Script Runtime**: 6 mins / execution (consumer), 30 mins (Workspace).
- **Triggers**: 90 mins / day (consumer).
- **Strategy**: Always design for failure and timeouts.

### Execution Context
- **Bound Scripts**: Attached to a Doc, Sheet, or Form. Can call `GetActive()`.
- **Standalone Scripts**: Independent files in Drive.

## 4. Best Practices
- **Minimize Calls**: APIs like `SpreadsheetApp` are slow. Batch your operations.
- **Error Handling**: Wrap entry points in `try...catch` blocks.
- **Properties Service**: Use `PropertiesService` for storing keys/tokens, NOT hardcoded strings.
