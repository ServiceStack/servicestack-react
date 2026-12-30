# Modal Components

## ModalDialog

Use <ModalDialog> component to show any content inside a Modal Dialog:

```tsx
<SecondaryButton onClick={() => setShowDialog(true)}>Show Modal</SecondaryButton>
{showDialog && (
  <ModalDialog onDone={() => setShowDialog(false)}>
    <h3 className="p-8 text-3xl">Hello @servicestack/react!</h3>
  </ModalDialog>
)}
```

## SlideOver

Use <SlideOver> to show contents inside an animated slide over:

```tsx
<SecondaryButton onClick={() => setShowSlide(true)}>Show Slide</SecondaryButton>
{showSlide && (
  <SlideOver 
    title="The Title" 
    onDone={() => setShowSlide(false)} 
    contentClass="relative flex-1"
    subtitle={<>a <b>subtitle</b></>}
  >
    <Alert type="error">Authentication Required</Alert>
    <div className="md:p-4">
      <SecondaryButton>Sign In</SecondaryButton>
    </div>
  </SlideOver>
)}
```

As seen in this example we can use **contentClass** to customize the inner body contents, with all other inner contents displayed in the SlideOver's body.

### Keyboard

`ModalDialog`, `SlideOver` and the dialogs of other components move focus into the dialog, keep `Tab` inside of it, close the top dialog with `Escape` and return focus to where it was.

### Confirm closing

Use `canClose` to keep a dialog open, e.g. to confirm discarding changes when it's closed with `Escape`, its close button or by clicking outside of it:

```tsx
<ModalDialog canClose={() => !hasChanges} onDone={() => setShow(false)}>
```

## SignIn

The <SignIn> Component can be used to create an instant Sign Up form based on the registered Auth Providers that handles Signing In authenticated users into React Apps with the useAuth() APIs:

```tsx
import { useAuth } from '@servicestack/react'

const { user } = useAuth()

{!user ? (
  <SignIn />
) : (
  <h3 className="text-2xl my-4">Hello, {user.displayName}</h3>
)}
```

### Events

Use `onLogin` to run custom logic after successful authentication:

```tsx
<SignIn onLogin={(auth) => {
  console.log('User logged in:', auth)
}} />
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### ModalDialog

```ts
interface ModalDialogProps {
  id?: string  // default: 'ModalDialog'
  className?: string
  modalClass?: string  // default: css.modal.modalClass
  sizeClass?: string  // default: css.modal.sizeClass
  closeButtonClass?: string  // default: "bg-white dark:bg-black cursor-pointer rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:ring-offset-black"
  configureField?: (field:InputProp) => void
  canClose?: () => boolean  // return false to keep the dialog open, e.g. to confirm discarding changes
  children?: ReactNode
  onDone?: () => void
  closeButton?: ReactNode
  bottom?: ReactNode
}
```

### SlideOver

```ts
interface SlideOverProps {
  id?: string  // default: 'SlideOver'
  title?: string
  subtitle?: React.ReactNode
  className?: string
  contentClass?: string  // default: "relative mt-6 flex-1 px-4 sm:px-6"
  children?: ReactNode
  onDone?: () => void
  footer?: ReactNode
}
```

### ModalLookup

```ts
interface ModalLookupProps {
  id?: string  // default: 'ModalLookup'
  refInfo: RefInfo
  skip?: number  // default: 0
  prefs?: ApiPrefs
  selectedColumns?: string[]|string
  allowFiltering?: boolean|null  // default: true
  showPreferences?: boolean|null  // default: true
  showPagingNav?: boolean|null  // default: true
  showPagingInfo?: boolean|null  // default: true
  showResetPreferences?: boolean|null  // default: true
  showFiltersView?: boolean|null  // default: true
  className?: string
  toolbarButtonClass?: string
  canFilter?: (column:string) => boolean
  type?: string|InstanceType<any>|Function
  modelTitle?: string
  newButtonLabel?: string
  configureField?: (field:InputProp) => void
  onDone?: (item:any) => void
}
```

### CloseButton

```ts
interface CloseButtonProps {
  buttonClass?: string  // default: 'bg-white dark:bg-black'
  title?: string  // default: 'Close'
  className?: string
  onClose?: () => void
}
```

### ConfirmDelete

```ts
interface ConfirmDeleteProps {
  children?: React.ReactNode  // default: "Delete"
  className?: string
  onDelete?: () => void
}
```

Other props are added to its HTML element.
