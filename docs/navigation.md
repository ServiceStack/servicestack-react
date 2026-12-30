# Navigation Components

## Tabs

The Tabs component lets you switch between different React components from an object component dictionary where the Key is used for the Tab's label and URL param and the Value component for the tab body:

```tsx
const tabs = {
  'A': TabA,
  'B': TabB,
  'C': TabC
}

<Tabs tabs={tabs} label={(tab) => `${tab} Tab Label`} />
```

### Tabs Properties

Use a different `id` and `param` for each `Tabs` in a page. `ArrowLeft` and `ArrowRight` change tabs from the keyboard.

## Breadcrumbs

Breadcrumb navigation component:

```tsx
<Breadcrumbs homeHref="/gallery">
  <Breadcrumb href="/gallery">gallery</Breadcrumb>
  <Breadcrumb>Navigation Examples</Breadcrumb>
</Breadcrumbs>
```

## NavList

Use NavList for rendering a vertical navigation list with Icons:

```tsx
<NavList title="Explore React Tailwind Components">
  <NavListItem 
    title="DataGrid" 
    href="/gallery/datagrid" 
    iconSvg={Icons.DataGrid}
  >
    DataGrid Component Examples for rendering tabular data
  </NavListItem>
  <NavListItem 
    title="AutoQuery Grid" 
    href="/gallery/autoquerygrid" 
    iconSvg={Icons.AutoQueryGrid}
  >
    Instant customizable UIs for calling AutoQuery CRUD APIs
  </NavListItem>
</NavList>
```

## Link Buttons

Using href with Button components will style hyper links to behave like buttons:

```tsx
<PrimaryButton href="https://docs.servicestack.net/vue/" className="mr-2">
  Vue Component Gallery
</PrimaryButton>

<SecondaryButton href="/gallery">
  React Component Docs
</SecondaryButton>
```

## PrimaryButton Colors

PrimaryButton can use color to render it in different colors:

```tsx
<PrimaryButton>Default</PrimaryButton>
<PrimaryButton color="blue">Blue</PrimaryButton>
<PrimaryButton color="purple">Purple</PrimaryButton>
<PrimaryButton color="red">Red</PrimaryButton>
<PrimaryButton color="green">Green</PrimaryButton>
<PrimaryButton color="sky">Sky</PrimaryButton>
<PrimaryButton color="cyan">Cyan</PrimaryButton>
<PrimaryButton color="indigo">Indigo</PrimaryButton>
```

## TextLink

Tailwind styled hyperlinks:

```tsx
<TextLink href="/gallery" className="text-xl">
  docs.servicestack.net/react
</TextLink>
```

## TextLink Colors

TextLink can also use color to render it in different colors:

```tsx
<TextLink onClick={() => say('Hi!')} title="Greetings">
  Default <b>Link</b>
</TextLink>
<TextLink color="purple" href="https://google.com" target="_blank" title="Google Link">
  Purple <b>Link</b>
</TextLink>
<TextLink color="red" href="https://google.com" target="_blank" title="Google Link">
  Red <b>Link</b>
</TextLink>
<TextLink color="green" href="https://google.com" target="_blank" title="Google Link">
  Green <b>Link</b>
</TextLink>
<TextLink color="sky" href="https://google.com" target="_blank" title="Google Link">
  Sky <b>Link</b>
</TextLink>
<TextLink color="cyan" href="https://google.com" target="_blank" title="Google Link">
  Cyan <b>Link</b>
</TextLink>
<TextLink color="indigo" href="https://google.com" target="_blank" title="Google Link">
  Indigo <b>Link</b>
</TextLink>
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### Tabs

```ts
interface TabsProps {
  tabs: {[name:string]:React.ComponentType }
  id?: string  // default: 'tabs'
  param?: string  // default: 'tab'
  label?: (tab:string) => string
  selected?: string
  className?: string
  tabClass?: string  // default: ''
  bodyClass?: string  // default: 'p-4'
  url?: boolean  // default: true
  clearQuery?: boolean  // default: false
}
```

### Breadcrumbs

```ts
interface BreadcrumbsProps {
  homeHref?: string  // default: "/"
  homeLabel?: string  // default: "Home"
  className?: string
  children?: ReactNode
}
```

### Breadcrumb

```ts
interface BreadcrumbProps {
  href?: string
  title?: string
  className?: string
  children?: ReactNode
}
```

### NavList

```ts
interface NavListProps {
  title?: string
  className?: string
  children?: ReactNode
}
```

### NavListItem

```ts
interface NavListItemProps {
  title: string
  href: string
  icon?: ImageInfo
  iconSvg?: string
  iconSrc?: string
  iconAlt?: string
  className?: string
  children?: React.ReactNode
}
```

### TextLink

```ts
interface TextLinkProps {
  color?: "blue" | "purple" | "red" | "green" | "sky" | "cyan" | "indigo"  // default: 'blue'
  children?: ReactNode
}
```

Other props are added to its HTML element.

### PrimaryButton

```ts
interface PrimaryButtonProps {
  type?: "submit" | "button" | "reset"  // default: 'submit'
  href?: string
  color?: "blue" | "purple" | "red" | "green" | "sky" | "cyan" | "indigo"  // default: 'indigo'
  onClick?: () => void
  children?: ReactNode
  className?: string
  disabled?: boolean
}
```

### SecondaryButton

```ts
interface SecondaryButtonProps {
  type?: "submit" | "button" | "reset"  // default: 'button'
  href?: string
  onClick?: () => void
  children?: ReactNode
  className?: string
  disabled?: boolean
}
```

### OutlineButton

```ts
interface OutlineButtonProps {
  type?: "submit" | "button" | "reset"  // default: 'submit'
  href?: string
  onClick?: () => void
  children?: ReactNode
  className?: string
  disabled?: boolean
}
```

### SidebarLayout

```ts
interface SidebarLayoutProps {
  className?: string
  children?: ReactNode
  mobileTitlebar?: ReactNode
}
```

Available from its `ref`:

```ts
interface SidebarLayoutRef {
  show: void
  hide: void
  toggle: void
}
```
