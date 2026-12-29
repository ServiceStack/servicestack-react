# useMetadata Hook

The rich server metadata about your APIs that's used to generate your App's DTOs in Multiple Programming Languages, power ServiceStack's built-in Auto UIs also power the Metadata driven components in the **@servicestack/react** component library.

## Loading Metadata

The metadata can be loaded in your app using an optimal configuration:

```typescript
import { useMetadata } from "@servicestack/react"

const { loadMetadata } = useMetadata()

// Load metadata with caching strategy
await loadMetadata({
  olderThan: 60 * 60 * 1000 // Reload if older than 1 hour
})
```

## Available Functions

Once loaded, the AppMetadata features can be accessed with the helper functions in `useMetadata()`:

```tsx
import { useMetadata } from "@servicestack/react"

const { 
  loadMetadata,      // Load {AppMetadata} if needed 
  setMetadata,       // Explicitly set AppMetadata and save to localStorage
  clearMetadata,     // Delete AppMetadata and remove from localStorage
  metadataApi,       // Reactive accessor to Ref<MetadataTypes>
  typeOf,            // Resolve {MetadataType} for DTO name
  typeOfRef,         // Resolve {MetadataType} by {MetadataTypeName}
  apiOf,             // Resolve Request DTO {MetadataOperationType} by name
  property,          // Resolve {MetadataPropertyType} by Type and Property name
  enumOptions,       // Resolve Enum entries for Enum Type by name
  propertyOptions,   // Resolve allowable entries for property by {MetadataPropertyType}
  createFormLayout,  // Create Form Layout's {InputInfo[]} from {MetadataType}
  typeProperties,    // Return all properties (inc. inherited) for {MetadataType}
  supportsProp,      // Check if a supported HTML Input exists for {MetadataPropertyType}
  Crud,              // Query metadata information about AutoQuery CRUD Types
  getPrimaryKey,     // Resolve PrimaryKey {MetadataPropertyType} for {MetadataType}
  getId,             // Resolve Primary Key value from {MetadataType} and row instance
  createDto,         // Create a Request DTO instance for Request DTO name
  toFormValues,      // Convert Request DTO values to supported HTML Input values
  formValues,        // Convert HTML Input values to supported DTO values
} = useMetadata()
```

## Enum Values and Property Options

This can avoid code maintenance and duplication efforts from maintaining enum values on both server and client forms.

```typescript
const { enumOptions, property, propertyOptions } = useMetadata()

// Get enum options for a Title enum
const titleOptions = enumOptions('Title')

// Get property options from metadata
const colorOptions = propertyOptions(property('CreateContact','Color'))
```

### Example Usage in Forms

```tsx
import { SelectInput } from "@servicestack/react"
import { useMetadata } from "@servicestack/react"

function ContactForm() {
  const { enumOptions } = useMetadata()
  const [title, setTitle] = useState('')
  
  return (
    <SelectInput 
      id="title" 
      value={title}
      onChange={setTitle}
      options={enumOptions('Title')} 
    />
  )
}
```

## Server-Side Configuration

Property options can be populated from C# using various methods:

### JavaScript Expression

```csharp
public class MyRequest
{
    [Input(Type = "select", Options = "{ allowableValues: ['Alpha','Bravo','Charlie'] }")]
    public string? Value { get; set; }
}
```

### Script Expression

```csharp
public class MyRequest
{
    [Input(Type = "select", EvalAllowableValues = "['Alpha','Bravo','Charlie']")]
    public string? Value { get; set; }
}
```

### Dynamic Data Source

```csharp
public class MyRequest
{
    [Input(Type = "select", EvalAllowableValues = "AppData.Tags")]
    public string? Value { get; set; }
}

// In AppHost
public class AppData
{
    public List<string> Tags { get; set; }
}

// Populated on Startup
ScriptContext.Args[nameof(AppData)] = new AppData
{
    Tags = new() { "Alpha", "Bravo", "Charlie" }
};
```

## TypeScript Definition

```tsx
/** Load {AppMetadata} if needed */
function loadMetadata(args: {
  olderThan?: number;
  resolvePath?: string;
  resolve?: () => Promise<Response>;
}): Promise<AppMetadata>;

/** Resolve {MetadataType} for DTO name */
function typeOf(name?: string | null, namespace?: string | null): MetadataType | null;

/** Resolve Request DTO {MetadataOperationType} by name */
function apiOf(name: string): MetadataOperationType | null;

/** Resolve {MetadataPropertyType} by Type and Property name */
function property(typeName: string, name: string): MetadataPropertyType | null;

/** Resolve Enum entries for Enum Type by name */
function enumOptions(name: string): { [name: string]: string; } | null;

/** Resolve allowable entries for property by {MetadataPropertyType} */
function propertyOptions(prop: MetadataPropertyType): { [name: string]: string; } | null;

/** Create a Request DTO instance for Request DTO name */
function createDto(name: string, obj?: any): any;

/** Convert Request DTO values to supported HTML Input values */
function toFormValues(dto: any, metaType?: MetadataType | null): any;
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### useMetadata

```ts
const {
  loadMetadata(args?: { olderThan?: number | undefined; resolvePath?: string | undefined; resolve?: (() => Promise<Response>) | undefined; } | undefined): Promise<any>
  getMetadata(opt?: { assert?: boolean | undefined; } | undefined): any
  setMetadata(metadata: AppMetadata | null | undefined): boolean
  clearMetadata(): void
  metadataApp: AppInfo | null
  metadataApi: MetadataTypes | null
  filterDefinitions: AutoQueryConvention[]
  typeOf(name?: string | null | undefined, namespace?: string | null | undefined): MetadataType | null
  typeOfRef(ref?: { name: string; namespace?: string | undefined; } | undefined): MetadataType | null
  typeEquals(a?: MetadataType | MetadataTypeName | null | undefined, b?: MetadataType | MetadataTypeName | null | undefined): boolean | null | undefined
  apiOf(name: string): MetadataOperationType | null | undefined
  findApis({ dataModel }: { dataModel?: string | MetadataType | undefined; }): MetadataOperationType[]
  typeName(metaType?: MetadataTypeName | undefined): string | undefined
  typeName2(name: string, genericArgs?: string[] | undefined): string
  property(typeName: string, name: string): MetadataPropertyType | null | undefined
  enumOptions(name: string): { [name: string]: string; } | null
  propertyOptions(prop: MetadataPropertyType): { [name: string]: string; } | null
  createFormLayout(metaType?: MetadataType | null | undefined): InputProp[]
  typeProperties(type?: MetadataType | null | undefined): MetadataPropertyType[]
  supportsProp(prop?: MetadataPropertyType | undefined): boolean
  Crud: { Create: string; Update: string; Patch: string; Delete: string; AnyRead: string[]; AnyWrite: string[]; isAnyQuery: (op: MetadataOperationType) => any; isQuery: (op: MetadataOperationType) => any; isQueryInto: (op: MetadataOperationType) => any; isCrud: (op: MetadataOperationType) => boolean | undefined; isCreate: (op: MetadataOperationType) => boolean; isUpdate: (op: MetadataOperationType) => boolean; isPatch: (op: MetadataOperationType) => boolean; isDelete: (op: MetadataOperationType) => boolean; model: (type?: MetadataType | null) => string | null | undefined; }
  Apis: typeof Apis
  getPrimaryKey(type?: MetadataType | null | undefined): MetadataPropertyType | null
  getPrimaryKeyByProps(type: MetadataType, props: MetadataPropertyType[]): MetadataPropertyType | null
  getId(type: MetadataType, row: any): any
  createDto(requestDto: string | MetadataOperationType, obj?: any): any
  makeDto(requestDto: string, obj?: any, ctx?: { createResponse?: (() => any) | undefined; method?: string | undefined; }): any
  toFormValues(dto: any, metaType?: MetadataType | null | undefined): any
  formValues(form: HTMLFormElement, props?: MetadataPropertyType[] | undefined): { [k: string]: any; }
  isComplexProp(prop?: MetadataPropertyType | undefined): boolean
  asKvps(options?: { [k: string]: string; } | null | undefined): KeyValuePair<string, string>[] | undefined
  expandEnumFlags(value: number, options: any): string[]
  enumFlagsConverter(type: string): (x: any) => any
} = useMetadata()
```
