# Format Examples

Useful for rendering Table Cell data into different customizable formats:

## Currency

```tsx
<PreviewFormat value={50} format={Formats.currency} />
```

## Bytes

```tsx
<PreviewFormat value={10000000} format={Formats.bytes} />
```

## Icon

```tsx
<PreviewFormat value="/pages/vue/1.jpg" format={Formats.icon} />
```

## Icon Rounded

```tsx
<PreviewFormat value="/pages/vue/1.jpg" format={Formats.iconRounded} />
```

## Icon with custom class

```tsx
<PreviewFormat value="/pages/vue/1.jpg" format={Formats.icon} className="w-40 h-40 rounded-full" />
```

## Attachment (Image)

```tsx
<PreviewFormat value="/pages/vue/1.jpg" format={Formats.attachment} />
```

## Attachment (Document)

```tsx
<PreviewFormat value="/content/hosting.md" format={Formats.attachment} />
```

## Attachment (Document) with classes

```tsx
<PreviewFormat
  value="/content/hosting.md"
  format={Formats.attachment}
  className="text-xl text-indigo-700 font-semibold"
  iconClass="w-8 h-8"
/>
```

## Link

```tsx
<PreviewFormat value="https://servicestack.net/react" format={Formats.link} />
```

## Link with class

```tsx
<PreviewFormat value="https://servicestack.net/react" format={Formats.link} className="text-xl text-blue-600" />
```

## Link Email

```tsx
<PreviewFormat value="user@email.com" format={Formats.linkMailTo} />
```

## Link Phone

```tsx
<PreviewFormat value="555 123 4567" format={Formats.linkTel} />
```

## Using Formatters

Your App and custom templates can also utilize @servicestack/react's built-in formatting functions from:

```typescript
import { useFormatters } from '@servicestack/react'

const {
  Formats,             // Available format methods to use in <PreviewFormat />
  formatValue,         // Format any value or object graph
  currency,            // Format number as Currency
  bytes,               // Format number in human readable disk size
  link,                // Format URL as <a> link
  linkTel,             // Format Phone Number as <a> tel: link
  linkMailTo,          // Format email as <a> mailto: link
  icon,                // Format Image URL as an Icon
  iconRounded,         // Format Image URL as a full rounded Icon
  attachment,          // Format File attachment URL as an Attachment
  hidden,              // Format as empty string
  time,                // Format duration in time format
  relativeTime,        // Format Date as Relative Time from now
  relativeTimeFromMs,  // Format time in ms as Relative Time from now
  formatDate,          // Format as Date
  formatNumber,        // Format as Number
} = useFormatters()
```

Many of these formatting functions return rich HTML markup which will need to be rendered using React's `dangerouslySetInnerHTML`:

```tsx
<span dangerouslySetInnerHTML={{ __html: formatValue(value) }} />
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### PreviewFormat

```ts
interface PreviewFormatProps {
  value: any
  format?: FormatInfo
  includeIcon?: boolean  // default: true
  includeCount?: boolean  // default: true
  maxFieldLength?: number  // default: 150
  maxNestedFields?: number  // default: 2
  maxNestedFieldLength?: number  // default: 30
  className?: string
  iconClass?: string  // for the icon of attachments
}
```

### CellFormat

```ts
interface CellFormatProps {
  type: MetadataType
  propType: MetadataPropertyType
  value: Object
}
```

### HtmlFormat

```ts
interface HtmlFormatProps {
  value?: any
  depth?: number  // default: 0
  fieldAttrs?: (k:string) => any
  classes?: (type:'object'|'array',tag:'div'|'table'|'thead'|'th'|'tr'|'td',depth:number,cls:string,index?:number) => string  // default: (type: 'object' | 'array', tag: 'div' | 'table' | 'thead' | 'th' | 'tr' | 'td', depth: number, cls: string, index?: number) => { return cls }
}
```

### MarkupFormat

```ts
interface MarkupFormatProps {
  value: any
  imageClass?: string  // default: 'w-8 h-8'
}
```

### MarkupModel

```ts
interface MarkupModelProps {
  value: any
  imageClass?: string
  tableClass?: string
  basicTrClass?: string
  basicThClass?: string
  basicTdClass?: string
  complexTitleTrClass?: string
  complexTitleTdClass?: string
  complexBodyTrClass?: string
  complexBodyTdClass?: string
}
```

### Icon

```ts
interface IconProps {
  image?: ImageInfo
  svg?: string
  src?: string
  alt?: string
  type?: string
  className?: string
}
```
