# useClient Hook

`useClient()` provides managed APIs around the `JsonServiceClient` instance which maintains contextual information around your API calls like **loading** and **error** states, used by @servicestack/react components to enable auto validation binding.

## Available Functions

```typescript
import { useClient } from "@servicestack/react"

const {
  api,            // Send a typed API request and return results in an ApiResult<TResponse>
  apiVoid,        // Send a typed API request and return empty response in a void ApiResult
  apiForm,        // Send a FormData API request and return results in an ApiResult<TResponse>
  apiFormVoid,    // Send a FormData API request and return empty response in a void ApiResult
  loading,        // Maintain loading state whilst API Request is in transit
  error,          // Maintain API Error response in reactive Ref<ResponseStatus>
  setError,       // Set API error state with summary or field validation error
  addFieldError,  // Add field error to API error state
  unRefs          // Returns a dto with all Refs unwrapped
} = useClient()
```

## API Methods

### api()

Send a typed API request and return results in an `ApiResult<TResponse>`:

```tsx
import { useClient } from "@servicestack/react"

function MyComponent() {
  const client = useClient()

  const handleSubmit = async () => {
    const api = await client.api(new Hello({ name: 'World' }))
    if (api.succeeded) {
      console.log(api.response)
    }
  }
}
```

### apiForm()

Send a FormData API request (required for file uploads):

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  const form = e.currentTarget as HTMLFormElement
  const api = await client.apiForm(new CreateContact(), new FormData(form))
  if (api.succeeded) {
    // Handle success
  }
}
```

## Form Validation

All @servicestack/react Input Components support contextual validation binding that's typically populated from API Error Response DTOs but can also be populated from client-side validation.

### setError

`setError` can be used to populate client-side validation errors:

```typescript
const { api, setError } = useClient()

async function onSubmit() {
  if (password !== confirmPassword) {
    setError({
      fieldName: 'confirmPassword',
      message: 'Passwords do not match'
    })
    return
  }

  const api = await client.api(new Register({
    password,
    confirmPassword
  }))
  if (api.succeeded) {
    // Handle success
  }
}
```

### Implicit Error Handling

Components can take advantage of implicit validation support in `useClient()` which makes its state available to child components, alleviating the need to explicitly pass it to each component:

```tsx
function EditContact({ contact }) {
  const client = useClient()
  const [request, setRequest] = useState(new UpdateContact(contact))

  const submit = async () => {
    const api = await client.api(request)
    if (api.succeeded) {
      // Handle success
    }
    // Errors automatically displayed in form inputs
  }

  return (
    <form onSubmit={submit}>
      <ErrorSummary except="firstName,lastName,email" />
      <TextInput id="firstName" value={request.firstName}
        onChange={(v) => setRequest({...request, firstName: v})} />
      <TextInput id="lastName" value={request.lastName}
        onChange={(v) => setRequest({...request, lastName: v})} />
      <TextInput id="email" value={request.email}
        onChange={(v) => setRequest({...request, email: v})} />
      <PrimaryButton type="submit">Update</PrimaryButton>
    </form>
  )
}
```

## Stale-While-Revalidate APIs

A popular performance enhancing technique to improve perceived performance using Stale-While-Revalidate (SWR) APIs which can deliver just as good UX as complex SPAs with stateless full page reloads.

### swr()

If the same API request had been run before, it will execute the callback immediately with its "stale" cached results in localStorage first, before invoking the callback again after receiving the API response with the latest data:

```tsx
import { useClient } from "@servicestack/react"

function MyComponent() {
  const client = useClient()
  const [results, setResults] = useState([])

  useEffect(() => {
    client.swr(new QueryBookings(), api => {
      setResults(api.response?.results || [])
    })
  }, [])
}
```

### swrEffect()

The built-in `swrEffect()` API uses React's `useEffect` to detect property changes to trigger invoking the API request:

```typescript
const client = useClient()
const api = client.swrEffect(() => new Hello({ name: props.name }))

// With debounce (wait 50ms after user stops typing)
const api = client.swrEffect(
  () => new Hello({ name: props.name }),
  { delayMs: 50 }
)
```

## TypeScript Definition

```typescript
/** Maintain loading state whilst API Request is in transit */
const loading: Ref<boolean>

/** Maintain API Error in reactive Ref<ResponseStatus> */
const error: Ref<ResponseStatus>

/** Set error state with summary or field validation error */
function setError({ message, errorCode, fieldName, errors }: IResponseStatus);

/** Add field error to API error state */
function addFieldError({ fieldName, message, errorCode }: IResponseError);

/** Send a typed API request and return results in an ApiResult<TResponse> */
async function api<TResponse>(
  request: IReturn<TResponse> | ApiRequest,
  args?: any,
  method?: string
);

/** Send a typed API request and return empty response in a void ApiResult */
async function apiVoid(
  request: IReturnVoid | ApiRequest,
  args?: any,
  method?: string
);

/** Send a FormData API request and return results in an ApiResult<TResponse> */
async function apiForm<TResponse>(
  request: IReturn<TResponse> | ApiRequest,
  body: FormData,
  args?: any,
  method?: string
);

/** Send a FormData API request and return empty response in a void ApiResult */
async function apiFormVoid(
  request: IReturnVoid | ApiRequest,
  body: FormData,
  args?: any,
  method?: string
);
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### useClient

```ts
const {
  unRefs<T extends Record<string, any>>(o: T): T
  setError({ message, errorCode, fieldName, errors }: IResponseStatus): ResponseStatus
  addFieldError({ fieldName, message, errorCode }: IResponseError): void
  clearErrors(): void
  loading: boolean
  error: ResponseStatus | undefined
  api<TResponse>(request: ApiRequest | IReturn<TResponse>, args?: any, method?: string | undefined): Promise<ApiResult<TResponse>>
  apiVoid(request: ApiRequest | IReturnVoid, args?: any, method?: string | undefined): Promise<ApiResult<EmptyResponse>>
  apiForm<TResponse>(request: ApiRequest | IReturn<TResponse>, body: FormData, args?: any, method?: string | undefined): Promise<ApiResult<TResponse>>
  apiFormVoid(request: ApiRequest | IReturnVoid, body: FormData, args?: any, method?: string | undefined): Promise<ApiResult<EmptyResponse>>
  swr<TResponse>(request: ApiRequest | IReturn<TResponse>, fn: (r: ApiResult<TResponse>) => void, args?: any, method?: string | undefined): Promise<ApiResult<TResponse>>
  swrEffect<TResponse>(requestFn: () => ApiRequest | IReturn<TResponse>, options?: { args?: any; method?: string | undefined; delayMs?: number | undefined; } | undefined): ApiResult<TResponse>
} = useClient()
```
