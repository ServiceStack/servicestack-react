# Markdown Editor

The `<MarkdownInput>` component is a developer-friendly Markdown Editor that provides a rich Markdown Textarea Input to capture rich formatted text in Markdown with icons for markdown's popular formatting options and convenience keyboard bindings for a pleasant intuitive authoring experience.

It's optimized for  [ GitHub Flavored Markdown ](https://guides.github.com/features/mastering-markdown/)  where it supports popular shortcuts for editing and documenting code like tab block un/indenting, single-line code and comment blocks.

## Basic Usage

It behaves like all other Input components which you can embed in custom UIs as a standard React Component:

```tsx
import { MarkdownInput } from '@servicestack/react'

function MyComponent() {
  const [body, setBody] = useState('')

  return (
    <MarkdownInput
      id="body"
      value={body}
      onChange={setBody}
    />
  )
}
```

## Component Properties

The MarkdownInput component offers a number of properties to customize its appearance and behavior:

## Using with AutoForm

Just like other Input components, it can be annotated on Request DTO string properties to change which Input component should use in AutoForm components:

```csharp
public class MarkdownEmail
{
    [Input(Type="MarkdownInput", Label="")]
    [FieldCss(Field="col-span-12", Input="h-56")]
    public string? Body { get; set; }
}
```

## Keyboard Shortcuts

For added productivity, the Editor supports many popular keyboard shortcuts found in common IDEs:

| Action | Windows/Linux | Mac |
| --- | --- | --- |
| Bold | `Ctrl+B` | `Cmd+B` |
| Italic | `Ctrl+I` | `Cmd+I` |
| Insert Link | `Ctrl+K` | `Cmd+K` |
| Code Block | `Ctrl+`` | `Cmd+`` |
| Blockquote | `Ctrl+Q` | `Cmd+Q` |
| Ordered List | `Ctrl+Shift+7` | `Cmd+Shift+7` |
| Unordered List | `Ctrl+Shift+8` | `Cmd+Shift+8` |
| Indent | `Tab` | `Tab` |
| Outdent | `Shift+Tab` | `Shift+Tab` |
| Undo | `Ctrl+Z` | `Cmd+Z` |
| Redo | `Ctrl+Y` | `Cmd+Shift+Z` |

## Basic Markdown Editor

A simple markdown editor with all default features including toolbar with formatting buttons

```tsx
const [markdown, setMarkdown] = useState('# Hello World\n\nThis is **bold** and this is *italic*.')

<MarkdownInput
  id="markdown"
  label="Markdown Content"
  value={markdown}
  onChange={setMarkdown}
  rows={10}
  placeholder="Enter markdown here..."
/>
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### MarkdownInput

MarkdownInput component with support for ApiStateContext.

The component can access error state from either: 1. The `status` prop (explicit ResponseStatus) 2. The `ApiStateContext` (from parent AutoForm, AutoCreateForm, AutoEditForm, or SignIn)

The `status` prop takes precedence over the context error.

```ts
interface MarkdownInputProps {
  status?: ResponseStatus|null
  id: string
  className?: string
  inputClass?: string
  filterClass?: (cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  placeholder?: string
  value?: string  // default: ''
  counter?: boolean
  rows?: number  // default: 6
  errorMessages?: string[]
  lang?: string
  autoFocus?: boolean
  disabled?: boolean
  helpUrl?: string  // default: "https://guides.github.com/features/mastering-markdown/"
  hide?: string|MarkdownInputOptions|MarkdownInputOptions[]
  onChange?: (value:string) => void
  onClose?: () => void
}
```

Available from its `ref`:

```ts
interface MarkdownInputRef {
  textarea: React.RefObject<HTMLTextAreaElement>
  updateModelValue: (value: string) => void
  selection: () => string
  hasSelection: () => boolean
  selectionInfo: () => any
  insert: (prefix: string, suffix: string, placeholder?: string, options?: InsertOptions) => void
  replace: (item: Item) => void
}
```
