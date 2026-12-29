# useUtils Hook

General utils used by React Components you may also find useful in your Apps.

## Available Functions

```tsx
import { useUtils } from "@servicestack/react"

const {
  dateInputFormat,  // Format Date into required input[type=date] format
  timeInputFormat,  // Format TimeSpan or Date into required input[type=time] format
  setRef,           // Double set reactive Ref<T> to force triggering updates
  unRefs,           // Returns a dto with all Refs unwrapped
  transition,       // Update reactive transition class based on Tailwind animation
  focusNextElement, // Set focus to the next element inside a HTML Form
  getTypeName,      // Resolve Request DTO name from a Request DTO instance
  htmlTag,          // HTML Tag builder
  htmlAttrs,        // Convert object dictionary into encoded HTML attributes
  linkAttrs,        // Convert HTML Anchor attributes into encoded HTML attributes
  toAppUrl,         // Resolve Absolute URL from relative path
  isPrimitive,      // Check if value is a scalar type
  isComplexType,    // Check if value is a non-scalar type
} = useUtils()
```

## Usage Examples

### Date and Time Formatting

```tsx
import { useUtils } from "@servicestack/react"

function DateTimeInputs() {
  const { dateInputFormat, timeInputFormat } = useUtils()
  const [date, setDate] = useState(new Date())
  
  return (
    <div>
      <input 
        type="date" 
        value={dateInputFormat(date)} 
        onChange={(e) => setDate(new Date(e.target.value))}
      />
      <input 
        type="time" 
        value={timeInputFormat(date)} 
        onChange={(e) => {
          const [hours, minutes] = e.target.value.split(':')
          const newDate = new Date(date)
          newDate.setHours(parseInt(hours), parseInt(minutes))
          setDate(newDate)
        }}
      />
    </div>
  )
}

// dateInputFormat(new Date('2024-01-15')) => "2024-01-15"
// timeInputFormat(new Date('2024-01-15 14:30')) => "14:30"
```

### Type Checking

```typescript
const { isPrimitive, isComplexType } = useUtils()

isPrimitive(42)              // true
isPrimitive("hello")         // true
isPrimitive(true)            // true
isPrimitive(null)            // true
isPrimitive(undefined)       // true

isComplexType({})            // true
isComplexType([])            // true
isComplexType(new Date())    // true
isComplexType(42)            // false
```

### HTML Generation

```tsx
const { htmlTag, htmlAttrs, linkAttrs } = useUtils()

// Build HTML tags
htmlTag('div', 'Hello World', { class: 'text-lg', id: 'greeting' })
// <div class="text-lg" id="greeting">Hello World</div>

// Generate HTML attributes
htmlAttrs({ class: 'btn', disabled: true, 'data-id': '123' })
// class="btn" disabled data-id="123"

// Generate link attributes
linkAttrs({ 
  href: 'https://example.com', 
  cls: 'text-blue-600',
  target: '_blank' 
})
// { href: 'https://example.com', class: 'text-blue-600', target: '_blank', rel: 'noopener' }
```

### URL Resolution

```typescript
const { toAppUrl } = useUtils()

// Convert relative paths to absolute URLs
toAppUrl('/api/bookings')
// "https://example.com/api/bookings"

toAppUrl('images/logo.png')
// "https://example.com/images/logo.png"
```

### DTO Type Name

```typescript
const { getTypeName } = useUtils()

const request = new QueryBookings()
const typeName = getTypeName(request)
// "QueryBookings"

// Useful for dynamic metadata lookups
const { typeOf } = useMetadata()
const metaType = typeOf(getTypeName(request))
```

### Focus Management

```tsx
const { focusNextElement } = useUtils()

function MyForm() {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      focusNextElement()
    }
  }
  
  return (
    <form>
      <input onKeyPress={handleKeyPress} placeholder="First" />
      <input onKeyPress={handleKeyPress} placeholder="Second" />
      <input onKeyPress={handleKeyPress} placeholder="Third" />
    </form>
  )
}
```

### Ref Utilities

```typescript
const { setRef, unRefs } = useUtils()

// Force trigger updates by double-setting a ref
const myRef = useRef({ count: 0 })
setRef(myRef, { count: 1 })

// Unwrap all refs in an object
const dto = {
  name: useRef('John'),
  age: useRef(30),
  email: 'john@example.com'
}

const unwrapped = unRefs(dto)
// { name: 'John', age: 30, email: 'john@example.com' }
```

### Tailwind Transitions

```tsx
const { transition } = useUtils()

function FadeInOut({ show }) {
  const [transitionClass, setTransitionClass] = useState('')
  
  useEffect(() => {
    transition(
      {
        entering: { cls: 'transition ease-out duration-100', from: 'opacity-0', to: 'opacity-100' },
        leaving: { cls: 'transition ease-in duration-75', from: 'opacity-100', to: 'opacity-0' }
      },
      { current: transitionClass },
      show
    )
  }, [show])
  
  return (
    <div className={transitionClass}>
      Content
    </div>
  )
}
```

## TypeScript Definition

```tsx
/** Format Date into required input[type=date] format */
function dateInputFormat(d: Date): string;

/** Format TimeSpan or Date into required input[type=time] format */
function timeInputFormat(s?: string | number | Date | null): string;

/** Double set reactive Ref<T> to force triggering updates */
function setRef($ref: Ref<any>, value: any): void;

/** Returns a dto with all Refs unwrapped */
function unRefs(o: any): any;

/** Update reactive transition class based on Tailwind animation transition rule-set */
function transition(rule: TransitionRules, transition: Ref<string>, show: boolean): void;

/** Set focus to the next element inside a HTML Form */
function focusNextElement(): void;

/** Resolve Request DTO name from a Request DTO instance */
function getTypeName(dto: any): any;

/** HTML Tag builder */
function htmlTag(tag: string, child?: string, attrs?: any): string;

/** Convert object dictionary into encoded HTML attributes */
function htmlAttrs(attrs: any): string;

/** Convert HTML Anchor attributes into encoded HTML attributes */
function linkAttrs(attrs: {
  href: string;
  cls?: string;
  target?: string;
  rel?: string;
}): any;

/** Resolve Absolute URL from relative path */
function toAppUrl(url: string): string | undefined;

/** Check if value is a scalar type */
function isPrimitive(value: any): boolean;

/** Check if value is a non-scalar type */
function isComplexType(value: any): boolean;
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### useUtils

```ts
const {
  dateInputFormat(value: string | Object | Date): string
  dateTimeInputFormat(value: string | Object | Date): string
  timeInputFormat(s?: string | number | Date | null | undefined): string
  textInputValue(type: string, value: any): any
  setRef<T>($ref: MutableRefObject<T> | ((value: T) => void), value: T): void
  unRefs<T extends Record<string, any>>(o: T): T
  transition(rule: TransitionRules, setTransition: (value: string) => void, show: boolean): void
  focusNextElement(opt?: { after?: HTMLInputElement | undefined; } | undefined): void
  getTypeName(type?: any): string | null
  htmlTag(tag: string, child?: string | undefined, attrs?: any): string
  htmlAttrs(attrs: any): string
  linkAttrs(attrs: { href: string; cls?: string | undefined; target?: string | undefined; rel?: string | undefined; }): { target: string; rel: string; class: string; } & { href: string; cls?: string | undefined; target?: string | undefined; rel?: string | undefined; }
  toAppUrl(url: string): string | undefined
  isPrimitive(value: any): boolean
  isComplexType(value: any): boolean
  pushState(args: Record<string, any>, clear?: boolean | undefined): void
  scopedExpr(src: string, ctx: Record<string, any>): any
  copyText(text: string): void
  fromCache(key: string): any
  swrCacheKey<TResponse>(request: ApiRequest | IReturn<TResponse>, args?: any): string
  swrClear<TResponse>(options: { request: ApiRequest | IReturn<TResponse>; args?: any; }): void
  swrApi<TResponse>(client: JsonServiceClient, request: ApiRequest | IReturn<TResponse>, fn: (r: ApiResult<TResponse>) => void, args?: any, method?: string | undefined): Promise<ApiResult<any>>
  asStrings(o?: string | string[] | null | undefined): string[]
  asOptions(all: string[], exclude?: string | string[] | null | undefined): { [k: string]: boolean; }
  createDebounce(fn: Function, delayMs?: number | undefined): (...args: any[]) => void
  delay(ms: number): Promise<unknown>
  uniqueIgnoreCase(list: string[]): string[]
} = useUtils()
```
