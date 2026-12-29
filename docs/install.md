# Installation

## Starting Project Templates

The fastest way to get started is to use one of our pre-configured project templates. These templates come with ServiceStack and `@servicestack/react` already configured with best practices, authentication, and example components to help you hit the ground running.

## NPM Installation

**@servicestack/react** can be added to existing React Apps by installing via npm:

```bash
npm install @servicestack/react
```

Where it will also install its **react** and **@servicestack/client** dependencies.

## Setup

Then register the `@servicestack/react` component library with your React app:

```tsx
import { JsonServiceClient } from "@servicestack/client"
import { ClientContext } from "@servicestack/react"

const client = new JsonServiceClient()

function App() {
  return (
    <ClientContext.Provider value={client}>
      {/* Your app components */}
    </ClientContext.Provider>
  )
}
```

## API Configuration

The **client** instance is used by API-enabled components to call your APIs. Configure the base URL for your ServiceStack backend:

```typescript
const client = new JsonServiceClient('https://api.example.com')
```

## TypeScript DTOs

Generate TypeScript DTOs from your ServiceStack services to get full type safety:

```bash
# Add TypeScript reference to your ServiceStack instance
npx @servicestack/cli add https://api.example.com

# Update DTOs when your services change
npx @servicestack/cli update
```

## Tailwind CSS

The component library uses Tailwind CSS for styling. Make sure you have Tailwind CSS configured in your project:

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Configure your `tailwind.config.js` to include the component library:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@servicestack/react/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

## Dark Mode Support

All components support dark mode out of the box. Enable dark mode in your Tailwind config:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // or 'media'
  // ... rest of config
}
```

## Quick Start Example

Here's a complete example to get you started:

```tsx
import React from 'react'
import { JsonServiceClient } from '@servicestack/client'
import { ClientContext, AutoQueryGrid } from '@servicestack/react'

const client = new JsonServiceClient('https://blazor-gallery.web-templates.io')

function App() {
  return (
    <ClientContext.Provider value={client}>
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">My App</h1>
        <AutoQueryGrid type="QueryBookings" />
      </div>
    </ClientContext.Provider>
  )
}

export default App
```

## Next Steps

Explore the component gallery to see all available components and their usage:

- [AutoQueryGrid](https://react.servicestack.net/gallery/autoquerygrid) - Queryable data grids with CRUD operations
- [Auto Forms](https://react.servicestack.net/gallery/autoform) - Automatic form generation from DTOs
- [Form Inputs](https://react.servicestack.net/gallery/form-inputs) - Rich form input components
- [useClient](https://react.servicestack.net/gallery/use-client) - API client hook
- [useMetadata](https://react.servicestack.net/gallery/use-metadata) - Metadata utilities
