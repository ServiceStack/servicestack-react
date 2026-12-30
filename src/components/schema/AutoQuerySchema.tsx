// @ts-nocheck
import { useEffect, useMemo, useRef, useState } from 'react'
import { JsonServiceClient, mapGet, toDate } from '@servicestack/client'
import { useAuth } from '../../use/auth'
import { Sole } from '../../use/config'
import { defaultFieldClass, isWideSchemaField } from '../css'
import type { AutoQuerySchemaProps } from '../types'
import ModalDialog from '../ModalDialog'
import ErrorSummary from '../ErrorSummary'
import ConfirmDelete from '../ConfirmDelete'
import PrimaryButton from '../PrimaryButton'
import SecondaryButton from '../SecondaryButton'
import SchemaResults from './SchemaResults'
import SchemaInput from './SchemaInput'
import Loading from '../Loading'
import { resolvePath } from './SchemaResults'
import { loadAutoSchema } from './useSchemas'
import { asOptions, fromLocalDateTime, toLocalDateTime } from '../../use/utils'
import { grid } from '../css'
import DiscardChanges from './DiscardChanges'

const RESERVED = ['skip','edit','new','orderBy']
const pathArgs = path => Array.from(path.matchAll(/\{(\w+)\}/g)).map(m => m[1])
export const propsOf = schema => Object.entries(schema?.properties || {}).map(([name,prop]) => ({name,prop}))
export const subtitle = schema => schema?.description !== schema?.title ? schema?.description : null
export const toOp = schema => schema ? {request:{name:schema.title},...(schema.auth || {})} : null
// 0 and false are values
const isEmpty = value => value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)
function isDirty(value,original,prop) {
    if (value === original) return false
    if (value == null || original == null || typeof value === 'object' || typeof original === 'object') return true
    // dates with a timezone can be the same time in different formats
    if (prop?.format === 'date-time' && /Z$/.test(value)) return new Date(value).getTime() !== toDate(original)?.getTime()
    if (prop?.format === 'date-time') return String(value).slice(0,16) !== String(original).slice(0,16)
    return String(value) !== String(original)
}

// Fields edited in a datetime-local input, others are given the API's value
const dateTimeProps = schema => Object.entries(schema?.properties || {})
    .filter(([,prop]) => prop.format === 'date-time' && !Sole.component(String(prop.ui?.widget || ''))).map(([name]) => name)

/** Change dates that have a timezone to local time, for editing in a form */
export function toLocalData(schema, data) {
    const to = { ...data }
    for (const name of dateTimeProps(schema)) if (name in to) to[name] = toLocalDateTime(to[name])
    return to
}

/** What's been entered in a form, to check if it's been changed. Inputs can use different values when they're empty */
export function formState(data) {
    return JSON.stringify(Object.keys(data ?? {}).sort()
        .filter(k => !isEmpty(data[k]) && data[k] !== false && !(typeof data[k] === 'object' && !Object.keys(data[k]).length))
        .map(k => [k, typeof data[k] === 'object' ? data[k] : String(data[k])]))
}
const hasFiles = form => [...(form?.querySelectorAll('input[type=file]') ?? [])].some((x:any) => x.files?.length)

/** Change dates entered in a form to what's sent to the API, see fromLocalDateTime() */
export function fromLocalData(schema, data, { original = null, ignore = [] } = {}) {
    const to = { ...data }
    for (const name of dateTimeProps(schema)) {
        if (name in to && !ignore.includes(name)) to[name] = fromLocalDateTime(to[name], original && mapGet(original, name), schema.properties[name].ui?.utc)
    }
    return to
}

export function buildRequest(schema,data,formEl,{original=null,primaryKey=null,client=null}={}) {
    const method=schema.method || 'POST', args=pathArgs(schema.$id), isPatch=schema.operation === 'Patch' && original != null
    let url=resolvePath(schema.$id,data)
    const reset=[], body={}
    for (const name of Object.keys(schema.properties || {})) {
        if (args.includes(name)) continue
        const value=mapGet(data,name), was=isPatch ? mapGet(original,name) : undefined, prop=schema.properties[name]
        if (!isEmpty(value)) { if (!isPatch || name===primaryKey || isDirty(value,was,prop)) body[name]=value }
        else if (isPatch && !isEmpty(was)) reset.push(name)
    }
    if (reset.length) url+=(url.includes('?')?'&':'?')+new URLSearchParams({reset:reset.join(',')})
    const headers:any={Accept:'application/json'}
    const token=client?.bearerToken || Sole.apiKey
    if (token) headers.Authorization=`Bearer ${token}`
    const fileInputs=formEl && method!=='GET' && method!=='DELETE' ? [...formEl.querySelectorAll('input[type=file]')].filter((x:any)=>x.files?.length) : []
    let payload:any=null
    if (method==='GET' || method==='DELETE') {
        const qs=new URLSearchParams()
        for (const [k,v] of Object.entries(body)) qs.append(k,Array.isArray(v)?v.join(','):typeof v==='object'&&v!==null?JSON.stringify(v):String(v))
        if ([...qs].length) url+=(url.includes('?')?'&':'?')+qs
    } else if (fileInputs.length) {
        const fd=new FormData(), uploading=fileInputs.map((x:any)=>x.name)
        for (const [k,v] of Object.entries(body)) if (!uploading.includes(k)) fd.append(k,Array.isArray(v)?v.join(','):typeof v==='object'?JSON.stringify(v):String(v))
        for (const el of fileInputs as any[]) for (const file of el.files) fd.append(el.name,file)
        payload=fd
    } else { headers['Content-Type']='application/json'; payload=JSON.stringify(body) }
    return {method,url,headers,body,payload,uploads:fileInputs.map((x:any)=>x.name)}
}

export async function send(schema,data,formEl?,opts={}) {
    const {method,url,headers,payload}=buildRequest(schema,data,formEl,opts)
    const res=await fetch(url,{method,headers,body:payload ?? undefined}), text=await res.text()
    const json=text?JSON.parse(text):null
    if (!res.ok) throw mapGet(json||{},'responseStatus') || {message:`${res.status} ${res.statusText}`,errors:[]}
    return json
}

export const ACTIONS={query:'View',create:'Create',update:'Edit',delete:'Delete',save:'Save'}
const plural=(names,noun)=>names.join(', ')+' '+noun+(names.length>1?'s':'')
export function requirementText(auth) {
    const bits=[]
    if (auth.requiredRoles) bits.push(plural(auth.requiredRoles,'role'))
    if (auth.requiresAnyRole) bits.push('any '+plural(auth.requiresAnyRole,'role'))
    if (auth.requiredPermissions) bits.push(plural(auth.requiredPermissions,'permission'))
    if (auth.requiresAnyPermission) bits.push('any '+plural(auth.requiresAnyPermission,'permission'))
    if (auth.requiredScopes) bits.push(plural(auth.requiredScopes,'scope'))
    if (auth.requiresApiKey) bits.push('an API Key')
    if (!bits.length && auth.requiresAuth) bits.push('you to be signed in')
    return bits.join(' and ')
}

function currentQuery() { return typeof location === 'undefined' ? new URLSearchParams() : new URLSearchParams(location.search) }
function useUrlQuery() {
    const [version,setVersion]=useState(0)
    useEffect(() => { const changed=()=>setVersion(x=>x+1); addEventListener('popstate',changed); addEventListener('servicestack-schema-nav',changed); return()=>{removeEventListener('popstate',changed);removeEventListener('servicestack-schema-nav',changed)} },[])
    return [currentQuery(), patch => {
        const qs=currentQuery(); Object.entries(patch).forEach(([k,v])=>v==null||v===''?qs.delete(k):qs.set(k,String(v)))
        const url=location.pathname+(qs.size?'?'+qs:'')+location.hash
        history.pushState(null,'',url); dispatchEvent(new Event('servicestack-schema-nav'))
    },version]
}

/**
 * A CRUD UI for an AutoQuery Data Model that doesn't need the App's metadata.
 *
 *     <AutoQuerySchema type="Booking" selectedColumns="id,name,cost" visibleFrom={{ cost:'sm' }} />
 *
 * `type` loads the schema of a Data Model, which only includes the APIs the current user can access.
 * If it has several APIs of the same kind, name the ones to use with `apis` instead, giving each grid
 * its own `id`: <AutoQuerySchema id="MyLoans" apis={['QueryMyLoans','CreateLoan']} />
 */
export default function AutoQuerySchema(props:AutoQuerySchemaProps) {
    return props.schema ? <AutoQuerySchemaView {...props}/> : <LoadAutoQuerySchema {...props}/>
}

function LoadAutoQuerySchema(props:AutoQuerySchemaProps) {
    const { type, apis } = props
    const { user } = useAuth()
    const [state,setState] = useState<any>({})
    const loadKey = JSON.stringify([type,apis,user?.userId,user?.roles,user?.permissions])
    useEffect(() => {
        let live = true
        loadAutoSchema(type,apis)
            .then(schema => { if (live) setState({schema,key:loadKey}) })
            .catch(error => { if (live) setState({error}) })
        return () => { live = false }
    }, [loadKey])
    if (state.error) return <ErrorSummary status={state.error}/>
    if (!state.schema) return <Loading>Loading...</Loading>
    return <AutoQuerySchemaView key={state.key} {...props} schema={state.schema}/>
}

function AutoQuerySchemaView({ schema:Auto, auth, client:givenClient, take=25, hide, modalSizeClass='sm:max-w-3xl 3xl:max-w-6xl sm:w-full', fieldClass, toolbarButtons,
    id, selectedColumns, visibleFrom, headerTitles, columnSlots, headerSlots, onSave, onDelete }:AutoQuerySchemaProps) {
    const client=useMemo(()=>givenClient ?? new JsonServiceClient(),[givenClient])
    const {signIn,canAccess}=useAuth()
    useEffect(()=>{if(auth)signIn(auth)},[auth])
    const [url,navigate]=useUrlQuery()
    const show=asOptions(['downloadCsv','copyApiUrl'],hide)
    const results=useRef<any>(null)
    const [rows,setRows]=useState<any[]>([]), [loading,setLoading]=useState(false), [form,setForm]=useState<any>(null)
    const pk=Auto.primaryKey || 'Id'
    const filters=Object.fromEntries([...url.entries()].filter(([k,v])=>!RESERVED.includes(k)&&v!==''))
    const orderBy=url.get('orderBy')||'', skip=Math.max(0,parseInt(url.get('skip')||'0')||0)
    const editKey=url.get('edit'), isNew=url.has('new')
    const query={filters,orderBy,skip}
    const canCreate=canAccess(toOp(Auto.create)), canUpdate=canAccess(toOp(Auto.update)), canDelete=canAccess(toOp(Auto.delete)), canOpenRow=!!Auto.update
    const canSubmit=form?.key==='create'?canCreate:canUpdate
    // the primary key identifies the row being edited, so can't be changed
    const formProps=propsOf(form?.schema).map(f=>form.key==='update'&&f.name===pk?{...f,prop:{...f.prop,readOnly:true}}:f)
    const spanClassFor=prop=>isWideSchemaField(prop)?'col-span-12':fieldClass||defaultFieldClass
    const boundFields=(form?.error?.errors??[]).map(e=>e.fieldName).filter(f=>Object.keys(form?.schema?.properties??{}).some(n=>String(f??'').toLowerCase().startsWith(n.toLowerCase())))
    function onQuery(value) {
        const patch=Object.fromEntries(Object.keys(filters).map(k=>[k,null])); Object.assign(patch,value.filters)
        patch.orderBy=value.orderBy||null; patch.skip=value.skip||null; navigate(patch)
    }
    const closeForm=()=>navigate({edit:null,new:null})
    const formRef=useRef<HTMLFormElement>(null)
    const setDiscard=discard=>setForm(x=>x&&({...x,discard}))
    // ask before losing changes when the dialog is closed without using its buttons
    function canClose() {
        if(!form||(formState(form.data)===form.initial&&!hasFiles(formRef.current)))return true
        setDiscard(true);return false
    }
    function openForm(key,row?) {
        const schema=Auto[key]; if(!schema)return false
        const data={}; if(row)for(const name of Object.keys(schema.properties||{})){const v=mapGet(row,name);if(v!=null)data[name]=v}
        const to={key,id:row?String(mapGet(row,pk)):null,schema,row,data:toLocalData(schema,data),error:null}
        // don't lose what's been entered when the results are refreshed
        setForm(x=>x&&x.key===to.key&&x.id===to.id?x:{...to,initial:formState(to.data)});return true
    }
    async function fetchRow(key) {
        try { const qs=new URLSearchParams({[pk]:key,take:'1'}),res=await fetch(resolvePath(Auto.query.$id,{})+'?'+qs,{headers:{Accept:'application/json'}}); return res.ok?(mapGet(await res.json(),'results')||[])[0]:null } catch{return null}
    }
    useEffect(()=>{ let live=true;(async()=>{
        if(isNew){if(!openForm('create'))closeForm();return}
        if(editKey==null){setForm(null);return}
        if(!Auto.update){closeForm();return}
        const row=rows.find(r=>String(mapGet(r,pk))===String(editKey))??await fetchRow(editKey)
        if(!live)return; if(row)openForm('update',row);else closeForm()
    })();return()=>{live=false}},[editKey,isNew,rows])
    // `done` runs after the API succeeds, so an error in it isn't shown as the API failing
    async function execute(request:()=>Promise<any>,done:(response)=>void) {
        setLoading(true)
        let response
        try { response=await request() }
        catch(error) { setForm(x=>({...x,error})); return }
        finally { setLoading(false) }
        closeForm()
        const reloaded=results.current?.reload()
        done(response)
        await reloaded
    }
    function submitForm(e) {
        e.preventDefault()
        const {key:operation,schema,row}=form, formEl=e.currentTarget, data=fromLocalData(schema,form.data,{original:row})
        return execute(()=>send(schema,data,formEl,{original:row,primaryKey:pk,client}),response=>onSave?.(response,{operation,data,row}))
    }
    function deleteRow() {
        const row=form.row
        return execute(()=>send(Auto.delete,{...row,...fromLocalData(form.schema,form.data,{original:row})},undefined,{client}),()=>onDelete?.(row))
    }

    return <div><SchemaResults ref={results} schema={Auto} query={query} onQuery={onQuery} take={take} showDownloadCsv={show.downloadCsv} showCopyApiUrl={show.copyApiUrl} selectable={canOpenRow} prefsKey={id ? `auto:prefs:${id}` : undefined} columnOrder={selectedColumns} visibleFrom={visibleFrom} headerTitles={headerTitles} columnSlots={columnSlots} headerSlots={headerSlots} onRowSelected={row=>navigate({edit:mapGet(row,pk),new:null})} onLoaded={r=>setRows(r.results)} toolbar={<>{canCreate?<PrimaryButton onClick={()=>navigate({new:1,edit:null})}>{Auto.create.ui?.submitLabel||'New'}</PrimaryButton>:null}{toolbarButtons?.({toolbarButtonClass:grid.toolbarButtonClass})}</>}/>
        {form&&<ModalDialog id="autoForm" sizeClass={modalSizeClass} canClose={canClose} onDone={closeForm}><form ref={formRef} onSubmit={submitForm}><div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700"><h3 className="text-base font-semibold">{form.schema.title}</h3>{subtitle(form.schema)&&<p className="text-gray-500 dark:text-gray-400 mt-0.5" dangerouslySetInnerHTML={{__html:subtitle(form.schema)}}/>}</div><div className="px-6 py-5 max-h-[60vh] overflow-y-auto">{form.error&&<ErrorSummary status={form.error} except={boundFields} className="mb-4"/>}<div className="grid grid-cols-12 gap-4">{formProps.map(f=><SchemaInput key={f.name} name={f.name} prop={f.prop} schema={form.schema} status={form.error} model={form.data} spanClass={spanClassFor(f.prop)} value={form.data[f.name]} onChange={value=>setForm(x=>({...x,data:{...x.data,[f.name]:value}}))}/>)}</div></div><div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center gap-2">{form.discard?<DiscardChanges onKeep={()=>setDiscard(false)} onDiscard={closeForm}/>:<>{form.key==='update'&&canDelete&&<div className="flex items-center"><ConfirmDelete onDelete={deleteRow}>{Auto.delete.ui?.submitLabel||'Delete'}</ConfirmDelete></div>}<span className="flex-1"/><SecondaryButton type="button" onClick={closeForm}>Cancel</SecondaryButton>{canSubmit&&<PrimaryButton type="submit" disabled={loading}>{form.schema.ui?.submitLabel||'Submit'}</PrimaryButton>}</>}</div></form></ModalDialog>}
    </div>
}

export { SchemaInput }
