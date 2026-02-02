# Supabase RLS Reference

## Advanced Policy Patterns

### Team/Organization Access

```sql
-- Users can access data in their organization
CREATE POLICY "Team access"
  ON documents FOR ALL
  USING (
    organization_id IN (
      SELECT organization_id FROM organization_members
      WHERE user_id = auth.uid()
    )
  );
```

### Role-Based Access

```sql
-- Check user role from profiles table
CREATE POLICY "Admin only"
  ON admin_settings FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );
```

### Time-Based Access

```sql
-- Only allow access during business hours
CREATE POLICY "Business hours only"
  ON sensitive_data FOR SELECT
  USING (
    auth.uid() IS NOT NULL
    AND EXTRACT(HOUR FROM NOW()) BETWEEN 9 AND 17
  );
```

## Helper Functions

```sql
-- Create function to check ownership
CREATE OR REPLACE FUNCTION auth.owns_resource(resource_user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN auth.uid() = resource_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Use in policy
CREATE POLICY "Owner access"
  ON resources FOR ALL
  USING (auth.owns_resource(user_id));
```

## Testing Policies

```sql
-- Test as authenticated user
SET request.jwt.claims = '{"sub": "user-uuid-here"}';

-- Run query
SELECT * FROM posts;

-- Reset
RESET request.jwt.claims;
```
