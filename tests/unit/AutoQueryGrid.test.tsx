import { act, fireEvent, render, waitFor } from '@testing-library/react'
import { ApiResult, JsonServiceClient } from '@servicestack/client'
import { beforeEach, expect, test, vi } from 'vitest'
import { AutoQueryGrid, ClientContext, ModalLookup } from '../../src/index'
import { setMetadata } from '../../src/use/metadata'
import { Sole } from '../../src/use/config'

const metadata = () => ({
    app: {}, plugins: {},
    api: {
        types: [{ name: 'Row', namespace: 'My', properties: [{ name: 'Id', type: 'Int32', isPrimaryKey: true }, { name: 'Name', type: 'String' }] }],
        operations: [{
            method: 'GET',
            request: { name: 'QueryRows', namespace: 'My', inherits: { name: 'QueryDb`1', genericArgs: ['Row'] }, properties: [] },
            returnType: { name: 'QueryResponse`1', genericArgs: ['Row'] },
            dataModel: { name: 'Row', namespace: 'My' },
            viewModel: { name: 'Row', namespace: 'My' },
        }],
    },
}) as any

const store: Record<string, string> = {}

beforeEach(() => {
    Object.keys(store).forEach(k => delete store[k])
    Sole.config.storage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v }, removeItem: (k: string) => { delete store[k] } } as any
    Sole.metadata = null
})

function setup() {
    const client = new JsonServiceClient('http://localhost')
    const api = vi.spyOn(client, 'api').mockImplementation(async () =>
        new ApiResult({ response: { total: 1, results: [{ id: 1, name: 'First <b>row</b>' }] } }) as any)
    const view = render(<ClientContext.Provider value={client}><AutoQueryGrid type="Row" /></ClientContext.Provider>)
    return { api, ...view }
}

test('loads results when metadata is already loaded', async () => {
    setMetadata(metadata())
    const { api, container } = setup()
    await waitFor(() => expect(container.querySelectorAll('tbody tr').length).toBe(1))
    expect(container.textContent).toContain('First <b>row</b>')
    expect(api).toHaveBeenCalledTimes(1)
})

test('loads results when metadata is loaded after the grid is displayed', async () => {
    const { api, container } = setup()
    expect(api).not.toHaveBeenCalled()
    act(() => { setMetadata(metadata()) })
    await waitFor(() => expect(container.querySelectorAll('tbody tr').length).toBe(1))
    expect(api).toHaveBeenCalledTimes(1)
})

test('exports and reloads with the latest filters and preferences', async () => {
    setMetadata(metadata())
    Sole.metadata!.plugins.autoQuery = { viewerConventions: [{ name: 'Contains', value: '%Contains', types: 'string' }] } as any
    const writeText = vi.fn()
    vi.stubGlobal('navigator', { userAgent: '', clipboard: { writeText } })
    const { api, container } = setup()
    await waitFor(() => expect(container.querySelectorAll('tbody tr').length).toBe(1))
    const lastRequest = () => api.mock.calls[api.mock.calls.length - 1]![0] as any
    const copiedUrl = () => {
        fireEvent.click(container.querySelector('[title="Copy API URL"]')!)
        return new URL(writeText.mock.calls[writeText.mock.calls.length - 1]![0]).searchParams
    }

    fireEvent.click(container.querySelectorAll('th button')[1]!)
    fireEvent.click(container.querySelector('[title="Sort Descending"]')!)
    await waitFor(() => expect(lastRequest().orderBy).toBe('-Name'))
    expect(copiedUrl().get('orderBy')).toBe('-Name')

    fireEvent.click(container.querySelector('[title$="Preferences"]')!)
    fireEvent.change(container.querySelector('#QueryPrefs-take')!, { target: { value: '50' } })
    fireEvent.click(Array.from(container.querySelectorAll('#QueryPrefs button')).find(x => x.textContent!.trim() === 'Save')!)
    await waitFor(() => expect(api.mock.calls.length).toBe(3))
    expect(lastRequest().take).toBe(50)
    expect(copiedUrl().get('take')).toBe('50')
    vi.unstubAllGlobals()
})

test('first loads with saved filters and preferences', async () => {
    setMetadata(metadata())
    store['AutoQueryGrid/ApiPrefs/Row'] = JSON.stringify({ take: 10 })
    store['Column/AutoQueryGrid:Row.Name'] = JSON.stringify({ filters: [], sort: 'ASC' })
    const { api, container } = setup()
    await waitFor(() => expect(container.querySelectorAll('tbody tr').length).toBe(1))
    expect(api).toHaveBeenCalledTimes(1)
    expect(api.mock.calls[0]![0]).toMatchObject({ take: 10, orderBy: 'Name' })
})

test('lookups request the page that was selected', async () => {
    setMetadata(metadata())
    const client = new JsonServiceClient('http://localhost')
    const api = vi.spyOn(client, 'api').mockImplementation(async () =>
        new ApiResult({ response: { total: 60, results: Array.from({ length: 25 }, (_, i) => ({ id: i + 1, name: 'Row' })) } }) as any)
    const { container } = render(<ClientContext.Provider value={client}><ModalLookup refInfo={{ model: 'Row', refId: 'Id' } as any} /></ClientContext.Provider>)
    await waitFor(() => expect(container.querySelectorAll('tbody tr').length).toBe(25))
    fireEvent.click(container.querySelector('[title="Next page"]')!)
    await waitFor(() => expect(api).toHaveBeenCalledTimes(2))
    expect((api.mock.calls[1]![0] as any).skip).toBe(25)
})
