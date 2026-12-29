# Autocomplete Component

The `Autocomplete` component provides a user friendly Input for being able to search and quickly select items with support for partial items view and infinite scrolling.

## Single Contact

Basic autocomplete for selecting a single contact:

```tsx
<Autocomplete 
  id="simple" 
  options={allContacts} 
  value={simple}
  onChange={setSimple}
  label="Single Contact"
  match={(x, value) => x.displayName.toLowerCase().includes(value.toLowerCase())}
  placeholder="Select Contact"
>
  {({ displayName }) => (
    <span className="block truncate">{displayName}</span>
  )}
</Autocomplete>
```

## Single Contact with Icon

Autocomplete with custom item rendering including icons:

```tsx
<Autocomplete 
  id="contact" 
  options={allContacts} 
  value={contact}
  onChange={setContact}
  label="Single Contact with Icon"
  match={(x, value) => x.displayName.toLowerCase().includes(value.toLowerCase())}
  placeholder="Select Contact"
>
  {({ displayName, profileUrl }) => (
    <div className="flex items-center">
      <Icon className="h-6 w-6 flex-shrink-0 rounded-full" src={profileUrl} />
      <span className="ml-3 truncate">{displayName}</span>
    </div>
  )}
</Autocomplete>
```

## Multiple Contacts with Icon

Autocomplete supporting multiple selections:

```tsx
<Autocomplete 
  id="contacts" 
  options={allContacts} 
  value={contacts}
  onChange={setContacts}
  multiple
  label="Multiple Contacts with Icon"
  match={(x, value) => x.displayName.toLowerCase().includes(value.toLowerCase())}
  placeholder="Select Contact"
>
  {({ displayName, profileUrl }) => (
    <div className="flex items-center">
      <Icon className="h-6 w-6 flex-shrink-0 rounded-full" src={profileUrl} />
      <span className="ml-3 truncate">{displayName}</span>
    </div>
  )}
</Autocomplete>
```

## Features

- Single and multiple selection modes
- Custom item rendering with render props
- Flexible matching function for search
- Support for icons and complex item layouts
- Infinite scrolling for large datasets
- Keyboard navigation support

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### Autocomplete

Autocomplete component with support for ApiStateContext.

The component can access error state from either: 1. The `status` prop (explicit ResponseStatus) 2. The `ApiStateContext` (from parent AutoForm, AutoCreateForm, AutoEditForm, or SignIn)

The `status` prop takes precedence over the context error.

```ts
interface AutocompleteProps {
  status?: ResponseStatus|null
  id: string
  type?: string
  label?: string
  help?: string
  placeholder?: string
  multiple?: boolean  // default: false
  required?: boolean
  options?: any[]  // default: []
  value?: any
  match: (item:any,value:string) => boolean
  viewCount?: number  // default: 100
  pageSize?: number  // default: 8
  className?: string
  onChange?: (value:any[]|any) => void
  children?: ((item:any) => ReactNode) | ReactNode
}
```

Available from its `ref`:

```ts
interface AutocompleteRef {
  toggle: void
}
```
