# useFormatters Hook

Your App and components can utilize the built-in formatting functions in `useFormatters()` for consistent data presentation across your application.

## Available Functions

```tsx
import { useFormatters } from '@servicestack/react'

const {
  Formats,              // Available format methods to use in <PreviewFormat />
  formatValue,          // Format any value or object graph
  currency,             // Format number as Currency
  bytes,                // Format number in human readable disk size
  link,                 // Format URL as <a> link
  linkTel,              // Format Phone Number as <a> tel: link
  linkMailTo,           // Format email as <a> mailto: link
  icon,                 // Format Image URL as an Icon
  iconRounded,          // Format Image URL as a full rounded Icon
  attachment,           // Format File attachment URL as an Attachment
  hidden,               // Format as empty string
  time,                 // Format duration in time format
  relativeTime,         // Format Date as Relative Time from now
  relativeTimeFromMs,   // Format time in ms as Relative Time from now
  relativeTimeFromDate, // Format difference between dates as Relative Time
  formatDate,           // Format as Date
  formatNumber,         // Format as Number

  setDefaultFormats,    // Set default locale, number and Date formats
  setFormatters,        // Register additional formatters for use in <PreviewFormat />
  indentJson,           // Prettify an API JSON Response
  truncate,             // Truncate text that exceeds maxLength with an ellipsis
  apiValueFmt,          // Format an API Response value
} = useFormatters()
```

## Usage Examples

### Currency Formatting

```tsx
import { useFormatters } from '@servicestack/react'

function PriceDisplay({ amount }) {
  const { currency } = useFormatters()
  
  return (
    <div dangerouslySetInnerHTML={{ __html: currency(amount) }} />
  )
}

// Output: $1,234.56
```

### File Size Formatting

```tsx
const { bytes } = useFormatters()

function FileSize({ size }) {
  return (
    <span dangerouslySetInnerHTML={{ __html: bytes(size) }} />
  )
}

// bytes(1024) => "1 KB"
// bytes(1048576) => "1 MB"
// bytes(1073741824) => "1 GB"
```

### Link Formatting

```tsx
const { link, linkMailTo, linkTel } = useFormatters()

// URL Link
<div dangerouslySetInnerHTML={{ 
  __html: link('https://example.com', { cls: 'text-blue-600' }) 
}} />

// Email Link
<div dangerouslySetInnerHTML={{ 
  __html: linkMailTo('user@example.com', { 
    subject: 'Hello',
    cls: 'text-blue-600' 
  }) 
}} />

// Phone Link
<div dangerouslySetInnerHTML={{ 
  __html: linkTel('+1-555-0123', { cls: 'text-blue-600' }) 
}} />
```

### Date and Time Formatting

```typescript
const { formatDate, relativeTime, time } = useFormatters()

// Format Date
formatDate(new Date()) // "Jan 15, 2024"

// Relative Time
relativeTime(new Date(Date.now() - 3600000)) // "1 hour ago"

// Duration
time(3665) // "01:01:05"
```

### Icon and Attachment Formatting

```tsx
const { icon, iconRounded, attachment } = useFormatters()

// Icon
<div dangerouslySetInnerHTML={{ 
  __html: icon('/img/avatar.jpg', { class: 'w-8 h-8' }) 
}} />

// Rounded Icon
<div dangerouslySetInnerHTML={{ 
  __html: iconRounded('/img/avatar.jpg', { class: 'w-8 h-8' }) 
}} />

// File Attachment
<div dangerouslySetInnerHTML={{ 
  __html: attachment('/files/document.pdf') 
}} />
```

## Set Global Default Formats

Global default formats can be customized with `setDefaultFormats`:

```typescript
import { setDefaultFormats } from '@servicestack/react'

setDefaultFormats({
  locale: null,     // Use Browser's default locale
  assumeUtc: true,
  number: null,     // Use locale Number format
  date: {
    method: "Intl.DateTimeFormat",
    options: "{dateStyle:'medium'}"
  },
  maxFieldLength: 150,
  maxNestedFields: 150,
  maxNestedFieldLength: 150,
})
```

## Register Custom Formatters

Use `setFormatters` to register new formatters for use in `<PreviewFormat/>` components:

```tsx
import { setFormatters } from '@servicestack/react'

// Register a QR Code formatter
function qrcode(content: string) {
  return `<img src="https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(content)}" />`
}

setFormatters({
  qrcode,
})

// Use in PreviewFormat
<PreviewFormat value={url} format={{ method: 'qrcode' }} />
```

### C# DTO Integration

Custom formatters can be used with the `[Format]` attribute in C# DTOs:

```csharp
public class MyDto
{
    [Format("qrcode")]
    public string Code { get; set; }
}
```

## Override Built-in Formatters

`setFormatters` can also override built-in formatting functions:

```typescript
setFormatters({
  currency: (val: number) => `€${val.toFixed(2)}`,
  bytes: (val: number) => `${(val / 1024).toFixed(2)} KB`,
  // ... other formatters
})
```

## Utility Functions

### Truncate Text

```typescript
const { truncate } = useFormatters()

truncate('This is a very long text that needs truncating', 20)
// "This is a very lo..."
```

### Prettify JSON

```typescript
const { indentJson } = useFormatters()

const formatted = indentJson({ name: 'John', age: 30 })
// {
//   "name": "John",
//   "age": 30
// }
```

## See Also

For visual examples of all formatters, see the [Formats](https://react.servicestack.net/gallery/formats) page.

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### useFormatters

```ts
const {
  Formats: typeof Formats
  setDefaultFormats(newFormat: DefaultFormats): void
  getFormatters(): { [k: string]: Function; }
  setFormatters(formatters: { [name: string]: Function; }): void
  formatValue(value: any, format?: FormatInfo | null | undefined, attrs?: any): any
  formatter(format: FormatInfo): Function | null
  dateInputFormat(value: string | Object | Date): string
  currency(val: number, attrs?: any): string
  bytes(val: number, attrs?: any): string
  link(href: string, opt?: { cls?: string | undefined; target?: string | undefined; rel?: string | undefined; } | undefined): string
  linkTel(tel: string, opt?: { cls?: string | undefined; target?: string | undefined; rel?: string | undefined; } | undefined): string
  linkMailTo(email: string, opt?: { subject?: string | undefined; body?: string | undefined; cls?: string | undefined; target?: string | undefined; rel?: string | undefined; } | undefined): string
  icon(url: string, attrs?: any): string
  iconRounded(url: string, attrs?: any): string
  attachment(url: string, attrs?: any): string
  hidden(o: any): string
  time(o: any, attrs?: any): string
  relativeTime(val: string | number | Date, rtf?: RelativeTimeFormat | undefined): string | undefined
  relativeTimeFromDate(d: Date, from?: Date | undefined): string | undefined
  relativeTimeFromMs(elapsedMs: number, rtf?: RelativeTimeFormat | undefined): string | undefined
  enumFlags(value: number, options: any): string
  formatDate(d: string | number | Date, attrs?: any): string
  formatNumber(n: number, attrs?: any): any
  humanifyMs(ms: number): string
  humanifyNumber(n: number): string
  indentJson(o: any, space?: number): string
  prettyJson(o: any): string
  scrub(o: any): any
  truncate(str: string, maxLength: number): string
  apiValueFmt(o: any, format?: FormatInfo | null | undefined, attrs?: any): any
  iconOnError(img: HTMLImageElement, fallbackSrc?: string | undefined): void
} = useFormatters()
```
