# useAuth Hook

React Apps can access Authenticated Users using `useAuth()` which provides utilities for inspecting the current authenticated user.

## Available Functions

```typescript
import { useAuth } from "@servicestack/react"

const {
  signIn,           // Sign In the currently Authenticated User
  signOut,          // Sign Out currently Authenticated User
  user,             // Access Authenticated User info in a reactive Ref<AuthenticateResponse>
  isAuthenticated,  // Check if the current user is Authenticated in a reactive Ref<boolean>
  hasRole,          // Check if the Authenticated User has a specific role
  hasPermission,    // Check if the Authenticated User has a specific permission
  isAdmin           // Check if the Authenticated User has the Admin role
} = useAuth()
```

## Usage Examples

### Check Authentication Status

```tsx
import { useAuth } from "@servicestack/react"

function MyComponent() {
  const { isAuthenticated, user } = useAuth()

  return (
    <div>
      {isAuthenticated ? (
        <p>Welcome, {user?.displayName}!</p>
      ) : (
        <p>Please sign in</p>
      )}
    </div>
  )
}
```

### Role-Based Access Control

```tsx
import { useAuth } from "@servicestack/react"

function BookingForm() {
  const { hasRole } = useAuth()
  const canDelete = hasRole('Manager')

  return (
    <AutoEditForm
      type="UpdateBooking"
      deleteType={canDelete ? 'DeleteBooking' : undefined}
    />
  )
}
```

### Permission-Based Features

```tsx
function AdminPanel() {
  const { hasPermission, isAdmin } = useAuth()

  return (
    <div>
      {isAdmin() && (
        <button>Admin Settings</button>
      )}
      {hasPermission('CanEditUsers') && (
        <button>Edit Users</button>
      )}
    </div>
  )
}
```

### Sign In/Out

```tsx
import { useAuth, useClient } from "@servicestack/react"

function AuthButtons() {
  const { signIn, signOut, isAuthenticated } = useAuth()
  const client = useClient()

  const handleSignIn = async () => {
    const api = await client.api(new Authenticate({
      provider: 'credentials',
      userName: 'admin@email.com',
      password: 'p@55wOrd'
    }))
    if (api.succeeded) {
      signIn(api.response)
    }
  }

  const handleSignOut = async () => {
    await client.api(new Authenticate({ provider: 'logout' }))
    signOut()
  }

  return (
    <div>
      {isAuthenticated ? (
        <button onClick={handleSignOut}>Sign Out</button>
      ) : (
        <button onClick={handleSignIn}>Sign In</button>
      )}
    </div>
  )
}
```

## Server-Side Integration

Apps can populate the authenticated user without the overhead of an Ajax request by embedding the response of the built-in Authenticate API:

```typescript
<!-- In _Layout.cshtml -->
<script type="module">
import { useAuth } from "@servicestack/react"
const { signIn } = useAuth()
signIn(@await Html.ApiAsJsonAsync(new Authenticate()))
</script>
```

## User Object Structure

The `user` object contains the authenticated user's information from the `AuthenticateResponse` DTO:

```typescript
interface AuthenticateResponse {
  userId: string
  sessionId: string
  userName: string
  displayName: string
  referrerUrl: string
  bearerToken: string
  refreshToken: string
  profileUrl: string
  roles: string[]
  permissions: string[]
  responseStatus: ResponseStatus
  meta: { [index: string]: string }
}
```

## TypeScript Definition

```typescript
/** Access the currently Authenticated User info in a reactive Ref<AuthenticateResponse> */
const user: Ref<AuthenticateResponse>

/** Check if the current user is Authenticated in a reactive Ref<boolean> */
const isAuthenticated: Ref<boolean>

/** Sign In the currently Authenticated User */
function signIn(user: AuthenticateResponse): void;

/** Sign Out currently Authenticated User */
function signOut(): void;

/** Check if the Authenticated User has a specific role */
function hasRole(role: string): boolean;

/** Check if the Authenticated User has a specific permission */
function hasPermission(permission: string): boolean;

/** Check if the Authenticated User has the Admin role */
function isAdmin(): boolean;
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### useAuth

```ts
const {
  signIn(user: AuthenticateResponse): void
  signOut(): void
  user: AuthenticateResponse | null
  toAuth(auth?: AuthenticateResponse | undefined): any
  isAuthenticated: boolean
  hasRole(role: string): boolean
  hasPermission(permission: string): boolean
  isAdmin(): boolean
  canAccess(op?: MetadataOperationType | null | undefined): boolean
  invalidAccessMessage(op: MetadataOperationType): string | null
} = useAuth()
```

### SignIn

SignIn component for authenticating users with ServiceStack Auth.

The component provides ApiStateContext to all child components, allowing them to access the authentication loading and error state using the `useApiState()` hook.

```ts
interface SignInProps {
  provider?: string
  title?: string  // default: "Sign In"
  className?: string
  tabs?: boolean|"false"  // default: true
  oauth?: boolean|"false"  // default: true
  onLogin?: (auth:AuthenticateResponse) => void
}
```

### EnsureAccess

```ts
interface EnsureAccessProps {
  invalidAccess?: string
  className?: string
  alertClass?: string
  children?: ReactNode
  onDone?: () => void
}
```

### EnsureAccessDialog

```ts
interface EnsureAccessDialogProps {
  title?: string
  subtitle?: string
  invalidAccess?: string
  className?: string
  alertClass?: string
  onDone?: () => void
}
```
