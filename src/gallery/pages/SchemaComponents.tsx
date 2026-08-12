import { useEffect, useMemo, useRef, useState } from 'react'
import { JsonServiceClient } from '@servicestack/client'
import {
  ApiFormSchema,
  AutoQuerySchema,
  JsonSchemaForm,
  JsonView,
  PrimaryButton,
  SecondaryButton,
} from '../../components'
import type { JsonSchema, JsonSchemaFormRef } from '../../components/types'
import { generateTypes, TYPE_LANGUAGES } from '../../components/schema/jsonTypes'
import { ClientContext } from '../../use/context'
import GalleryLayout from '../components/GalleryLayout'
import CodeExample from '../components/CodeExample'
import CodeBlock from '../components/CodeBlock'

const SERVERS = [
  { label: 'Deployed BlazorGallery', value: 'https://blazor-gallery.servicestack.net' },
  { label: 'Local BlazorGallery', value: 'http://localhost:5000' },
]

const initialFormData = {
  Name: 'Launch ServiceStack React',
  Category: 'Release',
  Active: true,
  LaunchDate: '2026-08-12',
  Tags: ['react', 'schema', 'servicestack'],
  Owner: {
    Name: 'Alex Morgan',
    Email: 'alex@example.com',
  },
  Milestones: [
    { Title: 'Component parity', Complete: true },
    { Title: 'Gallery documentation', Complete: false },
  ],
  Settings: {
    environment: 'production',
    region: 'au-west',
  },
}

const formSchema: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'Launch plan',
  description: 'A local schema showcasing nested objects, arrays, enums, validation, and dictionary values.',
  type: 'object',
  required: ['Name', 'Category', 'Owner'],
  properties: {
    Name: {
      title: 'Plan name',
      type: 'string',
      minLength: 3,
      description: 'A descriptive name for this launch.',
    },
    Category: {
      type: 'string',
      enum: ['Release', 'Migration', 'Campaign'],
      'x-enumNames': ['Product release', 'Platform migration', 'Marketing campaign'],
    },
    Active: { type: 'boolean', title: 'Active plan' },
    LaunchDate: { type: 'string', format: 'date', title: 'Launch date' },
    Tags: {
      type: 'array',
      title: 'Tags',
      uniqueItems: true,
      items: { type: 'string' },
    },
    Owner: {
      type: 'object',
      title: 'Owner',
      required: ['Name', 'Email'],
      properties: {
        Name: { type: 'string', minLength: 2 },
        Email: { type: 'string', format: 'email' },
      },
    },
    Milestones: {
      type: 'array',
      title: 'Milestones',
      minItems: 1,
      items: {
        type: 'object',
        properties: {
          Title: { type: 'string', minLength: 2 },
          Complete: { type: 'boolean' },
        },
        required: ['Title'],
      },
    },
    Settings: {
      type: 'object',
      title: 'Settings dictionary',
      description: 'Add arbitrary string key/value settings.',
      additionalProperties: { type: 'string' },
    },
  },
}

const helloInitial = { Name: 'React' }

function absoluteSchemaIds<T>(value: T, baseUrl: string): T {
  if (Array.isArray(value)) return value.map(x => absoluteSchemaIds(x, baseUrl)) as T
  if (!value || typeof value !== 'object') return value

  return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, child]) => [
    key,
    key === '$id' && typeof child === 'string' && child.startsWith('/')
      ? new URL(child, baseUrl).href
      : absoluteSchemaIds(child, baseUrl),
  ])) as T
}

function useServerSchemas(baseUrl: string) {
  const [state, setState] = useState<{
    booking?: JsonSchema
    hello?: JsonSchema
    error?: string
    loading: boolean
  }>({ loading: true })

  useEffect(() => {
    const controller = new AbortController()
    setState({ loading: true })

    Promise.all([
      fetch(`${baseUrl}/auto/Booking.json`, { signal: controller.signal, credentials: 'include' }),
      fetch(`${baseUrl}/schema/Hello.json`, { signal: controller.signal, credentials: 'include' }),
    ])
      .then(async responses => {
        const failed = responses.find(x => !x.ok)
        if (failed) throw new Error(`${failed.status} ${failed.statusText}`)
        const [booking, hello] = await Promise.all(responses.map(x => x.json()))
        setState({
          booking: absoluteSchemaIds(booking, baseUrl),
          hello: absoluteSchemaIds(hello, baseUrl),
          loading: false,
        })
      })
      .catch(error => {
        if (error.name !== 'AbortError') {
          setState({ loading: false, error: error.message ?? String(error) })
        }
      })

    return () => controller.abort()
  }, [baseUrl])

  return state
}

function ServerPicker({ value, onChange, loading, error }: {
  value: string
  onChange: (value: string) => void
  loading: boolean
  error?: string
}) {
  return (
    <div className="not-prose mb-10 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/60 sm:flex sm:items-center sm:justify-between sm:gap-5">
      <div>
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${loading ? 'animate-pulse bg-amber-400' : error ? 'bg-red-500' : 'bg-emerald-500'}`} />
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">Live schema server</h2>
        </div>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {loading ? 'Loading JSON Schemas…' : error ? `Unavailable: ${error}` : 'Connected - examples below use live schemas and data.'}
        </p>
      </div>
      <select
        aria-label="Schema server"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="mt-3 block w-full rounded-md border-gray-300 bg-white text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 sm:mt-0 sm:w-auto"
      >
        {SERVERS.map(server => <option key={server.value} value={server.value}>{server.label}</option>)}
      </select>
    </div>
  )
}

function LiveApiResult({ result, requestText, curl }: { result: any; requestText: string; curl: string }) {
  return (
    <div className="mt-6 grid gap-4 xl:grid-cols-2">
      <div className="min-w-0 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-950">
        <h3 className="mb-2 text-sm font-semibold text-gray-900 dark:text-gray-100">Request preview</h3>
        <pre className="overflow-x-auto whitespace-pre-wrap text-xs text-gray-700 dark:text-gray-300">{requestText}</pre>
        <details className="mt-3">
          <summary className="cursor-pointer text-xs font-medium text-indigo-600 dark:text-indigo-400">cURL</summary>
          <pre className="mt-2 overflow-x-auto whitespace-pre-wrap text-xs text-gray-600 dark:text-gray-400">{curl}</pre>
        </details>
      </div>
      <div className="min-w-0 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-950">
        <h3 className="mb-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
          {result ? `Response · ${result.status} · ${result.ms} ms · ${result.size}` : 'Response'}
        </h3>
        {result
          ? <div className="overflow-x-auto text-sm"><JsonView value={result.json ?? result.text} /></div>
          : <p className="text-sm text-gray-500 dark:text-gray-400">Execute the request to render its response with JsonView.</p>}
      </div>
    </div>
  )
}

function SchemaComponentsContent() {
  const [baseUrl, setBaseUrl] = useState(SERVERS[0].value)
  const { booking, hello, loading, error } = useServerSchemas(baseUrl)
  const client = useMemo(() => new JsonServiceClient(baseUrl), [baseUrl])
  const [formData, setFormData] = useState<any>(initialFormData)
  const [validationMessage, setValidationMessage] = useState('')
  const formRef = useRef<JsonSchemaFormRef>(null)
  const [language, setLanguage] = useState('typescript')
  const generated = useMemo(() => (generateTypes as any)({
    name: 'launch-plan.json',
    schema: formSchema,
    json: formData,
    language,
  }), [formData, language])

  function validate() {
    const status = formRef.current?.validate()
    setValidationMessage(status ? status.message : 'Schema validation passed')
  }

  function reset() {
    setFormData(structuredClone(initialFormData))
    formRef.current?.reset()
    setValidationMessage('Form reset')
  }

  return (
    <ClientContext.Provider value={client}>
      <GalleryLayout title="JSON Schema Components">
        <div className="prose dark:prose-invert max-w-none mb-6">
          <p>
            The elegance of this schema-driven approach is that you can render complete UIs directly from API schemas. There is no need to load the full ServiceStack metadata document or build a bespoke screen for every operation:
          </p>
          <ul>
            <li>Fetch <code>{'/schema/{Request}.json'}</code> and pass it to <a href="#apiformschema">ApiFormSchema</a> to render a complete form for <strong>any API</strong>.</li>
            <li>Fetch <code>{'/auto/{DataModel}.json'}</code> for an <a href="https://docs.servicestack.net/autoquery/rdbms">AutoQuery API</a> and pass it to <a href="#autoqueryschema">AutoQuerySchema</a> to deliver an <strong>entire CRUD UI</strong> with querying, filtering, sorting, paging, and Create, Edit, and Delete forms.</li>
          </ul>
          <p>The components below demonstrate both approaches, together with recursive JSON Schema forms, readable responses, and generated types.</p>
        </div>

        <ServerPicker value={baseUrl} onChange={setBaseUrl} loading={loading} error={error} />

        <div id="autoqueryschema" className="scroll-mt-20">
          <CodeExample
            title="Live AutoQuery Schema"
            description="AutoQuerySchema turns the server's /auto/Booking.json document into a filterable, sortable, pageable data browser. Query state is synchronized with the URL."
            code={`const schema = await fetch('${baseUrl}/auto/Booking.json').then(r => r.json())

<AutoQuerySchema schema={schema} take={5} />`}
          >
            {booking
              ? <AutoQuerySchema key={baseUrl} schema={booking} client={client} take={5} />
              : <div className="py-12 text-center text-sm text-gray-500">{error ? 'Select an available server to load the grid.' : 'Loading Booking schema…'}</div>}
          </CodeExample>
        </div>

        <div id="apiformschema" className="scroll-mt-20">
          <CodeExample
            title="Live API Form and JsonView"
            description="ApiFormSchema maps an API schema to inputs and exposes request/response state through a render prop. JsonView then renders the live response using semantic markup."
            code={`const schema = await fetch('${baseUrl}/schema/Hello.json').then(r => r.json())

<ApiFormSchema schema={schema} value={{ Name: 'React' }}>
  {({ result, requestText, curl }) => (
    <JsonView value={result?.json} />
  )}
</ApiFormSchema>`}
          >
            {hello
              ? <ApiFormSchema key={baseUrl} schema={hello} client={client} value={helloInitial}>
                  {({ result, requestText, curl }) => <LiveApiResult result={result} requestText={requestText} curl={curl} />}
                </ApiFormSchema>
              : <div className="py-12 text-center text-sm text-gray-500">{error ? 'Select an available server to load the API form.' : 'Loading Hello schema…'}</div>}
          </CodeExample>
        </div>

        <CodeExample
          title="Recursive JsonSchemaForm"
          description="The same form renderer handles validation, nested objects, editable arrays, enum choices, and arbitrary dictionary properties."
          code={`<JsonSchemaForm
  ref={formRef}
  schema={formSchema}
  value={data}
  validateOn="change"
  onChange={setData}
/>`}
        >
          <div className="grid gap-6 2xl:grid-cols-[minmax(0,3fr)_minmax(280px,2fr)]">
            <div className="min-w-0">
              <JsonSchemaForm
                ref={formRef}
                schema={formSchema}
                value={formData}
                validateOn="change"
                onChange={setFormData}
              />
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <PrimaryButton type="button" onClick={validate}>Validate</PrimaryButton>
                <SecondaryButton type="button" onClick={reset}>Reset example</SecondaryButton>
                {validationMessage && <span className="text-sm text-gray-500 dark:text-gray-400">{validationMessage}</span>}
              </div>
            </div>
            <div className="min-w-0 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-950">
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">Live model</h3>
              <div className="overflow-x-auto text-sm"><JsonView value={formData} /></div>
            </div>
          </div>
        </CodeExample>

        <section className="mb-12">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="mb-2 text-2xl font-bold text-gray-900 dark:text-gray-100">Generate typed models</h2>
              <p className="m-0 text-lg text-gray-600 dark:text-gray-400">
                Generate C#, Python, TypeScript, or JavaScript models from the same JSON Schema and example data.
              </p>
            </div>
            <label className="not-prose text-sm font-medium text-gray-700 dark:text-gray-300">
              Language
              <select
                value={language}
                onChange={e => setLanguage(e.target.value)}
                className="ml-3 rounded-md border-gray-300 bg-white text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
              >
                {TYPE_LANGUAGES.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}
              </select>
            </label>
          </div>
          <CodeBlock code={generated.content} language={language === 'csharp' ? 'csharp' : language} />
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Generated file: <code>{generated.path}</code></p>
        </section>

        <div className="prose dark:prose-invert max-w-none">
          <h2>Schema endpoints</h2>
          <p>
            ServiceStack serves individual request schemas from <code>/schema/RequestDto.json</code> and complete AutoQuery model envelopes from <code>/auto/Model.json</code>. These compact endpoints let schema-driven pages load only what they use.
          </p>
        </div>
      </GalleryLayout>
    </ClientContext.Provider>
  )
}

export default function SchemaComponentsPage() {
  return <SchemaComponentsContent />
}
