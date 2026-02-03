---
name: gas-docs-automation
description: Automating Google Docs creation, templating, and body manipulation.
---

# Google Apps Script Docs Automation

## Overview
This skill covers `DocumentApp` for programmatically creating and editing Google Docs.

## 1. Accessing Body
The Document structure is hierarchical: `Document` -> `Body` -> `Paragraphs/Tables/Lists`.
```javascript
const doc = DocumentApp.getActiveDocument(); // or openById()
const body = doc.getBody();
```

## 2. Inserting Content
- `body.appendParagraph('Hello World')`
- `body.appendPageBreak()`
- `body.appendImage(blob)`
- `body.appendTable([['Row 1', 'Val 1'], ['Row 2', 'Val 2']])`

## 3. Templating (Pattern)
Replace placeholders like `{{CLIENT_NAME}}` with real data.
```javascript
const doc = DocumentApp.create('Contract for ' + clientName);
const body = doc.getBody();
const templateFile = DriveApp.getFileById(TEMPLATE_ID);
// Better: make a copy of template first, then edit the copy.

body.replaceText('{{CLIENT_NAME}}', clientName);
body.replaceText('{{DATE}}', new Date().toLocaleDateString());
```

## 4. Formatting
Format is applied via Attributes.
```javascript
const style = {};
style[DocumentApp.Attribute.BOLD] = true;
style[DocumentApp.Attribute.FOREGROUND_COLOR] = '#FF0000';

const par = body.appendParagraph('Warning!');
par.setAttributes(style);
```

## 5. Tables
Tables are complex objects.
```javascript
const table = body.appendTable();
const row = table.appendTableRow();
row.appendTableCell('Header 1').setBackgroundColor('#CCCCCC');
```

## 6. Header & Footer
- `doc.addHeader()` / `doc.addFooter()`
- Useful for adding page numbers or company logos to generated docs.
