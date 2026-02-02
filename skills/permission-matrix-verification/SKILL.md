---
name: permission-matrix-verification
description: Meta-skill for verifying permission matrices and access control implementations. Covers role-based access validation, permission inheritance, and authorization testing. Use when auditing access control systems.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: security
  tags: [security, permissions, rbac, authorization, audit]
---

# Permission Matrix Verification

## When to use this skill

Use when verifying access control and permission implementations.

## Permission Matrix Template

| Resource | Admin | Manager | User | Guest |
|----------|-------|---------|------|-------|
| List users | Yes | Yes | No | No |
| Create user | Yes | No | No | No |
| View own profile | Yes | Yes | Yes | No |
| Edit own profile | Yes | Yes | Yes | No |
| Delete user | Yes | No | No | No |

## Verification Checklist

### Role Definition
- [ ] All roles clearly defined
- [ ] Permissions explicitly assigned
- [ ] No overlapping/conflicting permissions

### Implementation
```typescript
// Verify against matrix
const permissions = {
  admin: ['users:list', 'users:create', 'users:delete'],
  manager: ['users:list'],
  user: ['profile:view', 'profile:edit']
};

function hasPermission(role: string, action: string): boolean {
  return permissions[role]?.includes(action) ?? false;
}
```

### Testing
- [ ] Each role tested for allowed actions
- [ ] Each role tested for denied actions
- [ ] Privilege escalation attempts blocked

## Success Criteria

- [ ] Matrix documented and current
- [ ] Implementation matches matrix
- [ ] All paths have authorization checks
