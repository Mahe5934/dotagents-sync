---
name: gas-gmail-automated-workflows
description: Automating Gmail tasks including searching, sending, and label management.
---

# Gmail Automated Workflows

## Overview
This skill covers automating email workflows using the `GmailApp` service.

## 1. Searching & Retrieval
Use standard Gmail search operators.
```javascript
const threads = GmailApp.search('label:urgent is:unread', 0, 50); // Pagination is key
threads.forEach(thread => {
    const messages = thread.getMessages();
    // process messages
});
```

## 2. Sending Emails
- `MailApp.sendEmail()`: Simpler, intended for sending only.
- `GmailApp.sendEmail()`: Full access (replying, threading).

### Advanced Options (HTML & Attachments)
```javascript
GmailApp.sendEmail(recipient, subject, body, {
    htmlBody: '<h1>Hello</h1><p>World</p>',
    attachments: [fileBlob],
    name: 'My Custom Sender Name',
    replyTo: 'support@example.com'
});
```

## 3. Label Management
Automate inbox organization.
```javascript
const label = GmailApp.getUserLabelByName('Processed') || GmailApp.createLabel('Processed');
thread.addLabel(label).markRead().moveToArchive();
```

## 4. Managing Quotas
- **Daily Limit**: Consumer accounts ~100 emails/day, Workspace ~1500/day.
- **Check Remaining**: `MailApp.getRemainingDailyQuota()`.
- **Strategy**: Creating drafts (`createDraft`) does not consume send quota (usually).

## 5. Best Practices
- **Iterate in Chunks**: If processing thousands of emails, use time-based triggers to process in batches (e.g., 50 at a time) to avoid execution time-outs.
- **Search Efficiently**: Use narrow search queries to limit result sets.
