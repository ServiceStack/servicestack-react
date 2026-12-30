import { fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { textInputValue } from '../../src/use/utils'
import { AutoQuerySchema } from '../../src/index'
import { buildRequest } from '../../src/components/schema/AutoQuerySchema'

const props = {
    Id: { type: 'integer' }, Name: { type: 'string' }, Stock: { type: 'integer', title: 'In Stock' }, Notes: { type: 'string' },
}
const api = (name: string, operation: string, method: string, auth?: any) =>
    ({ $id: `/api/${name}`, request: name, title: name, operation, method, properties: props, ...(auth ? { auth } : {}) })
const auto = () => ({
    name: 'Item', title: 'Item', primaryKey: 'Id', model: { type: 'object', properties: props },
    query: api('QueryItems', 'Query', 'GET'), create: api('CreateItem', 'Create', 'POST'),
    update: api('UpdateItem', 'Patch', 'PATCH'), delete: api('DeleteItem', 'Delete', 'DELETE'),
})
const schemas: Record<string, any> = {
    QueryMyItems: api('QueryMyItems', 'Query', 'GET'),
    UpdateItem: api('UpdateItem', 'Patch', 'PATCH'),
    CreateItem: api('CreateItem', 'Create', 'POST', { requiresAuth: true, requiredRoles: ['Manager'] }),
    Hello: { $id: '/api/Hello', request: 'Hello', method: 'GET', properties: {} },
}

let requests: { url: string, method: string, body: any }[] = []
let autoResponse: () => Response
let failWith: any = null
const json = (o: any, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } })

beforeEach(() => {
    requests = []
    failWith = null
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) })
    history.replaceState(null, '', location.pathname)
    autoResponse = () => json(auto())
    vi.stubGlobal('fetch', async (url: string, init: any = {}) => {
        requests.push({ url: String(url), method: init.method ?? 'GET', body: init.body ? JSON.parse(init.body) : null })
        if (url.startsWith('/auto/')) return autoResponse()
        if (url.startsWith('/schema/')) return json(schemas[url.slice('/schema/'.length, -'.json'.length)])
        if (url.startsWith('/api/Query')) return json({ total: 1, results: [{ id: 1, name: 'First', stock: 5, notes: 'Private' }] })
        if (failWith) return json({ responseStatus: failWith }, 400)
        return json({ id: '1' })
    })
})
afterEach(() => { vi.unstubAllGlobals() })

const headers = (el: Element) => Array.from(el.querySelectorAll('thead td')).map(x => x.textContent!.replace(/[^\w# ]/g, '').trim())
const cells = (el: Element) => Array.from(el.querySelectorAll('tbody td')).map(x => x.textContent!.trim())
const calls = (path: string) => requests.filter(x => x.url.startsWith(path))

test('loads the schema of a Data Model', async () => {
    const el = mount({ type: 'Item' })
    await vi.waitFor(() => expect(cells(el)).toEqual(['1', 'First', '5', 'Private']))
    expect(calls('/auto/').map(x => x.url)).toEqual(['/auto/Item.json'])
    expect(calls('/api/QueryItems').length).toBe(1)
    expect(el.textContent).toContain('New')
})

test('links to its results in CSV and JSON', async () => {
    const writeText = vi.fn()
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    history.replaceState(null, '', '?NameContains=a%26b&orderBy=-Name&skip=25')
    const el = mount({ type: 'Item' })
    await vi.waitFor(() => expect(cells(el)).toContain('First'))
    const csv = new URL(el.querySelector<HTMLAnchorElement>('[title="Download CSV"]')!.href)
    expect(csv.pathname).toBe('/api/QueryItems')
    // all matching rows, not only the current page
    expect(Object.fromEntries(csv.searchParams)).toEqual({ NameContains: 'a&b', orderBy: '-Name', format: 'csv' })
    fireEvent.click(el.querySelector<HTMLElement>('[title="Copy API URL"]')!)
    const url = new URL(writeText.mock.calls[0][0])
    expect(Object.fromEntries(url.searchParams)).toEqual({ NameContains: 'a&b', orderBy: '-Name', skip: '25', take: '25', include: 'total' })
})

test('can hide the CSV and Copy URL buttons', async () => {
    const el = mount({ type: 'Item', hide: 'downloadCsv,copyApiUrl' })
    await vi.waitFor(() => expect(cells(el)).toContain('First'))
    expect(el.querySelector('[title="Download CSV"]')).toBeNull()
    expect(el.querySelector('[title="Copy API URL"]')).toBeNull()
})

test('shows why a schema could not be loaded', async () => {
    autoResponse = () => json({ responseStatus: { errorCode: 'Forbidden', message: 'No access to Item' } }, 403)
    const el = mount({ type: 'Item' })
    await vi.waitFor(() => expect(el.textContent).toContain('No access to Item'))
    expect(calls('/api/').length).toBe(0)
})

test('only uses the named APIs', async () => {
    const el = mount({ id: 'MyItems', apis: 'QueryMyItems, CreateItem' })
    await vi.waitFor(() => expect(cells(el)).toContain('First'))
    expect(calls('/api/').map(x => x.url.split('?')[0])).toEqual(['/api/QueryMyItems'])
    expect(el.textContent).not.toContain('New')  // needs the Manager role
    expect(el.querySelector('tbody tr')!.className).not.toContain('cursor-pointer')
})

test('does not use APIs that are not AutoQuery', async () => {
    const el = mount({ apis: ['QueryMyItems', 'Hello'] })
    await vi.waitFor(() => expect(el.textContent).toContain('Hello is not an AutoQuery API'))
})

test('customizes columns with names in any case', async () => {
    const el = mount({ type: 'Item', selectedColumns: 'stock,name', visibleFrom: { stock: 'sm' }, headerTitles: { name: 'Product' } })
    await vi.waitFor(() => expect(cells(el)).toEqual(['5', 'First']))
    expect(headers(el)).toEqual(['In Stock', 'Product'])
    for (const td of [el.querySelector('thead td')!, el.querySelector('tbody td')!]) expect(td.className).toContain('hidden sm:table-cell')
    expect(el.querySelectorAll('tbody td')[1]!.className).not.toContain('hidden')
})

test('sends 0 and false as values', () => {
    const { Id, Name, Stock } = props
    const properties = { Id, Name, Stock, Active: { type: 'boolean' } }
    const body = (method: string, operation: string, data: any, opts?: any) => {
        const r = buildRequest({ $id: '/api/X', method, operation, properties }, data, null, opts)
        return { url: r.url, ...r.body }
    }
    expect(body('POST', 'Create', { Name: 'A', Stock: 0, Active: false })).toEqual({ url: '/api/X', Name: 'A', Stock: 0, Active: false })
    expect(body('PUT', 'Update', { Id: 1, Stock: 0 })).toEqual({ url: '/api/X', Id: 1, Stock: 0 })
    const patch = { original: { id: 1, name: 'A', stock: 5 }, primaryKey: 'Id' }
    expect(body('PATCH', 'Patch', { Id: 1, Name: 'A', Stock: 0 }, patch)).toEqual({ url: '/api/X', Id: 1, Stock: 0 })
    expect(body('PATCH', 'Patch', { Id: 1, Name: 'A', Stock: '' }, patch)).toEqual({ url: '/api/X?reset=Stock', Id: 1 })
})

test('customizes cells and headers with slots', async () => {
    const el = mount({
        type: 'Item', selectedColumns: ['name'],
        columnSlots: { name: (row: any) => <b>{row.name} #{row.id}</b> },
        headerSlots: { name: () => <i>Custom</i> },
    })
    await vi.waitFor(() => expect(el.querySelector('tbody b')?.textContent).toBe('First #1'))
    expect(el.querySelector('thead i')?.textContent).toBe('Custom')
})

test('does not change the primary key of a row being edited', async () => {
    const el = mount({ type: 'Item' })
    await vi.waitFor(() => expect(el.querySelector('tbody tr')).not.toBeNull())
    ;(el.querySelector('tbody tr') as HTMLElement).click()
    const input = (name: string) => (el.querySelector(`input[name=${name}]`) ?? document.querySelector(`input[name=${name}]`)) as HTMLInputElement
    await vi.waitFor(() => expect(input('Id')?.readOnly).toBe(true))
    expect(input('Name').readOnly).toBe(false)
})

test('fires events after rows are saved and deleted', async () => {
    const saved: any[] = [], deleted: any[] = []
    const el = mount({ type: 'Item', onSave: (response: any, info: any) => saved.push({ response, ...info }), onDelete: (row: any) => deleted.push(row) })
    const field = (name: string) => document.querySelector(`input[name=${name}]`) as HTMLInputElement
    const click = (text: string) => (Array.from(document.querySelectorAll('button,span')).find(x => x.textContent!.trim() === text) as HTMLElement).click()
    const openRow = async () => {
        await vi.waitFor(() => expect(el.querySelector('tbody tr')).not.toBeNull())
        ;(el.querySelector('tbody tr') as HTMLElement).click()
        await vi.waitFor(() => expect(field('Name')?.value).toBe('First'))
    }

    await openRow()
    const input = field('Name')
    fireEvent.change(input, { target: { value: 'Renamed' } })
    failWith = { errorCode: 'Invalid', message: 'Not saved' }
    click('Submit')
    await vi.waitFor(() => expect(document.body.textContent).toContain('Not saved'))
    expect(saved).toEqual([])

    failWith = null
    click('Submit')
    await vi.waitFor(() => expect(saved.length).toBe(1))
    expect(saved[0].response).toEqual({ id: '1' })
    expect(saved[0].operation).toBe('update')
    expect(saved[0].data.Name).toBe('Renamed')
    expect(saved[0].row.name).toBe('First')
    await vi.waitFor(() => expect(field('Name')).toBeNull())

    await openRow()
    ;(document.querySelector('[id^=confirmDelete]') as HTMLElement).click()
    await new Promise(r => setTimeout(r, 20))
    click('Delete')
    await vi.waitFor(() => expect(deleted.map(x => x.id)).toEqual([1]))
    expect(saved.length).toBe(1)
})

test('keeps dates without a timezone as entered', () => {
    expect(textInputValue('datetime-local', '2026-12-29T09:00')).toBe('2026-12-29T09:00')
    expect(textInputValue('datetime-local', '2026-12-29T09:00:00.0000000')).toBe('2026-12-29T09:00:00')
    expect(textInputValue('date', '2026-12-29T00:00:00')).toBe('2026-12-29')
    expect(textInputValue('datetime-local', '2026-12-29T09:00:00Z')).toBe('2026-12-29T09:00:00')
    expect(textInputValue('date', '2026-12-29')).toBe('2026-12-29')
    expect(textInputValue('datetime-local', '')).toBe('')
})

function mount(props: any) {
    return render(<AutoQuerySchema {...props} />).container
}
