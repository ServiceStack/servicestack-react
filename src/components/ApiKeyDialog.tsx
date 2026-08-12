import { useState } from 'react'
import type { ApiKeyDialogProps } from './types'
import { Sole, useApiKey } from '../use/config'
import ModalDialog from './ModalDialog'
import TextInput from './TextInput'
import PrimaryButton from './PrimaryButton'

export default function ApiKeyDialog({ title, client, onDone, onSave }:ApiKeyDialogProps) {
    const [apiKey, setApiKey] = useApiKey()
    const [value, setValue] = useState(client?.bearerToken ?? apiKey ?? '')

    function submit(e:React.FormEvent) {
        e.preventDefault()
        if (client) client.bearerToken = value
        Sole.apiKey = value
        setApiKey(value)
        onSave?.(value)
        onDone?.()
    }

    return <ModalDialog sizeClass="w-96" onDone={onDone}>
        <div className="bg-white dark:bg-black px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="mt-3 text-center sm:mt-0 sm:mx-4 sm:text-left">
                <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100">{title ?? 'API Key'}</h3>
                <div className="pb-4">
                    <form onSubmit={submit}>
                        <div className="space-y-6 pt-6 pb-5">
                            <TextInput id="apikey" type="password" autoComplete="new-password" value={value} onChange={setValue} label="" />
                        </div>
                        <PrimaryButton className="w-full">Save</PrimaryButton>
                    </form>
                </div>
            </div>
        </div>
    </ModalDialog>
}
