---
name: gas-drive-file-management
description: Managing files, folders, permissions, and search in Google Drive.
---

# Google Apps Script Drive Management

## Overview
This skill covers `DriveApp` for file system operations in Google Drive.

## 1. Iterators
All Drive fetch operations use Iterators.
```javascript
const files = DriveApp.getFilesByName('Report.pdf');
while (files.hasNext()) {
  const file = files.next();
  Logger.log(file.getId());
}
```

## 2. File Operations
- **Create**: `DriveApp.createFile('Name', 'Content')` or `folder.createFile(blob)`.
- **Move**: `file.moveTo(folder)` (Atomic move).
- **Copy**: `file.makeCopy('New Name', destinationFolder)`.
- **Trash**: `file.setTrashed(true)`.

## 3. Folder Management
- **Get/Create**: `DriveApp.getFolderById('id')` or `DriveApp.createFolder('Name')`.
- **Parents**: Files can have multiple parents (deprecated model) or single (shortcuts). `moveTo` is safer than `addParent`.

## 4. Permissions
- `file.addViewer('user@example.com')`
- `file.addEditor('user@example.com')`
- `file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW)`

## 5. Advanced Search
Use the `searchFiles(params)` method with string query.
- Query syntax: `"name contains 'Report' and mimeType = 'application/pdf'"`
- Faster than iterating entire folders.

## 6. Large Folder Structures
Recursively traversing deep folder trees hits execution limits (6 mins).
- **Solution**: Use continuation tokens.
```javascript
const files = DriveApp.getFiles();
const token = files.getContinuationToken(); // Save this to PropertyService
// ... next execution ...
const resumedFiles = DriveApp.continueFileIterator(token);
```
