# Other Components

### SettingsIcons

```ts
interface SettingsIconsProps {
  column: Column
  isOpen: boolean
}
```

### FilterViews

```ts
interface FilterViewsProps {
  definitions: AutoQueryConvention[]
  columns: Column[]
  className?: string
  onDone?: () => void
  onChange?: (column: Column) => void
}
```

### FilterColumn

```ts
interface FilterColumnProps {
  definitions: AutoQueryConvention[]
  column: Column
  topLeft: { x:number, y:number }
  onDone?: () => void
  onSave?: (settings:ColumnSettings) => void
}
```

### QueryPrefs

```ts
interface QueryPrefsProps {
  id?: string  // default: 'QueryPrefs'
  columns: MetadataPropertyType[]
  prefs: ApiPrefs
  maxLimit?: number
  onDone?: () => void
  onSave?: (prefs:ApiPrefs) => void
}
```

### DarkModeToggle

```ts
interface DarkModeToggleProps {
  className?: string
}
```

### ApiKeyDialog

```ts
interface ApiKeyDialogProps {
  title?: string
  client?: any
  onDone?: () => void
  onSave?: (key:string) => void
}
```
