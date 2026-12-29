# useConfig Hook

`useConfig()` is used to maintain global configuration that's used throughout the React Component Library.

## Available Functions

```typescript
import { useConfig } from "@servicestack/react"

const {
  config,                   // Resolve configuration
  setConfig,                // Set global configuration
  assetsPathResolver,       // Resolve Absolute URL to use for relative paths
  fallbackPathResolver,     // Resolve fallback URL to use if primary URL fails
  autoQueryGridDefaults,    // Resolve AutoQueryGrid default configuration
  setAutoQueryGridDefaults, // Set AutoQueryGrid default configuration
} = useConfig()
```

The asset and fallback URL resolvers are useful when hosting assets on a separate CDN from the hosted website.

## Default Configuration

```typescript
import { setConfig } from "@servicestack/react"

setConfig({
  redirectSignIn: '/signin',
  assetsPathResolver: src => src,
  fallbackPathResolver: src => src,
})
```

## AutoQueryGrid Defaults

Use `setAutoQueryGridDefaults` to change the default configuration for all  [AutoQueryGrid](https://react.servicestack.net/gallery/autoquerygrid) components:

```typescript
import { setAutoQueryGridDefaults } from "@servicestack/react"

setAutoQueryGridDefaults({
  deny: [],
  hide: [],
  toolbarButtonClass: undefined,
  tableStyle: "stripedRows",
  take: 25,
  maxFieldLength: 150,
})
```

### Available Options

```typescript
type AutoQueryGridDefaults = {
  deny?: GridAllowOptions[]
  hide?: GridShowOptions[]
  toolbarButtonClass?: string
  tableStyle?: TableStyleOptions
  take?: number
  maxFieldLength?: number
}

type GridAllowOptions = 
  | "filtering" 
  | "queryString" 
  | "queryFilters"

type GridShowOptions = 
  | "toolbar" 
  | "preferences" 
  | "pagingNav" 
  | "pagingInfo" 
  | "downloadCsv" 
  | "refresh" 
  | "copyApiUrl" 
  | "resetPreferences" 
  | "filtersView" 
  | "newItem"

type TableStyleOptions = 
  | "stripedRows" 
  | "whiteBackground" 
  | "verticalLines" 
  | "fullWidth"
```

## Usage Examples

### Custom Asset Path Resolver

```typescript
import { setConfig } from "@servicestack/react"

// Host assets on a CDN
setConfig({
  assetsPathResolver: (src) => {
    if (src.startsWith('http')) return src
    return `https://cdn.example.com${src}`
  }
})
```

### Fallback Path Resolver

```typescript
import { setConfig } from "@servicestack/react"

// Provide fallback for broken images
setConfig({
  fallbackPathResolver: (src) => {
    return '/images/placeholder.png'
  }
})
```

### Custom Sign-In Redirect

```typescript
import { setConfig } from "@servicestack/react"

setConfig({
  redirectSignIn: '/auth/login'
})
```

### Global AutoQueryGrid Configuration

```typescript
import { setAutoQueryGridDefaults } from "@servicestack/react"

// Hide toolbar and set default page size
setAutoQueryGridDefaults({
  hide: ['toolbar'],
  take: 50,
  tableStyle: 'verticalLines',
  maxFieldLength: 200,
})
```

### Disable Features Globally

```typescript
import { setAutoQueryGridDefaults } from "@servicestack/react"

// Disable filtering and query string features
setAutoQueryGridDefaults({
  deny: ['filtering', 'queryString'],
  hide: ['downloadCsv', 'copyApiUrl'],
})
```

## TypeScript Definition

```typescript
interface UiConfig {
  redirectSignIn?: string
  assetsPathResolver?: (src: string) => string
  fallbackPathResolver?: (src: string) => string
}

/** Resolve configuration */
const config: UiConfig

/** Set global configuration */
function setConfig(config: UiConfig): void;

/** Resolve Absolute URL to use for relative paths */
function assetsPathResolver(src?: string): string | undefined;

/** Resolve fallback URL to use if primary URL fails */
function fallbackPathResolver(src?: string): string | undefined;

/** Resolve AutoQueryGrid default configuration */
function autoQueryGridDefaults(): AutoQueryGridDefaults;

/** Set AutoQueryGrid default configuration */
function setAutoQueryGridDefaults(defaults: AutoQueryGridDefaults): void;
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### useConfig

Manage Global Configuration for Component Library

```ts
const {
  config: UiConfig
  setConfig(config: UiConfig): void
  events: { subscribe: (type: string, callback: Function) => { unsubscribe: () => void; }; publish: (eventType: string, arg: any) => void; }
  autoQueryGridDefaults: AutoQueryGridDefaults
  setAutoQueryGridDefaults(config: AutoQueryGridDefaults): void
  assetsPathResolver(src?: string | undefined): string | undefined
  fallbackPathResolver(src?: string | undefined): string | undefined
  registerInterceptor(key: string, callback: (key: string, value: any) => void): void
  registerComponent(name: string, component: ComponentType): void
  registerComponents(components: { [name: string]: ComponentType; }): void
  setLinkComponent(component: any): void
} = useConfig()
```

### setConfig

Set global configuration

```ts
setConfig(config: UiConfig): void
```

### setAutoQueryGridDefaults

```ts
setAutoQueryGridDefaults(config: AutoQueryGridDefaults): void
```

### registerComponent

Register a custom component that can be used by DynamicInput and AutoForm

```ts
registerComponent(name: string, component: ComponentType): void
```

### registerComponents

Register multiple custom components at once

```ts
registerComponents(components: { [name: string]: ComponentType; }): void
```

### setLinkComponent

Set a custom Link component for navigation For React Router: setLinkComponent(Link) from 'react-router-dom' For Next.js: setLinkComponent(Link) from 'next/link'

```ts
setLinkComponent(component: any): void
```
