import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import JsonSchemaForm from '../../src/components/schema/JsonSchemaForm'
import ApiFormSchema from '../../src/components/schema/ApiFormSchema'
import { buildRequest } from '../../src/components/schema/AutoQuerySchema'
import { generateTypes } from '../../src/components/schema/jsonTypes'

test('renders explicit input types for string fields', () => {
    const { container } = render(<JsonSchemaForm schema={{
        type:'object',
        properties:{ name:{type:'string'}, date:{type:'string',format:'date'} },
    }} data={{name:'Acme',date:'2026-08-03'}} />)
    expect([...container.querySelectorAll('input')].map(x => x.getAttribute('type'))).toEqual(['text','date'])
})

test('adds an item on the first click when an array is initially absent', async () => {
    const onChange = vi.fn()
    render(<JsonSchemaForm schema={{
        type:'array', title:'Final order items',
        items:{type:'object',properties:{productId:{type:'integer'}}},
    }} onChange={onChange}/>)
    fireEvent.click(screen.getByText('+ Add'))
    await waitFor(() => expect(onChange).toHaveBeenCalledWith([{productId:0}]))
    expect(screen.getByText('1')).toBeTruthy()
})

test('adds dictionary entries from additionalProperties', async () => {
    const onChange = vi.fn()
    render(<JsonSchemaForm schema={{type:'object',additionalProperties:{type:'string'}}} data={{}} onChange={onChange}/>)
    fireEvent.change(screen.getByPlaceholderText('New property'), {target:{value:'region'}})
    fireEvent.click(screen.getByText('Add'))
    await waitFor(() => expect(onChange).toHaveBeenCalledWith({region:''}))
    expect(screen.getByText('region')).toBeTruthy()
})

describe('schema request building', () => {
    test('does not prefix absolute request URLs in cURL previews', () => {
        render(<ApiFormSchema schema={{
            $id:'https://blazor-gallery.servicestack.net/api/Hello', method:'GET',
            properties:{Name:{type:'string'}},
        }} value={{Name:'React'}}>{({curl}) => <pre data-testid="curl-preview">{curl}</pre>}</ApiFormSchema>)
        expect(screen.getByTestId('curl-preview').textContent).toContain("'https://blazor-gallery.servicestack.net/api/Hello?Name=React'")
        expect(screen.getByTestId('curl-preview').textContent).not.toContain('localhost:3000https://')
    })

    test('serializes dictionary values as JSON', () => {
        const request = buildRequest({$id:'/rules',method:'POST',properties:{rules:{type:'object',additionalProperties:{type:'string'}}}}, {rules:{region:'AU'}}, null)
        expect(request.body).toEqual({rules:{region:'AU'}})
        expect(JSON.parse(request.payload)).toEqual({rules:{region:'AU'}})
    })

    test('emits reset for an emptied patch field', () => {
        const request = buildRequest({$id:'/bookings/{Id}',method:'PATCH',operation:'Patch',properties:{Id:{type:'integer'},Notes:{type:'string'}}}, {Id:1,Notes:''}, null, {original:{Id:1,Notes:'old'},primaryKey:'Id'})
        expect(request.url).toBe('/bookings/1?reset=Notes')
        expect(request.body).toEqual({})
    })
})

test('generates types from JSON Schema', () => {
    const output = generateTypes({name:'invoice.json',language:'typescript',schema:{
        type:'object',required:['id'],properties:{id:{type:'integer'},tags:{type:'array',items:{type:'string'}}},
    }})
    expect(output.path).toBe('invoice.ts')
    expect(output.content).toContain('export class Invoice')
    expect(output.content).toContain('id!: number')
    expect(output.content).toContain('tags?: string[]')
})
