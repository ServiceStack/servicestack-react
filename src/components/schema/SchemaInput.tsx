// @ts-nocheck
import { useMemo, useRef } from 'react'
import { mapGet } from '@servicestack/client'
import type { SchemaInputProps } from '../types'
import TextInput from '../TextInput'
import TextareaInput from '../TextareaInput'
import SelectInput from '../SelectInput'
import CheckboxInput from '../CheckboxInput'
import TagInput from '../TagInput'
import FileInput from '../FileInput'
import JsonSchemaForm from './JsonSchemaForm'
import SchemaLookup from './SchemaLookup'

function toSchemaCase(value, schema) {
    if (Array.isArray(value)) return value.map(x => toSchemaCase(x, schema?.items))
    if (!value || typeof value !== 'object' || !schema?.properties) return value
    const names = Object.keys(schema.properties)
    return Object.fromEntries(Object.entries(value).map(([key,item]) => {
        const name = names.find(x => x.toLowerCase() === key.toLowerCase()) ?? key
        return [name, toSchemaCase(item, schema.properties[name])]
    }))
}

export default function SchemaInput({ name, prop, schema, status, spanClass, model, value, onChange }:SchemaInputProps) {
    const ui = prop.ui ?? {}
    const required = (schema?.required ?? []).includes(name)
    const isTextarea = ui.widget === 'textarea' || prop.type === 'object'
    const lookup = !!model && !!ui.ref && prop.type !== 'object'
    const isFile = ui.widget === 'file'
    const isComplex = (prop.type === 'object' && (prop.properties || prop.additionalProperties))
        || (prop.type === 'array' && prop.items?.type === 'object' && !!prop.items.properties)
    const isMultiple = prop.type === 'array'
    const cache = useRef({ source:Symbol(), value:null })
    if (value !== cache.current.source && value !== cache.current.value) {
        cache.current.source = value
        cache.current.value = value != null ? toSchemaCase(value, prop) : (prop.type === 'array' ? [] : {})
    }
    const scopedStatus = useMemo(() => {
        const prefix = name.toLowerCase()
        const errors = (status?.errors ?? []).filter(e => String(e.fieldName ?? '').toLowerCase().startsWith(prefix))
            .map(e => ({ ...e, fieldName:e.fieldName.slice(name.length) }))
        return errors.length ? { errors } : null
    }, [status, name])
    const label = (prop.title || name) + (required ? ' *' : '')
    const help = ui.help
    const span = spanClass ?? (isComplex || isTextarea || ui.fieldCss?.includes('col-span-12')
        ? 'col-span-12' : 'col-span-12 sm:col-span-6 3xl:col-span-4')
    const textValue = value == null ? '' : prop.type === 'object' ? JSON.stringify(value,null,2)
        : prop.format === 'date-time' ? String(value).slice(0,16) : value

    if (lookup) return <SchemaLookup id={name} className={span} label={label} help={help} status={status} prop={prop} model={model} onChange={next => onChange?.(mapGet(next,name))} />
    if (isFile) return <FileInput id={name} className={span} label={label} help={help} status={status} multiple={isMultiple} files={isMultiple && Array.isArray(value) ? value : undefined} value={!isMultiple && typeof value === 'string' ? value : ''} accept={ui.accept} />
    if (isComplex) return <div className={span}><JsonSchemaForm schema={prop} value={cache.current.value} status={scopedStatus} showTitle={prop.type !== 'array'} onChange={onChange}/>{help && <p className="mt-2 text-sm text-gray-500">{help}</p>}</div>
    if (prop.enum) {
        const entries = (required ? [] : [{ key:'', value:'' }]).concat(prop.enum.map(x => ({ key:x, value:ui.enumDescriptions?.[x] || x })))
        return <div className={span}><SelectInput id={name} label={label} status={status} entries={entries} value={value ?? ''} onChange={onChange}/>{help && <p className="mt-2 text-sm text-gray-500">{help}</p>}</div>
    }
    if (prop.type === 'boolean') return <CheckboxInput id={name} className={span} label={label} help={help} status={status} value={!!value} onChange={onChange}/>
    if (isTextarea) return <TextareaInput id={name} className={span} label={label} help={help} status={status} placeholder={ui.placeholder} value={textValue} onChange={onChange}/>
    if (prop.type === 'array') return <TagInput id={name} className={span} label={label} help={help} status={status} value={value ?? []} onChange={onChange}/>
    const type = prop.type === 'integer' || prop.type === 'number' ? 'number' : prop.format === 'date-time' ? 'datetime-local'
        : prop.format === 'email' ? 'email' : prop.format === 'uri' ? 'url' : ui.widget === 'password' ? 'password' : 'text'
    return <TextInput id={name} className={span} type={type} label={label} help={help} status={status} placeholder={ui.placeholder}
        min={prop.minimum} max={prop.maximum} step={ui.step} maxLength={prop.maxLength} pattern={prop.pattern}
        value={textValue} onChange={onChange}/>
}
