// @ts-nocheck
import { useMemo, useRef } from 'react'
import { mapGet } from '@servicestack/client'
import type { SchemaInputProps } from '../types'
import TextInput from '../TextInput'
import TextareaInput from '../TextareaInput'
import SelectInput from '../SelectInput'
import CheckboxInput from '../CheckboxInput'
import TagInput from '../TagInput'
import Combobox from '../Combobox'
import FileInput from '../FileInput'
import MarkdownInput from '../MarkdownInput'
import JsonSchemaForm from './JsonSchemaForm'
import SchemaLookup from './SchemaLookup'
import { Sole } from '../../use/config'
import { dateTimeInputFormat, timeInputFormat, scopedExpr } from '../../use/utils'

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
    const widgetName = String(ui.widget || '')
    const widget = widgetName.toLowerCase()
    const required = (schema?.required ?? []).includes(name)
    const isTextarea = ui.widget === 'textarea' || prop.type === 'object'
    const lookup = !!model && !!ui.ref && prop.type !== 'object'
    const isFile = ui.widget === 'file'
    const isComplex = (prop.type === 'object' && (prop.properties || prop.additionalProperties))
        || (prop.type === 'array' && prop.items?.type === 'object' && !!prop.items.properties)
    const isMultiple = ui.multiple === true || prop.type === 'array'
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
        : prop.format === 'date-time' ? dateTimeInputFormat(value).slice(0,16)
        // APIs return times as durations, e.g. PT4H5M is 04:05
        : prop.format === 'time' ? timeInputFormat(value).replace(/^(\d+:\d+):00$/, '$1') : value

    let resolvedOptions:any = {}
    if (ui.options) {
        try {
            resolvedOptions = scopedExpr(ui.options, {
                input:prop,
                $typeFields:Object.keys(schema?.properties || {}),
                $dataModelFields:schema?.ui?.dataModelFields || [],
                ...Sole.config.scopeWhitelist,
            }) || {}
        } catch (e) {
            console.error(`failed to evaluate '${ui.options}'`)
        }
    }
    const allowableValues = resolvedOptions.allowableValues || prop.enum || []
    const allowableEntries = resolvedOptions.allowableEntries || ui.allowableEntries
    const inputAttrs:any = {
        min:ui.min ?? prop.minimum,
        max:ui.max ?? prop.maximum,
        step:ui.step,
        maxLength:prop.maxLength,
        minLength:prop.minLength,
        pattern:prop.pattern,
        readOnly:prop.readOnly,
        required,
        disabled:ui.disabled,
        autoComplete:ui.autocomplete,
        autoFocus:ui.autofocus != null && ui.autofocus !== 'false',
        size:ui.size,
        title:ui.title,
        accept:ui.accept,
        capture:ui.capture,
        multiple:ui.multiple,
        allowableValues,
        allowableEntries,
        inputClass:ui.inputCss,
        labelClass:ui.labelCss,
        placeholder:ui.placeholder,
        ...resolvedOptions,
    }
    Object.keys(inputAttrs).forEach(k => inputAttrs[k] == null && delete inputAttrs[k])

    if (widget === 'hidden') return <input type="hidden" id={name} name={name} value={value ?? prop.default ?? ''}/>
    if (lookup) return <SchemaLookup id={name} className={span} label={label} help={help} status={status} prop={prop} model={model} onChange={next => onChange?.(mapGet(next,name))} />
    if (isFile) return <FileInput id={name} className={span} label={label} help={help} status={status} multiple={isMultiple} files={isMultiple && Array.isArray(value) ? value : undefined} value={!isMultiple && typeof value === 'string' ? value : ''} accept={ui.accept} onChange={onChange} {...inputAttrs}/>
    if (isComplex) return <div className={span}><JsonSchemaForm schema={prop} value={cache.current.value} status={scopedStatus} showTitle={prop.type !== 'array'} onChange={onChange}/>{help && <p className="mt-2 text-sm text-gray-500">{help}</p>}</div>
    const Component:any = Sole.component(widgetName)
    if (Component) return <Component id={name} className={span} label={label} help={help} status={status}
        value={value} defaultValue={ui.value ?? prop.default} onChange={onChange} {...inputAttrs}/>
    if (widget === 'tag') return <TagInput id={name} className={span} label={label} help={help} status={status}
        allowableValues={allowableValues} string={prop.type === 'string'} value={value ?? (prop.type === 'array' ? [] : '')} onChange={onChange} {...inputAttrs}/>
    if (widget === 'combobox') return <Combobox id={name} className={span} label={label} help={help} status={status}
        values={allowableValues} entries={allowableEntries} options={resolvedOptions.options} multiple={isMultiple} value={value} onChange={onChange} {...inputAttrs}/>
    if (widget === 'markdowninput') return <MarkdownInput id={name} className={span} label={label} help={help} status={status}
        value={textValue} onChange={onChange} {...inputAttrs}/>
    if (widget === 'select' || prop.enum) {
        const values = allowableEntries || allowableValues.map(x => ({ key:x, value:ui.enumDescriptions?.[x] || x }))
        const entries = (required ? [] : [{ key:'', value:'' }]).concat(values)
        return <div className={span}><SelectInput id={name} label={label} status={status} entries={entries} value={value ?? ''} onChange={onChange} {...inputAttrs}/>{help && <p className="mt-2 text-sm text-gray-500">{help}</p>}</div>
    }
    if (prop.type === 'boolean') return <CheckboxInput id={name} className={span} label={label} help={help} status={status} value={!!value} onChange={onChange} {...inputAttrs}/>
    if (isTextarea) return <TextareaInput id={name} className={span} label={label} help={help} status={status} value={textValue} onChange={onChange} {...inputAttrs}/>
    if (prop.type === 'array') return <TagInput id={name} className={span} label={label} help={help} status={status} value={value ?? []} onChange={onChange} {...inputAttrs}/>
    const type = prop.type === 'integer' || prop.type === 'number' ? 'number' : prop.format === 'date-time' ? 'datetime-local'
        : prop.format === 'date' || prop.format === 'time' ? prop.format : prop.format === 'email' ? 'email' : prop.format === 'uri' ? 'url' : ui.widget === 'password' ? 'password' : 'text'
    return <TextInput id={name} className={span} type={type} label={label} help={help} status={status} placeholder={ui.placeholder}
        value={textValue} onChange={onChange} {...inputAttrs}/>
}
