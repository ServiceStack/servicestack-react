# JSON Schema Components

The elegance of this schema-driven approach is that you can render complete UIs directly from API schemas. There is no need to load the full ServiceStack metadata document or build a bespoke screen for every operation:

- Fetch `/schema/{Request}.json` and pass it to [ApiFormSchema](#apiformschema) to render a complete form for **any API**.
- Fetch `/auto/{DataModel}.json` for an [AutoQuery API](https://docs.servicestack.net/autoquery/rdbms) and pass it to [AutoQuerySchema](#autoqueryschema) to deliver an **entire CRUD UI** with querying, filtering, sorting, paging, and Create, Edit, and Delete forms.

The components below demonstrate both approaches, together with recursive JSON Schema forms, readable responses, and generated types.

## Live AutoQuery Schema

AutoQuerySchema turns the server's /auto/Booking.json document into a filterable, sortable, pageable data browser. Query state is synchronized with the URL.

```tsx
const schema = await fetch('/auto/Booking.json').then(r => r.json())

<AutoQuerySchema schema={schema} take={5} />
```

### Loading schemas

Use `type` to load the schema of a Data Model, which only includes the APIs that the signed in user can access:

```tsx
<AutoQuerySchema type="Booking" />
```

When a Data Model has several APIs of the same kind, name the ones to use with `apis` and give each grid its own `id` to save its preferences:

```tsx
<AutoQuerySchema id="MyBookings" apis={['QueryMyBookings','CreateBooking','UpdateBooking']} />
```

Filters, paging and the open form are kept in the page's URL, so only use one grid per page.

### Toolbar buttons

The **Excel** button downloads all matching rows and **Copy URL** copies the URL of the API request. Hide them with `hide`:

```tsx
<AutoQuerySchema type="Booking" hide="downloadCsv,copyApiUrl" />
```

Add your own with `toolbarButtons`:

```tsx
<AutoQuerySchema type="Booking"
  toolbarButtons={({ toolbarButtonClass }) => <button type="button" onClick={archive} className={toolbarButtonClass}>Archive</button>} />
```

### Discarding changes

Closing a form that's been edited with `Escape`, its close button or by clicking outside of it asks the user to confirm. **Cancel** closes it straight away.

### Customizing columns

Choose which columns to show and from which screen size, rename them, or render them with your own components:

```tsx
<AutoQuerySchema type="Booking"
  selectedColumns="id,name,roomType,cost"
  visibleFrom={{ roomType: 'sm', cost: 'md' }}
  headerTitles={{ roomType: 'Room' }}
  columnSlots={{ name: row => <b>{row.name}</b> }}
/>
```

### Responding to changes

Use `onSave` and `onDelete` to run your own code after a row is saved or deleted, e.g. to show a message:

```tsx
<AutoQuerySchema type="Booking"
  onSave={(response, { operation, data }) => setMessage(`${operation === 'create' ? 'Added' : 'Updated'} ${data.Name}`)}
  onDelete={row => setMessage(`Deleted ${row.name}`)}
/>
```

## Live API Form and JsonView

ApiFormSchema maps an API schema to inputs and exposes request/response state through a render prop. JsonView then renders the live response using semantic markup.

```tsx
const schema = await fetch('/schema/Hello.json').then(r => r.json())

<ApiFormSchema schema={schema} value={{ Name: 'React' }}>
  {({ result, requestText, curl }) => (
    <JsonView value={result?.json} />
  )}
</ApiFormSchema>
```

## Recursive JsonSchemaForm

The same form renderer handles validation, nested objects, editable arrays, enum choices, and arbitrary dictionary properties.

```tsx
<JsonSchemaForm
  ref={formRef}
  schema={formSchema}
  value={data}
  validateOn="change"
  onChange={setData}
/>
```

## Generate typed models

Generate C#, Python, TypeScript, or JavaScript models from the same JSON Schema and example data.

Generated file: ``

## Schema endpoints

ServiceStack serves individual request schemas from `/schema/RequestDto.json` and complete AutoQuery model envelopes from `/auto/Model.json`. These compact endpoints let schema-driven pages load only what they use.

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### AutoQuerySchema

A CRUD UI for an AutoQuery Data Model that doesn't need the App's metadata.

`type` loads the schema of a Data Model, which only includes the APIs the current user can access. If it has several APIs of the same kind, name the ones to use with `apis` instead, giving each grid its own `id`: <AutoQuerySchema id="MyLoans" apis={['QueryMyLoans','CreateLoan']} />

```ts
interface AutoQuerySchemaProps {
  type?: string  // the Data Model to load the AutoQuery Schema of, when not using `schema`
  apis?: string|string[]  // the names of the APIs to use, for a Data Model that has several of the same kind
  id?: string  // identifies this grid's saved preferences, for when several use the same Data Model
  selectedColumns?: string|string[]  // the columns to show, in order, e.g. "id,name" or ['id','name']
  schema?: JsonSchema  // an /auto/{Model}.json document that's already been loaded
  auth?: AuthenticateResponse|null
  client?: any
  take?: number
  hide?: string|string[]  // toolbar buttons to hide, e.g. "downloadCsv,copyApiUrl"
  toolbarButtons?: (props:{ toolbarButtonClass:string }) => ReactNode  // your own buttons to add to the toolbar
  modalSizeClass?: string
  fieldClass?: string
  onSave?: (response:any, info:AutoQuerySchemaSaved) => void  // after a row is created or updated, e.g. to show a message
  onDelete?: (row:any) => void  // after a row is deleted, with the row
  visibleFrom?: Record<string,Breakpoint|'never'>|null  // the smallest screen to show a column on, e.g. { cost:'sm' } or { notes:'never' }
  headerTitles?: Record<string,string>|null  // replaces the titles of columns, e.g. { roomNumber:'Room No' }
  columnSlots?: Record<string,(row:any) => ReactNode>  // custom cells, by column name
  headerSlots?: Record<string,(props:{column:string,label:string}) => ReactNode>  // custom headers, by column name
}
```

### ApiFormSchema

```ts
interface ApiFormSchemaProps {
  schema: JsonSchema
  client?: any
  value?: any
  autoExecute?: boolean  // default: false
  syncUrl?: boolean  // default: false
  fieldClass?: string
  onChange?: (value:any) => void
  onSuccess?: (value:{json:any,result:any}) => void
  onError?: (value:{error:any,result:any}) => void
  onExecute?: (value:{request:any,data:any}) => void
  onReset?: () => void
  children?: ReactNode|((props:ApiFormSchemaRenderProps) => ReactNode)
}
```

### JsonSchemaForm

```ts
interface JsonSchemaFormProps {
  schema?: JsonSchema|null
  value?: any
  data?: any
  status?: ResponseStatus|null
  readOnly?: boolean  // default: false
  showTitle?: boolean  // default: true
  wrapper?: boolean  // default: false
  validateOn?: 'submit'|'change'  // default: 'submit'
  onChange?: (value:any) => void
  children?: ReactNode
}
```

Available from its `ref`:

```ts
interface JsonSchemaFormRef {
  validate: () => any
  reset: () => void
}
```

### JsonView

```ts
interface JsonViewProps {
  value?: any  // default: null
  depth?: number  // default: 0
}
```

### SchemaResults

```ts
interface SchemaResultsProps {
  schema: JsonSchema
  query?: SchemaQuery|null
  take?: number  // default: 25
  prefsKey?: string|null
  columnOrder?: string|string[]|null
  selectable?: boolean  // default: false
  filterDefinitions?: AutoQueryConvention[]
  showDownloadCsv?: boolean  // show a link to download all matching rows
  showCopyApiUrl?: boolean  // show a button to copy the URL of the API request
  toolbar?: ReactNode
  onQuery?: (query:SchemaQuery)=>void
  onRowSelected?: (row:any,ev?:React.MouseEvent)=>void
  onLoaded?: (result:{results:any[];total:number})=>void
  visibleFrom?: Record<string,Breakpoint|'never'>|null  // the smallest screen to show a column on, e.g. { cost:'sm' } or { notes:'never' }
  headerTitles?: Record<string,string>|null  // replaces the titles of columns, e.g. { roomNumber:'Room No' }
  columnSlots?: Record<string,(row:any) => ReactNode>  // custom cells, by column name
  headerSlots?: Record<string,(props:{column:string,label:string}) => ReactNode>  // custom headers, by column name
}
```

Available from its `ref`:

```ts
interface SchemaResultsRef {
  reload: () => Promise<void>
}
```

### SchemaGrid

```ts
interface SchemaGridProps {
  items?: any[]  // default: []
  schema?: JsonSchema|null
  selectedColumns?: string[]|null
  isSelected?: ((row:any)=>boolean)|null
  sortOf?: (column:string)=>"ASC"|"DESC"|null|undefined  // how each column is sorted, for screen readers
  onRowSelected?: (row:any,ev?:React.MouseEvent)=>void
  onHeaderSelected?: (name:string,ev?:React.MouseEvent)=>void
  renderHeader?: (column:string,label:string)=>ReactNode
  visibleFrom?: Record<string,Breakpoint|'never'>|null  // the smallest screen to show a column on, e.g. { cost:'sm' } or { notes:'never' }
  headerTitles?: Record<string,string>|null  // replaces the titles of columns, e.g. { roomNumber:'Room No' }
  columnSlots?: Record<string,(row:any) => ReactNode>  // custom cells, by column name
  headerSlots?: Record<string,(props:{column:string,label:string}) => ReactNode>  // custom headers, by column name
}
```

### SchemaInput

```ts
interface SchemaInputProps {
  name: string
  prop: JsonSchema
  schema?: JsonSchema|null
  status?: ResponseStatus|null
  spanClass?: string|null
  model?: Record<string,any>|null
  value?: any
  onChange?: (value:any)=>void
}
```

### SchemaLookup

```ts
interface SchemaLookupProps {
  id: string
  prop: JsonSchema
  model: Record<string,any>
  status?: ResponseStatus|null
  label?: string|null
  help?: string|null
  className?: string
  onChange?: (model:Record<string,any>)=>void
}
```

### JsonSchemaNode

No props.

### SortableColumn

```ts
interface SortableColumnProps {
  name?: string  // default: ''
  alias?: string
  sort?: string  // default: ''
  onChange?: (sort:string)=>void
}
```
