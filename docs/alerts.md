# Alert Components

## Alert

Show basic alert message:

```tsx
<Alert>Default <b>Message</b></Alert>
<Alert type="info">Information <b>Message</b></Alert>
<Alert type="success">Success <b>Message</b></Alert>
<Alert type="warn">Warning <b>Message</b></Alert>
<Alert type="error">Error <b>Message</b></Alert>
```

Show alert message from dynamic HTML string:

```tsx
<Alert dangerouslySetInnerHTML={{ __html: message }} />

const message = "Requires <b>Employee</b> Role"
```

## Alert Success

Show success alert message:

```tsx
<AlertSuccess>Order was received</AlertSuccess>
```

## Error Summary

Show failed Summary API Error Message:

```tsx
<ErrorSummary status={{ message:'Requires Employee Role' }} />
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### Alert

```ts
interface AlertProps {
  type?: "warn" | "info" | "error" | "success"  // default: "warn"
  hideIcon?: boolean
  className?: string
  children?: ReactNode
}
```

### AlertSuccess

```ts
interface AlertSuccessProps {
  message?: string
  className?: string
  children?: React.ReactNode
}
```

### ErrorSummary

```ts
interface ErrorSummaryProps {
  status?: ResponseStatus|undefined
  except?: string | string[]
  className?: string
}
```

### Loading

```ts
interface LoadingProps {
  imageClass?: string  // default: "w-6 h-6"
  className?: string
  children?: ReactNode
}
```

### FormLoading

```ts
interface FormLoadingProps {
  icon?: boolean  // default: true
  text?: string  // default: "loading..."
  className?: string
}
```
