# Security Boundary Validation Reference

## STRIDE Threat Model

| Threat | Description | Mitigation |
|--------|-------------|------------|
| Spoofing | Impersonating another user | Strong authentication |
| Tampering | Modifying data | Integrity checks, signing |
| Repudiation | Denying actions | Audit logs |
| Information Disclosure | Unauthorized data access | Authorization, encryption |
| Denial of Service | Making service unavailable | Rate limiting, scaling |
| Elevation of Privilege | Gaining unauthorized access | Least privilege, validation |

## Privilege Escalation Patterns

### Horizontal
User A accesses User B's data.
```
Check: userId in query matches session userId
```

### Vertical
Regular user accesses admin features.
```
Check: role/permissions validated server-side
```

## Security Testing Commands

```bash
# Check for exposed endpoints
curl -X GET https://api.myapp.com/admin/users

# Test authorization bypass
curl -X GET https://api.myapp.com/api/users/OTHER_ID \
  -H "Authorization: Bearer USER_A_TOKEN"

# Check for information disclosure
curl -v https://api.myapp.com/api/users/999999999
```

## Architecture Review Checklist

1. Draw data flow diagram
2. Mark trust boundaries
3. Identify entry points
4. List assets and sensitivity
5. Enumerate threats per boundary
6. Document controls per threat
