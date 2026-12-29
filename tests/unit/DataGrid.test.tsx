import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import DataGrid from '@/components/DataGrid'

const items = [{ id: 1, name: 'One', cost: 10 }]

describe('DataGrid', () => {
    // Node 25+ has its own localStorage that replaces jsdom's
    beforeEach(() => { vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} }) })
    afterEach(() => { cleanup(); vi.unstubAllGlobals() })

    it('renders custom cells and headers from columnSlots and headerSlots', () => {
        render(<DataGrid items={items} selectedColumns={['name', 'cost']}
            columnSlots={{ cost: (row: any) => <b>{`$${row.cost}`}</b> }}
            headerSlots={{ name: () => <i>Title</i>, 'cost-header': () => <i>Price</i> }} />)
        expect(screen.getByText('$10').tagName).toBe('B')
        expect(screen.getByText('Title').tagName).toBe('I')
        expect(screen.getByText('Price').tagName).toBe('I')
        expect(screen.getByText('One')).toBeTruthy()
    })

    it('still supports slots', () => {
        render(<DataGrid items={items} slots={{ 'name-header': () => <i>Title</i>, name: (row: any) => <b>{row.name}</b> }} />)
        expect(screen.getByText('Title').tagName).toBe('I')
        expect(screen.getByText('One').tagName).toBe('B')
    })
})
