# Custom Input Components

In addition to all the built-in  [Input Components](https://react.servicestack.net/gallery/form-inputs), AutoForm components bound to your declarative Request DTOs can also reference your own custom React input components.

This allows you to continue benefiting from the rapid development workflow enabled by AutoForm components whilst also being able to deliver the most optimal UX when you need to.

## Using Registered Components with DynamicInput

Once registered, custom components can be used by DynamicInput and AutoForm

```tsx
// Register components (typically in app setup)
registerComponent('PhoneInput', PhoneInput)
registerComponent('ColorPickerInput', ColorPickerInput)
registerComponent('SliderInput', SliderInput)

// Define inputs that reference custom components
const phoneInput: InputInfo = {
  id: 'phone',
  type: 'PhoneInput',
  label: 'Phone Number',
  help: 'Auto-formats as you type'
}

const colorInput: InputInfo = {
  id: 'color',
  type: 'ColorPickerInput',
  label: 'Theme Color'
}

const volumeInput: InputInfo = {
  id: 'volume',
  type: 'SliderInput',
  label: 'Volume Level',
  min: '0',
  max: '100',
  step: 5
}

// DynamicInput will automatically render the registered components
<DynamicInput input={phoneInput} value={model} onChange={setModel} />
<DynamicInput input={colorInput} value={model} onChange={setModel} />
<DynamicInput input={volumeInput} value={model} onChange={setModel} />
```

## Creating Custom Input Components

Custom input components should follow the same interface as built-in components:

## Example: Email Input with Autocomplete

Here's an example of a custom EmailInput component that provides autocomplete functionality:

```tsx
import { useState, useEffect } from 'react'
import { TextInput } from '@servicestack/react'

function EmailAutocomplete({ value, onChange }) {
  const [suggestions, setSuggestions] = useState([])
  const [showDropdown, setShowDropdown] = useState(false)

  useEffect(() => {
    if (value && value.length > 2) {
      // Fetch email suggestions from API
      fetchEmailSuggestions(value).then(setSuggestions)
      setShowDropdown(true)
    } else {
      setShowDropdown(false)
    }
  }, [value])

  const handleSelect = (email) => {
    onChange(email)
    setShowDropdown(false)
  }

  return (
    <div className="relative">
      {showDropdown && suggestions.length > 0 && (
        <div className="absolute z-10 w-full bg-white dark:bg-gray-800
                        border border-gray-300 dark:border-gray-600
                        rounded-md shadow-lg mt-1">
          {suggestions.map((email, i) => (
            <div
              key={i}
              className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700
                         cursor-pointer"
              onClick={() => handleSelect(email)}
            >
              {email}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function EmailInput(props) {
  return (
    <TextInput {...props}>
      <EmailAutocomplete
        value={props.value}
        onChange={props.onChange}
      />
    </TextInput>
  )
}
```

## Registering Custom Components

To make custom components available globally to DynamicInput and AutoForm, register them using the `registerComponent` function:

```typescript
import { registerComponent, registerComponents } from '@servicestack/react'
import { PhoneInput } from './components/PhoneInput'
import { ColorPickerInput } from './components/ColorPickerInput'
import { SliderInput } from './components/SliderInput'

// Register a single component
registerComponent('PhoneInput', PhoneInput)
registerComponent('ColorPickerInput', ColorPickerInput)

// Or register multiple components at once
registerComponents({
  PhoneInput,
  ColorPickerInput,
  SliderInput,
})

// Now they can be used in DTOs with [Input(Type="...")]
// and will be automatically rendered by DynamicInput
```

## Using Custom Inputs in DTOs

Once registered, custom components can be declaratively used with the `[Input(Type)]` attribute:

```csharp
public class SendEmail : IReturn<MailMessage>
{
    [ValidateNotEmpty]
    [Input(Type="EmailInput")]
    public string Email { get; set; }

    [ValidateNotEmpty]
    [FieldCss(Field = "col-span-12")]
    public string Subject { get; set; }

    [ValidateNotEmpty]
    [Input(Type="MarkdownInput", Label="")]
    [FieldCss(Field="col-span-12", Input="h-56")]
    public string? Body { get; set; }
}
```

## Extending Built-in Components

You can also extend built-in components to add custom functionality:

```tsx
import { useState, useEffect } from 'react'
import { TextInput } from '@servicestack/react'

function PhoneInput(props) {
  const [localValue, setLocalValue] = useState(props.value || '')

  useEffect(() => {
    setLocalValue(props.value || '')
  }, [props.value])

  const formatPhone = (value) => {
    // Remove all non-digits
    const cleaned = value.replace(/\D/g, '')

    // Limit to 10 digits
    const limited = cleaned.substring(0, 10)

    // Format progressively as user types
    if (limited.length <= 3) {
      return limited
    } else if (limited.length <= 6) {
      return `(${limited.slice(0, 3)}) ${limited.slice(3)}`
    } else {
      return `(${limited.slice(0, 3)}) ${limited.slice(3, 6)}-${limited.slice(6)}`
    }
  }

  const handleChange = (value) => {
    const formatted = formatPhone(value)
    setLocalValue(formatted)
    props.onChange?.(formatted)
  }

  return (
    <TextInput
      {...props}
      value={localValue}
      onChange={handleChange}
      placeholder="(123) 456-7890"
    />
  )
}
```

## Custom Input with Validation

Custom inputs automatically integrate with ServiceStack's validation:

```tsx
function CreditCardInput({ id, value, onChange, error }) {
  const [cardType, setCardType] = useState('')

  const detectCardType = (number) => {
    if (/^4/.test(number)) return 'Visa'
    if (/^5[1-5]/.test(number)) return 'Mastercard'
    if (/^3[47]/.test(number)) return 'Amex'
    return ''
  }

  const handleChange = (e) => {
    const value = e.target.value
    setCardType(detectCardType(value))
    onChange?.(value)
  }

  return (
    <div>
      <div className="relative">
        <input
          id={id}
          value={value || ''}
          onChange={handleChange}
          className={`form-input ${error ? 'border-red-500' : ''}`}
          placeholder="1234 5678 9012 3456"
        />
        {cardType && (
          <span className="absolute right-3 top-2 text-gray-500">
            {cardType}
          </span>
        )}
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}
```

## Benefits

- **Optimal UX** - Create the perfect user experience for your specific needs
- **Reusability** - Use custom components across multiple forms
- **Type Safety** - Full TypeScript support
- **Validation** - Automatic integration with server-side validation
- **Declarative** - Continue using ServiceStack's declarative DTO approach

## See Also

- [Form Inputs](https://react.servicestack.net/gallery/form-inputs) - Built-in input components
- [Auto Forms](https://react.servicestack.net/gallery/autoform) - AutoForm components
- [Custom Auto Forms](https://react.servicestack.net/gallery/custom-autoforms) - Custom AutoQuery implementations

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### LookupInput

```ts
interface LookupInputProps {
  id?: string
  status?: ResponseStatus|null
  input: InputProp|InputInfo
  metadataType: MetadataType
  value: any
  className?: string
  label?: string
  labelClass?: string
  help?: string
  onChange?: (value:any) => void
}
```
