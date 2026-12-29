# FileInput Component

The `FileInput` component beautifies the browsers default HTML file Input, supporting both Single file and Multiple File Uploads.

## Single File Upload

```tsx
<FileInput 
  id="profileUrl" 
  label="Single File Upload" 
  value={contact.profileUrl}
  onChange={(value) => setContact({ ...contact, profileUrl: value })}
/>
```

## Multiple File Uploads

```tsx
<FileInput 
  id="profileUrls" 
  label="Multiple File Uploads" 
  multiple 
  files={files}
  onChange={setFiles}
/>
```

Use **files** when your binding to a `UploadedFile` complex type or **values** when binding to a `string[]` of file paths. When binding to relative paths, absolute URLs are resolved using assetsPathResolver.

## Invoking APIs containing uploaded files

When uploading files, you'll need to submit API requests using the `apiForm` or `apiFormVoid` methods to send a populated `FormData` instead of a Request DTO:

```typescript
import { useClient } from "@servicestack/react"

const client = useClient()

const submit = async (e: React.FormEvent) => {
  e.preventDefault()
  const form = e.currentTarget as HTMLFormElement
  const api = await client.apiForm(new CreateContact(), new FormData(form))
  if (api.succeeded) {
    //...
  }
}
```

## Integrates with Managed File Uploads

Using Managed File Uploads is a productive solution for easily managing file uploads where you can declaratively specify which location uploaded files should be written to:

```csharp
public class UpdateContact : IPatchDb<Contact>, IReturn<Contact>
{
    public int Id { get; set; }
    [ValidateNotEmpty]
    public string? FirstName { get; set; }
    [ValidateNotEmpty]
    public string? LastName { get; set; }
    [Input(Type = "file"), UploadTo("profiles")]
    public string? ProfileUrl { get; set; }
    public int? SalaryExpectation { get; set; }
    [ValidateNotEmpty]
    public string? JobType { get; set; }
    public int? AvailabilityWeeks { get; set; }
    public EmploymentType? PreferredWorkType { get; set; }
    public string? PreferredLocation { get; set; }
    [ValidateNotEmpty]
    public string? Email { get; set; }
    public string? Phone { get; set; }
    [Input(Type = "tag"), FieldCss(Field = "col-span-12")]
    public List<string>? Skills { get; set; }
    [Input(Type = "textarea")]
    [FieldCss(Field = "col-span-12 text-center", Input = "h-48", Label= "text-xl text-indigo-700")]
    public string? About { get; set; }
}
```

This metadata information is also available to AutoForm components which supports invoking APIs with uploaded files:

## AutoEditForm with File Upload

```tsx
<AutoEditForm 
  type="UpdateContact" 
  value={contact} 
  formStyle="card" 
/>
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### FileInput

FileInput component with support for ApiStateContext.

The component can access error state from either: 1. The `status` prop (explicit ResponseStatus) 2. The `ApiStateContext` (from parent AutoForm, AutoCreateForm, AutoEditForm, or SignIn)

The `status` prop takes precedence over the context error.

```ts
interface FileInputProps {
  multiple?: boolean
  status?: ResponseStatus|null
  id: string
  inputClass?: string
  filterClass?: (cls:string) => string
  label?: string
  labelClass?: string
  imageClass?: string
  help?: string
  placeholder?: string
  value?: string
  values?: string[]
  files?: UploadedFile[]
  onChange?: (value:string) => void
}
```

Other props are added to its HTML element.
