# Auto Form Components

## AutoForm

The AutoForm component is a generic form component that can be used to create and wire a traditional Form for any Request DTO definition where successful responses can be handled with the onSuccess event:

```tsx
<AutoForm type="QueryBookings" onSuccess={onSuccess} />
{results && (
  <div>
    <h3 className="py-4 text-2xl">Results</h3>
    <HtmlFormat value={results} />
  </div>
)}
```

These Auto Form components are customizable with the declarative C# UI Attributes where you can override the form's **heading** with `[Description]` and include a **subHeading** with `[Notes]` which supports rich HTML markup.

### AutoForm Properties

Alternatively they can be specified in the components properties:

Both `onSuccess` and `onError` events are fired after each API call, although built-in validation binding means it's typically unnecessary to manually handle error responses.

## Model Binding

Forms can be bound to a Request DTO model where it can be used to pre-populate the Forms default values:

```tsx
const [request, setRequest] = useState({ skip: 1, take: 2, orderBy: 'Name' })

<AutoForm 
  value={request} 
  onChange={setRequest}
  type="QueryBookings" 
/>
```

## Create Form

AutoCreateForm can be used to create an automated form based on a AutoQuery CRUD Create Request DTO definition which can be rendered in a traditional inline Form with card formStyle option:

```tsx
<AutoCreateForm type="CreateBooking" formStyle="card" />
```

By default Auto Forms are rendered in a `SlideOver` dialog. These Auto Forms are powered by the rich App Metadata surrounding your APIs, which contain all the necessary metadata to invoke the API and bind any contextual validation errors adjacent to the invalid field inputs.

## Edit Form

AutoEditForm can be used to render an automated form based on Update and Delete AutoQuery CRUD APIs which also makes use of heading and sub-heading customization options:

```tsx
<AutoEditForm 
  value={booking} 
  type="UpdateBooking" 
  deleteType="DeleteBooking" 
  heading="Change an existing Room Booking" 
  subHeading="Manage reservations for MyApp hotels." 
/>
```

## Edit Form with Custom Headings

The same form rendered with custom heading and subheading props using rich markup:

```tsx
<AutoEditForm 
  value={booking} 
  formStyle="card" 
  type="UpdateBooking" 
  deleteType="DeleteBooking"
  heading={
    <h3 className="text-xl font-semibold text-green-600">
      Change an existing Room Booking
    </h3>
  }
  subheading={
    <p>
      Here are some{' '}
      <TextLink href="https://youtu.be/rSFiikDjGos">
        good tips on making room reservations
      </TextLink>
    </p>
  }
/>
```

## Customization with C# Attributes

The forms behavior and appearance is further customizable with the API annotation, declarative validation and the custom Field and Input attributes:

```csharp
[Description("Update an existing Booking")]
[Notes("Find out how to create a <a href='https://youtu.be/rSFiikDjGos'>C# Bookings App from Scratch</a>")]
[Route("/booking/{Id}", "PATCH")]
[ValidateHasRole("Employee")]
[AutoApply(Behavior.AuditModify)]
public class UpdateBooking : IPatchDb<Booking>, IReturn<IdResponse>
{
    public int Id { get; set; }
    public string? Name { get; set; }
    public RoomType? RoomType { get; set; }
    [ValidateGreaterThan(0)]
    public int? RoomNumber { get; set; }
    [ValidateGreaterThan(0)]
    public decimal? Cost { get; set; }
    public DateTime? BookingStartDate { get; set; }
    public DateTime? BookingEndDate { get; set; }
    [Input(Type = "textarea")]
    public string? Notes { get; set; }
    public string? CouponId { get; set; }
    public bool? Cancelled { get; set; }
}
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### AutoForm

AutoForm component that automatically generates a form from a ServiceStack DTO type.

The form provides ApiStateContext to all child components, allowing them to access the form's loading and error state using the `useApiState()` hook.

```ts
interface AutoFormProps {
  type: string|InstanceType<any>|Function
  value?: ApiRequest|any
  heading?: React.ReactNode
  subHeading?: string
  showLoading?: boolean  // default: true
  jsconfig?: string  // default: 'eccn,edv'
  formStyle?: "slideOver" | "card"  // default: "card"
  metaType?: MetadataType
  configureField?: (field:InputProp) => void
  configureFormLayout?: (field:InputProp[]) => void
  className?: string
  panelClass?: string
  bodyClass?: string
  formClass?: string
  innerFormClass?: string
  headerClass?: string  // default: 'p-6'
  buttonsClass?: string
  headingClass?: string
  subHeadingClass?: string
  submitLabel?: string  // default: 'Submit'
  allowSubmit?: (model:any) => boolean
  onSubmit?: (request:any) => Promise<ApiResult<any>>
  onSuccess?: (response:any) => void
  onError?: (error:ResponseStatus) => void
  onDone?: () => void
  onChange?: (value:any) => void
  children?: ReactNode
  subheading?: ReactNode
  header?: (props: { instance: AutoFormRef | null, model: any }) => ReactNode
  footer?: (props: { instance: AutoFormRef | null, model: any }) => ReactNode
  buttons?: ReactNode
  leftbuttons?: (props: { instance: AutoFormRef | null, model: any }) => ReactNode
  rightbuttons?: (props: { instance: AutoFormRef | null, model: any }) => ReactNode
}
```

Available from its `ref`:

```ts
interface AutoFormRef {
  forceUpdate: () => void
  props: AutoFormProps
  setModel: (args: any) => Promise<void>
  formFields: any
  submit: () => Promise<void>
  close: () => void
  model: any
}
```

### AutoCreateForm

AutoCreateForm component for creating new entities with ServiceStack AutoQuery CRUD APIs.

The form provides ApiStateContext to all child components, allowing them to access the form's loading and error state using the `useApiState()` hook.

```ts
interface AutoCreateFormProps {
  type: string|InstanceType<any>|Function
  formStyle?: "slideOver" | "card"  // default: "slideOver"
  className?: string
  panelClass?: string
  formClass?: string
  headingClass?: string
  subHeadingClass?: string
  buttonsClass?: string
  heading?: React.ReactNode
  subHeading?: string
  autosave?: boolean  // default: true
  showLoading?: boolean  // default: true
  showCancel?: boolean  // default: true
  configureField?: (field:InputProp) => void
  configureFormLayout?: (field:InputProp[]) => void
  onDone?: () => void
  onSave?: (response:any) => void
  onError?: (error:ResponseStatus) => void
  subheading?: ReactNode
  header?: (props: { formInstance: AutoCreateFormRef | null, model: any }) => ReactNode
  footer?: (props: { formInstance: AutoCreateFormRef | null, model: any }) => ReactNode
  children?: ReactNode
}
```

Available from its `ref`:

```ts
interface AutoCreateFormRef {
  forceUpdate: () => void
  props: AutoCreateFormProps
  setModel: (args: any) => void
  formFields: any
  model: any
}
```

### AutoEditForm

AutoEditForm component for editing existing entities with ServiceStack AutoQuery CRUD APIs.

The form provides ApiStateContext to all child components, allowing them to access the form's loading and error state using the `useApiState()` hook.

```ts
interface AutoEditFormProps {
  value: any
  deleteType?: string|InstanceType<any>|Function
  onDelete?: (response:any) => void
  type: string|InstanceType<any>|Function
  formStyle?: "slideOver" | "card"  // default: "slideOver"
  className?: string
  panelClass?: string
  formClass?: string
  headingClass?: string
  subHeadingClass?: string
  buttonsClass?: string
  heading?: React.ReactNode
  subHeading?: string
  autosave?: boolean  // default: true
  showLoading?: boolean  // default: true
  showCancel?: boolean
  configureField?: (field:InputProp) => void
  configureFormLayout?: (field:InputProp[]) => void
  onDone?: () => void
  onSave?: (response:any) => void
  onError?: (error:ResponseStatus) => void
  subheading?: ReactNode
  header?: (props: { formInstance: AutoEditFormRef | null, model: any }) => ReactNode
  footer?: (props: { formInstance: AutoEditFormRef | null, model: any }) => ReactNode
  children?: ReactNode
}
```

Available from its `ref`:

```ts
interface AutoEditFormRef {
  forceUpdate: () => void
  props: AutoEditFormProps
  setModel: (args: any) => void
  formFields: any
  model: any
}
```

### AutoViewForm

```ts
interface AutoViewFormProps {
  model: any
  apis?: Apis
  typeName?: string
  done?: Function
  formStyle?: "slideOver" | "card"  // default: "slideOver"
  className?: string
  panelClass?: string
  formClass?: string
  headingClass?: string
  subHeadingClass?: string
  heading?: React.ReactNode
  subHeading?: string
  showLoading?: boolean
  deleteType?: string|InstanceType<any>|Function
  onDone?: () => void
  onSave?: (response:any) => void
  onDelete?: (response:any) => void
  onError?: (error:ResponseStatus) => void
  subheading?: ReactNode
}
```
