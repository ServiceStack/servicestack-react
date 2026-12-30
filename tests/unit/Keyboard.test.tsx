import { useState } from 'react'
import { act, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { AutoQuerySchema, ConfirmDelete, DataGrid, ModalDialog, Tabs } from '../../src/index'

const press = (key: string, init = {}) => fireEvent.keyDown(document.activeElement ?? document.body, { key, code: key, ...init })
const wait = (ms: number) => act(() => new Promise(r => setTimeout(r, ms)))
const button = (el: ParentNode, text: string) => Array.from(el.querySelectorAll('button')).find(x => x.textContent!.trim() === text)!

beforeEach(() => {
    history.replaceState(null, '', location.pathname)
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })
    // jsdom has no layout
    vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([{}] as any)
})
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

test('Escape only closes the top dialog and returns focus', async () => {
    function App() {
        const [outer, setOuter] = useState(false), [inner, setInner] = useState(false)
        return <>
            <button onClick={() => setOuter(true)}>open</button>
            {outer && <ModalDialog id="outer" onDone={() => setOuter(false)}>
                <h3>Outer</h3><button onClick={() => setInner(true)}>open inner</button>
                {inner && <ModalDialog id="inner" onDone={() => setInner(false)}><h3>Inner</h3><input /></ModalDialog>}
            </ModalDialog>}
        </>
    }
    const { container } = render(<App />)
    const open = button(container, 'open')
    open.focus(); fireEvent.click(open); await wait(20)
    expect(document.activeElement!.id).toBe('outer')
    expect(document.getElementById(document.activeElement!.getAttribute('aria-labelledby')!)!.textContent).toBe('Outer')
    const openInner = button(container, 'open inner')
    openInner.focus(); fireEvent.click(openInner); await wait(20)
    expect(document.activeElement!.id).toBe('inner')
    press('Escape'); await wait(300)
    expect(container.querySelector('#inner')).toBeNull()
    expect(container.querySelector('#outer')).not.toBeNull()
    expect(document.activeElement).toBe(openInner)
    // clicking outside of the inner dialog doesn't close the outer one either
    fireEvent.click(openInner); await wait(20)
    fireEvent.mouseDown(container.querySelector('#inner')!); await wait(300)
    expect(container.querySelector('#inner')).toBeNull()
    expect(container.querySelector('#outer')).not.toBeNull()
    press('Escape'); await wait(300)
    expect(container.querySelector('#outer')).toBeNull()
    expect(document.activeElement).toBe(open)
})

test('Tab stays in the dialog', async () => {
    const { container } = render(<><button>outside</button><ModalDialog><input id="a" /><input id="b" /></ModalDialog></>)
    await wait(20)
    const close = container.querySelector<HTMLElement>('[title=Close]')!
    press('Tab', { shiftKey: true })
    expect(document.activeElement!.id).toBe('b')
    press('Tab')
    expect(document.activeElement).toBe(close)
})

test('ConfirmDelete has its own checkbox', () => {
    const { container } = render(<><ConfirmDelete /><ConfirmDelete /></>)
    fireEvent.click(container.querySelectorAll('label')[1]!)
    expect(Array.from(container.querySelectorAll('input')).map(x => x.checked)).toEqual([false, true])
})

test('DataGrid headers and rows can be used from the keyboard', () => {
    const onHeaderSelected = vi.fn(), onRowSelected = vi.fn(), items = [{ id: 1, name: 'A' }]
    const { container, rerender } = render(<DataGrid items={items} onHeaderSelected={onHeaderSelected} onRowSelected={onRowSelected} sortOf={x => x === 'name' ? 'DESC' : null} />)
    expect(Array.from(container.querySelectorAll('th')).map(x => x.getAttribute('aria-sort'))).toEqual([null, 'descending'])
    fireEvent.click(container.querySelectorAll('th button')[1]!)
    expect(onHeaderSelected.mock.calls[0]![0]).toBe('name')
    const row = container.querySelector<HTMLElement>('tbody tr')!
    row.focus(); press('Enter')
    expect(onRowSelected.mock.calls[0]![0]).toBe(items[0])
    rerender(<DataGrid items={items} />)
    expect(container.querySelector('th button, tr[tabindex]')).toBeNull()
})

test('Tabs uses its own param, the arrow keys and the back button', async () => {
    const App = () => <>
        <Tabs id="x" param="x" tabs={{ A: () => <>a</>, B: () => <>b</> }} />
        <Tabs id="y" param="y" tabs={{ C: () => <>c</>, D: () => <>d</> }} />
    </>
    const { container, rerender } = render(<App />)
    const panels = () => [...container.querySelectorAll('[role=tabpanel]')].map(x => x.textContent)
    fireEvent.click(container.querySelector('#y-D')!)
    expect(location.search).toBe('?y=D')
    container.querySelector<HTMLElement>('#x-A')!.focus(); press('ArrowRight')
    expect(document.activeElement!.id).toBe('x-B')
    expect(new URLSearchParams(location.search).get('x')).toBe('B')
    expect(panels()).toEqual(['b', 'd'])
    rerender(<App />)
    expect(panels()).toEqual(['b', 'd'])
    act(() => { history.replaceState(null, '', '?y=D'); dispatchEvent(new PopStateEvent('popstate')) })
    expect(panels()).toEqual(['a', 'd'])
})

test('AutoQuerySchema asks before discarding changes', async () => {
    const properties = { Id: { type: 'integer' }, Name: { type: 'string' }, Active: { type: 'boolean' } }
    const api = (name: string, operation: string, method: string) => ({ $id: `/api/${name}`, request: name, title: name, operation, method, properties })
    const schema = { name: 'Item', primaryKey: 'Id', model: { type: 'object', properties }, query: api('QueryItems', 'Query', 'GET'), update: api('UpdateItem', 'Patch', 'PATCH') } as any
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ total: 1, results: [{ id: 1, name: 'First' }] })))
    const { container } = render(<AutoQuerySchema schema={schema} toolbarButtons={({ toolbarButtonClass }) => <button className={toolbarButtonClass}>Mine</button>} />)
    await vi.waitFor(() => expect(container.querySelector('tbody tr')).not.toBeNull())
    expect(button(container, 'Mine').className).not.toBe('')
    const row = container.querySelector<HTMLElement>('tbody tr')!
    const openRow = async () => { row.focus(); press('Enter'); await wait(20) }
    const form = () => container.querySelector('form')

    // nothing has changed
    await openRow()
    expect(form()).not.toBeNull()
    press('Escape'); await wait(300)
    expect(form()).toBeNull()
    expect(document.activeElement).toBe(row)

    await openRow()
    const input = form()!.querySelector<HTMLInputElement>('#Name')!
    input.focus(); fireEvent.change(input, { target: { value: 'Changed' } })
    press('Escape'); await wait(300)
    expect(form()!.textContent).toContain('Discard changes?')
    fireEvent.click(button(form()!, 'Keep editing')); await wait(20)
    expect(form()!.textContent).not.toContain('Discard changes?')
    expect(input.value).toBe('Changed')
    expect(document.activeElement).toBe(input)
    // or changed back
    fireEvent.change(input, { target: { value: 'First' } })
    press('Escape'); await wait(300)
    expect(form()).toBeNull()

    await openRow()
    fireEvent.change(form()!.querySelector('#Name')!, { target: { value: 'Changed' } })
    fireEvent.mouseDown(container.querySelector('#autoForm')!); await wait(20)
    fireEvent.click(button(form()!, 'Discard')); await wait(20)
    expect(form()).toBeNull()
})
