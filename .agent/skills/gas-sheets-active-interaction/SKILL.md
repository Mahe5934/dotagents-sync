---
name: gas-sheets-active-interaction
description: Interactions with Google Sheets using Apps Script, aiming for performance and batch operations.
---

# Google Sheets Active Interaction

## Overview
This skill defines best practices for reading, writing, and formatting data in Google Sheets using Apps Script.

## 1. Performance: The Golden Rule
**Batch your operations.** Every call to `SpreadsheetApp` is a network request.
- **Bad**: Loop through rows and call `setValue()` 100 times.
- **Good**: Create a 2D array and call `setValues()` once.

```javascript
// EFFICIENT PATTERN
const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Data');
const data = sheet.getRange(1, 1, 100, 5).getValues(); // Read 100 rows
// ... process data in memory ...
sheet.getRange(1, 1, 100, 5).setValues(data); // Write back once
```

## 2. Reading & Writing
- `getValues()`: Returns a 2D array of values.
- `getDisplayValues()`: Returns strings as they appear in the sheet (formatted).
- `setValues(values)`: Writes a 2D array. Dimensions MUST match the range.
- `appendRow(rowContents)`: Appends a single row to the bottom.

## 3. Formatting
Apply formats in batches using `Range` methods or `RangeList`.
- `setBackgrounds(colors)`: 2D array of colors.
- `setFontWeights(weights)`: 2D array of weights.

```javascript
const range = sheet.getRange('A1:B10');
range.setFontWeight('bold').setBackground('#f3f3f3');
```

## 4. Custom Functions
Create functions usable in Sheet cells (e.g., `=MY_FUNC(A1)`).
- Must return a value or 2D array.
- Add JSDoc `@customfunction` to show autocomplete help.
- **Cache results** if the calculation is heavy (though custom functions have internal caching).

```javascript
/**
 * Multiplies value by 2.
 * @param {number} input The value to multiply.
 * @return The result.
 * @customfunction
 */
function DOUBLE(input) {
  return input * 2;
}
```

## 5. Working with Filters & Sorters
- `range.sort({column: 1, ascending: true})`: Sorts the range.
- `sheet.getFilter()`: Access existing filters.
