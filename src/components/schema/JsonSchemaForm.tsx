// @ts-nocheck
import React, { createContext, forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import type { JsonSchemaFormProps, JsonSchemaFormRef } from '../types'
import JsonSchemaNode from './JsonSchemaNode'
import { leafNameCounts, resolveSchema, validateValue } from './jsonSchema'

export const JsonSchemaContext = createContext(null)

const clone = value => {
    try { return structuredClone(value) } catch { return JSON.parse(JSON.stringify(value)) }
}
const EMPTY_DATA = {}

const JsonSchemaForm = forwardRef<JsonSchemaFormRef,JsonSchemaFormProps>(function JsonSchemaForm({
    schema, value, data, status, readOnly = false, showTitle = true, wrapper = false,
    validateOn = 'submit', onChange, children,
}, ref) {
    const schemaState = useMemo(() => {
        if (schema) return { schema, error:'' }
        const text = typeof children === 'string' ? children.trim() : ''
        if (!text) return { schema:{}, error:'No schema: pass schema or put JSON in the component body' }
        try { return { schema:JSON.parse(text), error:'' } }
        catch (e) { return { schema:{}, error:`Schema isn't valid JSON: ${e.message}` } }
    }, [schema, children])
    const resolvedSchema = schemaState.schema
    const schemaError = schemaState.error
    const external = value ?? data ?? EMPTY_DATA
    const [root, setRoot] = useState(() => clone(external))
    const rootRef = useRef(root)
    const externalRef = useRef(external)
    rootRef.current = root
    const rootModel = useRef({ root })
    rootModel.current.root = root
    const [clientStatus, setClientStatus] = useState(null)

    useEffect(() => {
        if (external !== externalRef.current) {
            externalRef.current = external
            const next = clone(external)
            rootRef.current = next
            rootModel.current.root = next
            setRoot(next)
        }
    }, [external])

    const counts = useMemo(() => leafNameCounts(resolvedSchema), [resolvedSchema])
    const activeStatus = status ?? clientStatus
    const validate = () => {
        const errors = validateValue(resolvedSchema, rootRef.current, resolvedSchema)
        return errors.length ? {
            errorCode:'ValidationException',
            message:errors.length === 1 ? errors[0].message : `${errors.length} fields need attention`,
            errors,
        } : null
    }
    const commit = (notify = true) => {
        rootRef.current = rootModel.current.root
        const next = clone(rootRef.current)
        rootRef.current = next
        rootModel.current.root = next
        setRoot(next)
        if (notify) {
            if (validateOn === 'change' || clientStatus) setClientStatus(validate())
            onChange?.(next)
        }
    }
    useImperativeHandle(ref, () => ({
        validate:() => { const next = validate(); setClientStatus(next); return next },
        reset:() => setClientStatus(null),
    }))

    const summary = useMemo(() => {
        const s = activeStatus
        if (!s) return null
        const errors = s.errors ?? s.Errors ?? []
        if (!errors.length) return s.message ?? s.errorCode ?? null
        const orphan = errors.find(e => {
            const name = String(e.fieldName ?? e.FieldName ?? '').split(/[.[]/).pop()?.replace(']', '')
            return name && !counts.has(name.toLowerCase())
        })
        return orphan ? (orphan.message ?? orphan.errorCode) : null
    }, [activeStatus, counts])

    return <JsonSchemaContext.Provider value={{ root:resolvedSchema, status:activeStatus, leafCounts:counts, readOnly, commit }}>
        <div>
            {schemaError ? <p className="px-2 py-1.5 text-xs rounded-md border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-200">{schemaError}</p> : <>
                {resolvedSchema.title && showTitle && !wrapper && <h3 className="mb-1 text-sm font-semibold text-gray-900 dark:text-gray-100">{resolvedSchema.title}</h3>}
                {resolvedSchema.description && showTitle && <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">{resolvedSchema.description}</p>}
                {summary && <p className="mb-3 px-2 py-1.5 text-xs rounded-md border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-200">{summary}</p>}
                <JsonSchemaNode schema={resolveSchema(resolvedSchema, resolvedSchema)} model={rootModel.current} field="root" path="" label="" bare={!wrapper} />
            </>}
        </div>
    </JsonSchemaContext.Provider>
})

export { JsonSchemaNode }
export * from './jsonSchema'
export default JsonSchemaForm
