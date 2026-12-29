# Form Inputs Components

The `TextInput`, `SelectInput`, `CheckboxInput` and `TextareaInput` contains the most popular Input controls used by C# POCOs which can be bound directly to Request DTOs and includes support for declarative and Fluent Validation binding.

## Bookings Form

A complete form example using various input components with validation support:

```tsx
<form onSubmit={submit}>
  <div className="shadow sm:overflow-hidden sm:rounded-md">
    <div className="space-y-6 py-6 px-4 sm:p-6 bg-white dark:bg-black">
      <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-gray-100">
        Update an existing Booking
      </h3>
      <fieldset>
        <ErrorSummary except={visibleFields} className="mb-4" />
        <div className="grid grid-cols-6 gap-6">
          <div className="col-span-6 sm:col-span-3">
            <TextInput 
              id="name" 
              value={request.name}
              onChange={(value) => updateField('name', value)}
              required 
              placeholder="Name for this booking" 
            />
          </div>
          <div className="col-span-6 sm:col-span-3">
            <SelectInput 
              id="roomType" 
              value={request.roomType}
              onChange={(value) => updateField('roomType', value)}
              options={enumOptions('RoomType')}
            />
          </div>
          <div className="col-span-6 sm:col-span-3">
            <TextInput 
              type="number" 
              id="roomNumber" 
              value={request.roomNumber}
              onChange={(value) => updateField('roomNumber', value)}
              min={0}
              required 
            />
          </div>
          <div className="col-span-6 sm:col-span-3">
            <TextInput 
              type="number" 
              id="cost" 
              value={request.cost}
              onChange={(value) => updateField('cost', value)}
              min={0}
              required 
            />
          </div>
          <div className="col-span-6 sm:col-span-3">
            <TextInput 
              type="date" 
              id="bookingStartDate" 
              value={request.bookingStartDate}
              onChange={(value) => updateField('bookingStartDate', value)}
              required 
            />
          </div>
          <div className="col-span-6 sm:col-span-3">
            <TextInput 
              type="date" 
              id="bookingEndDate" 
              value={request.bookingEndDate}
              onChange={(value) => updateField('bookingEndDate', value)}
            />
          </div>
          <div className="col-span-6">
            <TextareaInput 
              id="notes" 
              value={request.notes}
              onChange={(value) => updateField('notes', value)}
              placeholder="Notes about this booking" 
              className="h-24" 
            />
          </div>
        </div>
      </fieldset>
    </div>
    <div className="mt-4 bg-gray-50 dark:bg-gray-800 px-4 py-3 text-right sm:px-12">
      <div className="flex justify-between space-x-3">
        <div>
          {canDelete && (
            <ConfirmDelete onDelete={onDelete}>Delete</ConfirmDelete>
          )}
        </div>
        <div>
          <PrimaryButton onClick={submit}>Update Booking</PrimaryButton>
        </div>
      </div>
    </div>
  </div>
</form>
```

## Form Wiring

The form can be wired up to handle querying, updating and deleting including limiting functionality to authorized users:

```typescript
import { useMetadata, useAuth, useClient } from '@servicestack/react'

const { enumOptions, toFormValues } = useMetadata()
const { hasRole } = useAuth()
const client = useClient()

const canDelete = hasRole('Manager')

// Load booking data
useEffect(() => {
  const api = await client.api(new QueryBookings({ id }))
  if (api.succeeded) {
    setRequest(new UpdateBooking(toFormValues(api.response?.results[0])))
  }
}, [id])

// Submit handler
const submit = async (e: React.FormEvent) => {
  e.preventDefault()
  const api = await client.api(request)
  if (api.succeeded) close()
}

// Delete handler
const onDelete = async () => {
  const api = await client.apiVoid(new DeleteBooking({ id }))
  if (api.succeeded) close()
}
```

This also shows how we can utilize `enumOptions` from our App Metadata to populate select drop downs from C# enums.

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### TextInput

TextInput component with support for ApiStateContext.

The component can access error state from either: 1. The `status` prop (explicit ResponseStatus) 2. The `ApiStateContext` (from parent AutoForm, AutoCreateForm, AutoEditForm, or SignIn)

The `status` prop takes precedence over the context error.

```ts
interface TextInputProps {
  status?: ResponseStatus|null
  id: string
  type?: string  // default: 'text'
  inputClass?: string
  filterClass?: (cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  placeholder?: string
  value?: string|number
  onChange?: (value:string) => void
}
```

Other props are added to its HTML element.

Available from its `ref`:

```ts
interface TextInputRef {
  focus: void
}
```

### TextareaInput

TextareaInput component with support for ApiStateContext.

The component can access error state from either: 1. The `status` prop (explicit ResponseStatus) 2. The `ApiStateContext` (from parent AutoForm, AutoCreateForm, AutoEditForm, or SignIn)

The `status` prop takes precedence over the context error.

```ts
interface TextareaInputProps {
  status?: ResponseStatus|null
  id: string
  inputClass?: string
  filterClass?: (cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  placeholder?: string
  value?: string
  onChange?: (value:string) => void
}
```

Other props are added to its HTML element.

### SelectInput

SelectInput component with support for ApiStateContext.

The component can access error state from either: 1. The `status` prop (explicit ResponseStatus) 2. The `ApiStateContext` (from parent AutoForm, AutoCreateForm, AutoEditForm, or SignIn)

The `status` prop takes precedence over the context error.

```ts
interface SelectInputProps {
  status?: ResponseStatus
  id: string
  value?: string
  inputClass?: string
  filterClass?: (cls:string) => string
  label?: string
  labelClass?: string
  options?: any
  values?: string[]
  entries?: { key:string, value:string }[]
  onChange?: (value:string) => void
}
```

Other props are added to its HTML element.

### CheckboxInput

CheckboxInput component with support for ApiStateContext.

The component can access error state from either: 1. The `status` prop (explicit ResponseStatus) 2. The `ApiStateContext` (from parent AutoForm, AutoCreateForm, AutoEditForm, or SignIn)

The `status` prop takes precedence over the context error.

```ts
interface CheckboxInputProps {
  value?: boolean
  status?: ResponseStatus
  id: string
  inputClass?: string
  filterClass?: (cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  onChange?: (value:boolean) => void
}
```

Other props are added to its HTML element.

### InputDescription

```ts
interface InputDescriptionProps {
  id: string
  description: string
  className?: string
}
```
