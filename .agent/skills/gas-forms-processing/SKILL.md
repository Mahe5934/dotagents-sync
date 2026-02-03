---
name: gas-forms-processing
description: Creating schemas and handling responses for Google Forms.
---

# Google Apps Script Forms Processing

## Overview
This skill covers `FormApp` for creating forms and `SpreadsheetApp`/Triggers for handling responses.

## 1. Creating Forms
Programmatically generate forms vs. manual creation.
```javascript
const form = FormApp.create('Feedback Survey');
form.setDescription('Please rate use.');

form.addTextItem().setTitle('Your Name').setRequired(true);
form.addMultipleChoiceItem()
    .setTitle('Satisfaction')
    .setChoiceValues(['High', 'Medium', 'Low']);
```

## 2. Linking to Sheets
Essential for data analysis.
```javascript
const ss = SpreadsheetApp.create('Feedback Responses');
form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
```

## 3. Handling Responses (On Submit)
Use an installable trigger `onFormSubmit`.
- **Source**: Can be the Form itself OR the linked Spreadsheet.
- **Spreadsheet Trigger**: Easier to access data values as an array.
- **Form Trigger**: Easier to access Form objects/files.

```javascript
// TRIGGER FUNCTION (linked to Spreadsheet)
function handleSubmission(e) {
  // e.values provides the array of responses strings
  // e.namedValues provides object { 'Question Title': ['Answer'] }
  
  const email = e.namedValues['Email Address'][0];
  MailApp.sendEmail(email, 'Thank you', 'We received your feedback.');
}
```

## 4. updating Form Items (Dynamic Choices)
Update a dropdown based on data in a Sheet (e.g., list of active employees).
```javascript
const form = FormApp.openById('...');
const items = form.getItems(FormApp.ItemType.LIST_ITEM);
const employeeList = items[0].asListItem();

const sheet = SpreadsheetApp.getActive().getSheetByName('Employees');
const names = sheet.getDataRange().getValues().flat(); // Get names as 1D array

employeeList.setChoiceValues(names);
```
