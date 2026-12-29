# Combobox Component

The `Combobox` component provides an Autocomplete Input optimized for searching a List of string values, Key Value Pairs or Object Dictionary.

## Combobox Examples

Combobox supports different data sources including string arrays, objects, and key-value pairs:

```tsx
<div className="grid grid-cols-12 gap-6">
  <Combobox
    id="Strings"
    className="col-span-12 xl:col-span-3"
    label="Strings"
    value={strings}
    onChange={setStrings}
    values={['Alpha','Bravo','Charlie']}
  />
  <Combobox
    id="Object"
    className="col-span-12 xl:col-span-3"
    label="Object"
    value={objects}
    onChange={setObjects}
    options={{ A:'Alpha', B:'Bravo', C:'Charlie' }}
  />
  <Combobox
    id="Pairs"
    className="col-span-12 xl:col-span-6"
    value={pairs}
    onChange={setPairs}
    label="Multiple from Pairs"
    multiple
    entries={[
      {key:'A',value:'Alpha'},
      {key:'B',value:'Bravo'},
      {key:'C',value:'Charlie'}
    ]}
  />
</div>
```

Which supports populating both a single string value or multiple strings in an Array with **multiple** property.

## Auto Forms

Combobox components can also be used in Auto Form Components on string or string collection properties with the [Input(Type='combobox')] declarative UI Attribute on C# Request DTOs:

```tsx
<AutoForm type="ComboBoxExamples" />
```

## C# Request DTO Example

```csharp
public class ComboBoxExamples : IReturn<ComboBoxExamples>, IPost
{
    [Input(Type="combobox", Options = "{ allowableValues:['Alpha','Bravo','Charlie'] }")]
    public string? SingleClientValues { get; set; }

    [Input(Type="combobox", Options = "{ allowableValues:['Alpha','Bravo','Charlie'] }", Multiple = true)]
    public List<string>? MultipleClientValues { get; set; }

    [Input(Type="combobox", EvalAllowableValues = "['Alpha','Bravo','Charlie']")]
    public string? SingleServerValues { get; set; }

    [Input(Type="combobox", EvalAllowableValues = "AppData.AlphaValues", Multiple = true)]
    public List<string>? MultipleServerValues { get; set; }

    [Input(Type="combobox", EvalAllowableEntries = "{ A:'Alpha', B:'Bravo', C:'Charlie' }")]
    public string? SingleServerEntries { get; set; }

    [Input(Type="combobox", EvalAllowableEntries = "AppData.AlphaDictionary", Multiple = true)]
    public List<string>? MultipleServerEntries { get; set; }
}
```

## Combobox Options

Each property shows a different way of populating the Combobox's optional values, they can be populated from a JavaScript Object literal using `Options` or on the server with a #Script Expression where they can be populated from a static list or from a C# class as seen in the examples referencing `AppData` properties:

```csharp
public class AppData
{
    public List<string> AlphaValues { get; set; }
    public Dictionary<string, string> AlphaDictionary { get; set; }
    public List<KeyValuePair<string, string>> AlphaKeyValuePairs { get; set; }
}
```

Which are populated in the AppHost on Startup with:

```csharp
ScriptContext.Args[nameof(AppData)] = new AppData
{
    AlphaValues = new() {
        "Alpha", "Bravo", "Charlie"
    },
    AlphaDictionary = new()
    {
        ["A"] = "Alpha",
        ["B"] = "Bravo",
        ["C"] = "Charlie",
    },
    AlphaKeyValuePairs = new()
    {
        new("A","Alpha"),
        new("B","Bravo"),
        new("C","Charlie"),
    },
};
```

Which can alternatively be populated from a dynamic source like an RDBMS table.

As C# Dictionaries have an undetermined sort order, you can use a `List<KeyValuePair<string, string>>` instead when you need to display an ordered list of Key/Value pairs.

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### Combobox

Combobox component that wraps Autocomplete with key-value pair support.

Error handling is delegated to the Autocomplete component, which supports ApiStateContext. Pass the `status` prop to explicitly set errors, or let Autocomplete access errors from context.

```ts
interface ComboboxProps {
  status?: ResponseStatus|null
  id: string
  value?: any
  multiple?: boolean
  options?: any
  values?: string[]
  entries?: { key:string, value:string }[]
  label?: string
  help?: string
  placeholder?: string
  className?: string
  onChange?: (value:any[]|any) => void
  children?: ((item:any) => ReactNode) | ReactNode
}
```

Available from its `ref`:

```ts
interface ComboboxRef {
  toggle: void
}
```
