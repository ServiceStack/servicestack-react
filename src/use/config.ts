import type { AppMetadata, AuthenticateResponse, AutoQueryConvention, AutoQueryGridDefaults, UiConfig } from "@/types"
import { useSyncExternalStore, type ComponentType } from "react"
import { getFormatters } from "./formatters"
import { enumFlagsConverter } from "./metadata"
import { createBus, toKebabCase } from "@servicestack/client"

export class Interceptors {
    callbacks:{ [key:string]: (key:string, value:any) => void} = {}

    public register(key:string, callback:(key:string, value:any) => void) {
        this.callbacks[key] = callback
    }

    public has(key:string) { return !!this.callbacks[key] }

    public invoke(key:string, value:any) {
        const cb = this.callbacks[key]
        if (typeof cb == 'function') {
            cb(key, value)
        }
    }
}

/**
 * In-memory storage implementation for Node.js/Server environments.
 * Automatically used when localStorage is not available (e.g., React Server Components, Node.js).
 * Implements the Web Storage API interface using a Map.
 */
export class MemoryStore implements Storage {
    private store: Map<string, string> = new Map()

    get length() { return this.store.size }

    getItem(key: string): string | null {
        return this.store.get(key) ?? null
    }

    setItem(key: string, value: string): void {
        this.store.set(key, value)
    }

    removeItem(key: string): void {
        this.store.delete(key)
    }

    clear(): void {
        this.store.clear()
    }

    key(index: number): string | null {
        const keys = Array.from(this.store.keys())
        return keys[index] ?? null
    }
}

/** Wrapper around localStorage for browser environments */
export class LocalStore implements Storage {
    get length() { return localStorage.length }
    getItem(key:string) {
        return localStorage.getItem(key)
    }
    setItem(key:string, value:string) {
        localStorage.setItem(key, value)
    }
    removeItem(key:string) {
        localStorage.removeItem(key)
    }
    clear() {
        localStorage.clear()
    }
    key(index: number) {
        return localStorage.key(index)
    }
}

// State holder for React
let userState: AuthenticateResponse | null = null
let metadataState: AppMetadata | null = null
let subscribers: Set<() => void> = new Set()
let apiKeyState = ''
const apiKeySubscribers = new Set<() => void>()

function nv(name:string, value:string):AutoQueryConvention { return { name, value } }

export const defaultViewerConventions:AutoQueryConvention[] = [
    nv("=","%"), nv("!=","%!"), nv(">=",">%"), nv(">","%>"),
    nv("<=","%<"), nv("<","<%"), nv("In","%In"), nv("Between","%Between"),
    { name:"Starts With", value:"%StartsWith", types:"string" },
    { name:"Contains", value:"%Contains", types:"string" },
    { name:"Ends With", value:"%EndsWith", types:"string" },
    { name:"Exists", value:"%IsNotNull", valueType:"none" },
    { name:"Not Exists", value:"%IsNull", valueType:"none" },
]

export class Sole {
    static filterDefinitions:AutoQueryConvention[] = defaultViewerConventions
    static config:UiConfig = {
        redirectSignIn: '/signin',
        redirectSignOut: '/auth/logout',
        navigate: url => location.href = url,
        assetsPathResolver: src => src,
        fallbackPathResolver: src => src,
        storage: typeof localStorage !== 'undefined' ? new LocalStore() : new MemoryStore(),
        tableIcon: { svg: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><g fill='none' stroke='currentColor' stroke-width='1.5'><path d='M5 12v6s0 3 7 3s7-3 7-3v-6'/><path d='M5 6v6s0 3 7 3s7-3 7-3V6'/><path d='M12 3c7 0 7 3 7 3s0 3-7 3s-7-3-7-3s0-3 7-3Z'/></g></svg>` },
        scopeWhitelist: {
            enumFlagsConverter,
            ...getFormatters()
        }
    }

    static autoQueryGridDefaults:AutoQueryGridDefaults = {
        deny: [],
        hide: [],
        toolbarButtonClass: undefined,
        tableStyle: "stripedRows",
        take: 25,
        maxFieldLength: 150,
    }

    static events = createBus()

    static get apiKey() { return apiKeyState }
    static set apiKey(value: string) {
        apiKeyState = value
        apiKeySubscribers.forEach(cb => cb())
    }

    static get user() {
        return userState
    }

    static set user(value: AuthenticateResponse | null) {
        userState = value
        subscribers.forEach(cb => cb())
    }

    static get metadata() {
        return metadataState
    }

    static set metadata(value: AppMetadata | null) {
        metadataState = value
        subscribers.forEach(cb => cb())
    }

    static subscribe(callback: () => void) {
        subscribers.add(callback)
        return () => subscribers.delete(callback)
    }

    static components:{[k:string]:ComponentType} = {}

    static component(name:string) {
        const component = Sole.components[name]
        if (component) return component
        const kebabName = toKebabCase(name)
        const match = Object.keys(Sole.components).find(x => toKebabCase(x) === kebabName)
        return match && Sole.components[match] || null
    }
    static interceptors:Interceptors = new Interceptors()
}

/** Access the global in-memory API key. */
export function useApiKey(): [string, (value:string) => void] {
    const value = useSyncExternalStore(
        cb => { apiKeySubscribers.add(cb); return () => apiKeySubscribers.delete(cb) },
        () => apiKeyState,
        () => apiKeyState,
    )
    return [value, (next:string) => { Sole.apiKey = next }]
}

/** Set global configuration */
export function setConfig(config:UiConfig) {
    Sole.config = Object.assign(Sole.config, config)
}

export function setAutoQueryGridDefaults(config:AutoQueryGridDefaults) {
    Sole.autoQueryGridDefaults = Object.assign(Sole.autoQueryGridDefaults, config)
}

/** Resolve Absolute URL to use for relative paths */
export function assetsPathResolver(src?:string) {
    return src && Sole.config.assetsPathResolver
        ? Sole.config.assetsPathResolver(src)
        : src
}

/** Resolve fallback URL to use if primary URL fails */
export function fallbackPathResolver(src?:string) {
    return src && Sole.config.fallbackPathResolver
        ? Sole.config.fallbackPathResolver(src)
        : src
}

export function registerInterceptor(key:string, callback:(key:string, value:any) => void) {
    Sole.interceptors.register(key, callback)
}

/** Register a custom component that can be used by DynamicInput and AutoForm */
export function registerComponent(name:string, component:ComponentType) {
    Sole.components[name] = component
}

/** Register multiple custom components at once */
export function registerComponents(components:{[name:string]:ComponentType}) {
    Object.assign(Sole.components, components)
}

/**
 * Set a custom Link component for navigation
 * For React Router: setLinkComponent(Link) from 'react-router-dom'
 * For Next.js: setLinkComponent(Link) from 'next/link'
 */
export function setLinkComponent(component:any) {
    Sole.config.linkComponent = component
}

/** Manage Global Configuration for Component Library */
export function useConfig() {
    const events = Sole.events

    return {
        config: Sole.config,
        setConfig,
        events,
        autoQueryGridDefaults: Sole.autoQueryGridDefaults,
        setAutoQueryGridDefaults,
        assetsPathResolver,
        fallbackPathResolver,
        registerInterceptor,
        registerComponent,
        registerComponents,
        setLinkComponent,
    }
}
