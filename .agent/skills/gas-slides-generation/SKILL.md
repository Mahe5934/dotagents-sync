---
name: gas-slides-generation
description: Programmatic generation of Google Slides presentations.
---

# Google Apps Script Slides Generation

## Overview
This skill covers `SlidesApp` for creating and modifying presentations.

## 1. Structure
- **Presentation**: The file itself. `SlidesApp.create('Title')` or `openById()`.
- **Slides**: Individual pages. `presentation.getSlides()`, `appendSlide(layout)`.
- **PageElements**: The items on a slide (TextBox, Image, Shape).

## 2. Managing Slides
```javascript
const deck = SlidesApp.getActivePresentation();
const slide = deck.appendSlide(SlidesApp.PredefinedLayout.TITLE_AND_BODY);
// Predefined layouts: BLANK, TITLE, TITLE_AND_TWO_COLUMNS, etc.
```

## 3. Editing Content
Elements are accessed by ID or by iterating.
```javascript
const title = slide.getShapes()[0]; // Assuming first shape is title on this layout
title.getText().setText('Q3 Report');

const body = slide.getShapes()[1];
body.getText().setText('Sales were up by 20%.');
```

## 4. Templating Images
Replacing placeholder shapes with images.
```javascript
const url = 'https://example.com/chart.png';
const image = slide.insertImage(url);
image.setLeft(100).setTop(100).setWidth(400);

// Or replace existing shape
const placeholder = slide.getPageElementById('...').asShape();
slide.replace(placeholder, image); // Conceptually (replace logic varies)
```

## 5. Text Substitution (Global)
Replace text across the entire deck (e.g., updating year).
```javascript
deck.replaceAllText('{{YEAR}}', '2025');
```

## 6. Performance
Generating large decks (50+ slides) can be slow.
- **Batching**: Unlike Sheets, SlidesApp requests are often individually slow.
- **Save & Close**: `deck.saveAndClose()` forces pending updates to flush.
