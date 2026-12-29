# TagInput Component

The `TagInput` component provides a user friendly control for managing a free-form `List<string>` tags or symbols which is also supported in declarative Auto Forms using the `[Input(Type="tag")]` attribute.

## AutoEditForm with TagInput

The TagInput component is automatically used in AutoForms when using the [Input(Type='tag')] attribute:

```tsx
<AutoEditForm 
  type="UpdateContact" 
  value={contact} 
  formStyle="card" 
/>
```

Generated from the **UpdateContact** C# Request DTO:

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

## Custom Form

Alternatively TagInput can be used in Custom Forms directly by binding to a List<string> or string[] model:

```tsx
<TagInput 
  value={request.skills}
  onChange={(value) => updateField('skills', value)}
  label="Technology Skills"
  allowableValues={['c#','servicestack','react','.net','typescript']}
/>
```

## Allowable Values

The list of allowable values can also be populated on C# Request DTO from a JavaScript expression:

```csharp
public class MyRequest
{
    [Input(Type = "tag", Options="{ allowableValues: ['c#','servicestack','react'] }")]
    public List<string>? Skills { get; set; }
}
```

Or from a #Script Expression in `EvalAllowableValues` where it can be populated from a static list:

```csharp
public class MyRequest
{
    [Input(Type = "tag", EvalAllowableValues="['c#','servicestack','react']")]
    public List<string>? Skills { get; set; }
}
```

Or sourced from a C# Expression:

```csharp
public class MyRequest
{
    [Input(Type = "tag", EvalAllowableValues="AppData.Tags")]
    public List<string>? Skills { get; set; }
}
```

Where it can be populated from a dynamic data source like from an RDBMS populated in your AppHost on Startup.

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### TagInput

TagInput component with support for ApiStateContext.

The component can access error state from either: 1. The `status` prop (explicit ResponseStatus) 2. The `ApiStateContext` (from parent AutoForm, AutoCreateForm, AutoEditForm, or SignIn)

The `status` prop takes precedence over the context error.

```ts
interface TagInputProps {
  status?: ResponseStatus|null
  id: string
  type?: string
  inputClass?: string
  filterClass?: (cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  value?: string|string[]
  delimiters?: string[]  // default: [',']
  allowableValues?: string[]
  string?: boolean
  maxVisibleItems?: number  // default: 300
  converter?: (value:any) => string|string[]
  onChange?: (value:string|string[]) => void
}
```

Other props are added to its HTML element.
