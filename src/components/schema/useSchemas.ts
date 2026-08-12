// @ts-nocheck
import { useSyncExternalStore } from 'react'

export const rowSchema = auto => auto?.viewModel ?? auto?.model ?? null

const cache = { models: {}, apis: {} }
const inflight = new Map()
const subscribers = new Set()
let version = 0

function changed() {
    version++
    subscribers.forEach(cb => cb())
}

function load(store, name, url) {
    if (!name) return Promise.resolve(null)
    if (name in store) return Promise.resolve(store[name])
    if (!inflight.has(url)) {
        inflight.set(url, fetch(url, { headers: { Accept: 'application/json' } })
            .then(res => res.ok ? res.json() : null)
            .catch(() => null)
            .then(value => {
                store[name] = value
                inflight.delete(url)
                changed()
                return value
            }))
    }
    return inflight.get(url)
}

/** Fetch and cache JSON schemas without loading App metadata. */
export function useSchemas() {
    useSyncExternalStore(
        cb => { subscribers.add(cb); return () => subscribers.delete(cb) },
        () => version,
        () => version,
    )
    return {
        model(name) {
            if (name && !(name in cache.models)) void load(cache.models, name, `/auto/${name}.json`)
            return name ? cache.models[name] : null
        },
        api(request) {
            if (request && !(request in cache.apis)) void load(cache.apis, request, `/schema/${request}.json`)
            return request ? cache.apis[request] : null
        },
        loadModel: name => load(cache.models, name, `/auto/${name}.json`),
        loadApi: request => load(cache.apis, request, `/schema/${request}.json`),
    }
}
