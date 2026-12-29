# Custom Auto Forms

In addition to the standard AutoForm components, you can create custom implementations to handle complex scenarios like Many-to-Many relationships or specialized business logic.

## Custom AutoQuery Implementation

When you need to handle complex updates beyond simple CRUD operations, you can create custom AutoQuery implementations on the server side while still benefiting from AutoForm's declarative approach on the client.

### Example: Many-to-Many Relationships

Here's an example of handling a Many-to-Many relationship between Categories and Options:

#### Server-Side DTO

```csharp
public class UpdateCategory : IPatchDb<Category>, IReturn<Category>
{
    public int Id { get; set; }
    public string? Name { get; set; }
    public string? Description { get; set; }

    [Input(Type = "tag"), FieldCss(Field = "col-span-12")]
    public List<string>? Sizes { get; set; }

    [Input(Type = "file"), UploadTo("products")]
    public string? ImageUrl { get; set; }

    // Hidden inputs for managing Many-to-Many relationship
    [Input(Type = "hidden")]
    public List<int>? AddOptionIds { get; set; }

    [Input(Type = "hidden")]
    public List<int>? RemoveOptionIds { get; set; }
}
```

#### Custom Service Implementation

```csharp
public class CategoryServices : Service
{
    public IAutoQueryDb AutoQuery { get; set; }

    public async Task<object> Any(UpdateCategory request)
    {
        // Perform all RDBMS Updates within the same Transaction
        using var trans = Db.OpenTransaction();

        Category? response = null;
        var ignore = new[] {
            nameof(request.Id),
            nameof(request.AddOptionIds),
            nameof(request.RemoveOptionIds)
        };

        // Only call AutoQuery Update if there's something to update
        if (request.ToObjectDictionary().HasNonDefaultValues(ignoreKeys: ignore))
        {
            response = (Category) await AutoQuery.PartialUpdateAsync<Category>(
                request, Request, Db);
        }

        // Handle Many-to-Many removals
        if (request.RemoveOptionIds?.Count > 0)
        {
            await Db.DeleteAsync<CategoryOption>(x =>
                x.CategoryId == request.Id &&
                request.RemoveOptionIds.Contains(x.OptionId));
        }

        // Handle Many-to-Many additions
        if (request.AddOptionIds?.Count > 0)
        {
            await Db.InsertAllAsync(request.AddOptionIds.Map(id =>
                new CategoryOption {
                    CategoryId = request.Id,
                    OptionId = id
                }));
        }

        trans.Commit();
        response ??= request.ConvertTo<Category>();
        return response;
    }
}
```

## Custom Form Components

You can create custom React components to handle complex UI requirements while still integrating with AutoForm:

### Example: Category Options Selector

```tsx
import { useState, useEffect } from 'react'
import { useClient } from '@servicestack/react'

function CategoryOptions({ modelValue, onChange }) {
  const client = useClient()
  const [options, setOptions] = useState([])
  const [addOptionIds, setAddOptionIds] = useState([])
  const [removeOptionIds, setRemoveOptionIds] = useState([])

  useEffect(() => {
    // Load available options
    client.api(new QueryOptions({ orderBy: 'id' }))
      .then(api => {
        if (api.succeeded) {
          setOptions(api.response.results || [])
        }
      })
  }, [])

  const handleAddOption = (optionId) => {
    if (removeOptionIds.includes(optionId)) {
      setRemoveOptionIds(removeOptionIds.filter(id => id !== optionId))
    } else if (!addOptionIds.includes(optionId)) {
      setAddOptionIds([...addOptionIds, optionId])
    }

    onChange({
      ...modelValue,
      addOptionIds: [...addOptionIds, optionId],
      removeOptionIds: removeOptionIds.filter(id => id !== optionId)
    })
  }

  const handleRemoveOption = (optionId) => {
    if (addOptionIds.includes(optionId)) {
      setAddOptionIds(addOptionIds.filter(id => id !== optionId))
    } else if (!removeOptionIds.includes(optionId)) {
      setRemoveOptionIds([...removeOptionIds, optionId])
    }

    onChange({
      ...modelValue,
      addOptionIds: addOptionIds.filter(id => id !== optionId),
      removeOptionIds: [...removeOptionIds, optionId]
    })
  }

  return (
    <div className="space-y-2">
      {/* Render current options with remove buttons */}
      {/* Render available options with add buttons */}
    </div>
  )
}
```

## Extending AutoForm with Custom Slots

AutoForm components support custom slots to inject your own UI:

```tsx
<AutoEditForm
  type="UpdateCategory"
  onSave={handleSave}
  footer={({ formInstance, model }) => (
    <div className="mt-4 px-4">
      <h3 className="text-lg font-semibold">Options</h3>
      <CategoryOptions
        modelValue={model}
        onChange={formInstance?.setModel}
      />
    </div>
  )}
/>
```

## Benefits

- **Declarative DTOs** - Continue using ServiceStack's declarative approach
- **Type Safety** - Full TypeScript support for custom implementations
- **Validation** - Automatic validation binding from server responses
- **Flexibility** - Mix standard and custom components as needed
- **Transactions** - Handle complex multi-table updates atomically

## See Also

- [Auto Forms](https://react.servicestack.net/gallery/autoform) - Standard AutoForm components
- [Custom Inputs](https://react.servicestack.net/gallery/custom-inputs) - Creating custom input components
- [AutoQueryGrid](https://react.servicestack.net/gallery/autoquerygrid) - Data grid with CRUD operations

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### AutoFormFields

```ts
interface AutoFormFieldsProps {
  value: ApiRequest
  type?: string
  metaType?: MetadataType
  api: {error?:ResponseStatus}|null
  formLayout?: InputInfo[]
  configureField?: (field:InputProp) => void
  configureFormLayout?: (field:InputProp[]) => void
  hideSummary?: boolean  // default: false
  flexClass?: string  // default: "flex flex-1 flex-col justify-between"
  divideClass?: string  // default: "divide-y divide-gray-200 px-4 sm:px-6"
  spaceClass?: string  // default: "space-y-6 pt-6 pb-5"
  fieldsetClass?: string  // default: "grid grid-cols-12 gap-6"
  onChange?: (value:any) => void
}
```

Available from its `ref`:

```ts
interface AutoFormFieldsRef {
  forceUpdate: () => void
  props: AutoFormFieldsProps
  updateValue: (id: string, value: any) => void
}
```

### DynamicInput

```ts
interface DynamicInputProps {
  input: InputProp|InputInfo
  value: ApiRequest
  api: ApiResponseType|null
  onChange?: (value:any) => void
}
```
