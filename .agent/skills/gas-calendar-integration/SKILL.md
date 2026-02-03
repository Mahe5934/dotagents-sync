---
name: gas-calendar-integration
description: Automating Google Calendar events, syncing, and guest management.
---

# Google Apps Script Calendar Integration

## Overview
This skill covers `CalendarApp` for managing calendar events, creators, and synchronization.

## 1. Accessing Calendars
- **Default Calendar**: `CalendarApp.getDefaultCalendar()`
- **By ID**: `CalendarApp.getCalendarById('id@group.calendar.google.com')`
- **Creating**: `CalendarApp.createCalendar('New Calendar')`

## 2. Event Management
```javascript
const cal = CalendarApp.getDefaultCalendar();
const now = new Date();
const twoHoursLater = new Date(now.getTime() + (2 * 60 * 60 * 1000));

// Create Event
cal.createEvent('Team Meeting', now, twoHoursLater, {
    location: 'Conference Room',
    description: 'Agenda: ...',
    guests: 'colleague@example.com',
    sendInvites: true
});
```

### Advanced Options
- `createAllDayEvent(title, date)`
- `deleteEvent(eventId)`

## 3. Sync Patterns
To sync Sheets to Calendar (avoid duplicates):
1. **Store Event ID**: When creating an event, save `event.getId()` back to the Sheet row.
2. **Check Exiles**: Before creating, check if the ID column has a value.
3. **Update**: If ID exists, `cal.getEventById(id)` and update details instead of creating new.

## 4. Advanced Calendar Service
If `CalendarApp` is missing features (e.g., complex recurrence, patching), enables "Calendar API" service in Resources.
- Use `Calendar.Events.patch(resource, calendarId, eventId)` for partial updates.
- Performance: The Advanced Service is often faster for bulk reads `Calendar.Events.list()`.

## 5. Triggers
Use "On Event Updated" trigger to run logic when the calendar changes (sync back to Sheets).
