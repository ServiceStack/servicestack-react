// Generates the Markdown docs included in the npm package, which AI Agents read in node_modules/@servicestack/react/docs
//
//   npm run docs         update everything, needs https://github.com/ServiceStack/react.servicestack.net in ../
//   npm run build-docs   only update the API reference, run by `npm run build`
//
// The guides are from react.servicestack.net. The API reference is from this library's source, so is always accurate.
import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT = path.join(ROOT, 'docs')
const SITE = path.join(ROOT, '../react.servicestack.net/src/gallery/pages')
const URL = 'https://react.servicestack.net'
const MARKER = '<!-- API reference, generated from the source by scripts/docs.mjs -->'
const referenceOnly = process.argv.includes('--reference')

// Which exports are documented on each page, others are listed in other-components.md
const PAGES = {
    'schema-components': ['SchemaComponents', ['AutoQuerySchema', 'ApiFormSchema', 'JsonSchemaForm', 'JsonView', 'SchemaResults', 'SchemaGrid', 'SchemaInput', 'SchemaLookup', 'JsonSchemaNode', 'SortableColumn']],
    'autoquerygrid': ['AutoQueryGrid', ['AutoQueryGrid']],
    'datagrid': ['DataGrid', ['DataGrid']],
    'autoform': ['AutoForm', ['AutoForm', 'AutoCreateForm', 'AutoEditForm', 'AutoViewForm']],
    'custom-autoforms': ['CustomAutoForms', ['AutoFormFields', 'DynamicInput']],
    'form-inputs': ['FormInputs', ['TextInput', 'TextareaInput', 'SelectInput', 'CheckboxInput', 'InputDescription']],
    'custom-inputs': ['CustomInputs', ['LookupInput']],
    'fileinput': ['FileInput', ['FileInput']],
    'taginput': ['TagInput', ['TagInput']],
    'combobox': ['Combobox', ['Combobox']],
    'autocomplete': ['Autocomplete', ['Autocomplete']],
    'markdown': ['MarkdownEditor', ['MarkdownInput']],
    'modals': ['Modals', ['ModalDialog', 'SlideOver', 'ModalLookup', 'CloseButton', 'ConfirmDelete']],
    'navigation': ['Navigation', ['Tabs', 'Breadcrumbs', 'Breadcrumb', 'NavList', 'NavListItem', 'TextLink', 'PrimaryButton', 'SecondaryButton', 'OutlineButton', 'SidebarLayout']],
    'alerts': ['Alerts', ['Alert', 'AlertSuccess', 'ErrorSummary', 'Loading', 'FormLoading']],
    'formats': ['Formats', ['PreviewFormat', 'CellFormat', 'HtmlFormat', 'MarkupFormat', 'MarkupModel', 'Icon']],
    'use-client': ['UseClient', ['useClient']],
    'use-auth': ['UseAuth', ['useAuth', 'SignIn', 'EnsureAccess', 'EnsureAccessDialog']],
    'use-metadata': ['UseMetadata', ['useMetadata']],
    'use-formatters': ['UseFormatters', ['useFormatters']],
    'use-files': ['UseFiles', ['useFiles']],
    'use-config': ['UseConfig', ['useConfig', 'setConfig', 'setAutoQueryGridDefaults', 'registerComponent', 'registerComponents', 'setLinkComponent']],
    'use-utils': ['UseUtils', ['useUtils']],
    'install': ['Install', []],
}

// --- API reference ---------------------------------------------------------

const config = ts.parseJsonConfigFileContent(ts.readConfigFile(path.join(ROOT, 'tsconfig.json'), ts.sys.readFile).config, ts.sys, ROOT)
const program = ts.createProgram(config.fileNames, { ...config.options, strictNullChecks: true, noEmit: true })
const checker = program.getTypeChecker()
const entry = program.getSourceFile(path.join(ROOT, 'src/index.ts'))
const exported = new Map(checker.getExportsOfModule(checker.getSymbolAtLocation(entry)).map(x => [x.name, x]))
const isOurs = decl => !!decl && !decl.getSourceFile().fileName.includes('/node_modules/')
const cell = s => s.replace(/\s+/g, ' ').trim()

function valueType(name) {
    let symbol = exported.get(name)
    if (!symbol) throw new Error(`${name} isn't exported`)
    if (symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol)
    if (!(symbol.flags & ts.SymbolFlags.Value)) return null
    return { symbol, decl: symbol.valueDeclaration, type: checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration ?? entry) }
}

const isComponent = name => /^[A-Z][a-z]/.test(name) && !!valueType(name)?.type.getCallSignatures().length

const flags = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope
function typeText(symbol, optional) {
    // the source is easier to read than the resolved type
    const decl = symbol.declarations?.find(x => x.type && isOurs(x))
    if (decl) return cell(decl.type.getText().replace(/([^\s{;,(|&=<])[ \t]*\n\s*(?=[\w'"[])/g, '$1; '))
    const at = symbol.valueDeclaration ?? entry
    const type = checker.getTypeOfSymbolAtLocation(symbol, at)
    return cell(checker.typeToString(optional ? checker.getNonNullableType(type) : type, at, flags))
}

const docText = symbol => ts.displayPartsToString(symbol.getDocumentationComment(checker))
const docOf = symbol => cell(docText(symbol))
/** The paragraphs of a component's docs, without its examples as they're in the guide */
const docParagraphs = symbol => docText(symbol).split(/\n\s*\n/)
    .map(x => x.split('\n').filter(line => !/^\s{4}/.test(line) && !/^Example:?$/.test(line.trim())).join('\n'))
    .filter(x => x.trim() && !/^\s*(```|<)/.test(x)).map(cell).join('\n\n')

/** The function that renders a component, which could be wrapped in forwardRef() or memo() */
function renderFunction(decl) {
    let found = null
    const isFn = n => ts.isFunctionDeclaration(n) || ts.isArrowFunction(n) || ts.isFunctionExpression(n)
    const visit = n => { if (found) return; if (isFn(n)) found = n; else ts.forEachChild(n, visit) }
    if (!decl) return null
    if (isFn(decl)) return decl
    if (decl.initializer) visit(decl.initializer)
    else if (ts.isExportAssignment(decl)) visit(decl.expression)
    return found
}

/** Defaults in destructured props, e.g. ({ take=25 }) or const { take=25 } = props */
function defaultsOf(fn) {
    const to = {}
    const add = pattern => pattern.elements.forEach(e => {
        const name = (e.propertyName ?? e.name).getText()
        if (e.initializer) to[name] = cell(e.initializer.getText())
    })
    const first = fn?.parameters?.[0]
    if (!first) return to
    if (ts.isObjectBindingPattern(first.name)) add(first.name)
    else if (fn.body && ts.isBlock(fn.body)) for (const statement of fn.body.statements) {
        if (!ts.isVariableStatement(statement)) continue
        for (const d of statement.declarationList.declarations)
            if (ts.isObjectBindingPattern(d.name) && d.initializer?.getText() === first.name.getText()) add(d.name)
    }
    return to
}

function componentInfo(name) {
    const { decl, type } = valueType(name)
    const param = type.getCallSignatures()[0].getParameters()[0]
    const propsType = param ? checker.getTypeOfSymbolAtLocation(param, param.valueDeclaration ?? decl) : null
    const all = propsType ? checker.getPropertiesOfType(propsType) : []
    const refType = refHandleType(decl)
    return {
        props: all.filter(x => !['ref', 'key'].includes(x.name) && x.declarations?.some(isOurs)),
        inherits: all.some(x => x.name === 'className' && !x.declarations?.some(isOurs)),
        any: !!propsType && (!!checker.getIndexInfoOfType(propsType, ts.IndexKind.String) || !!(propsType.flags & ts.TypeFlags.Any)),
        defaults: defaultsOf(renderFunction(decl)),
        refType,
    }
}

/** The methods and properties of forwardRef<Handle, Props>() */
function refHandleType(decl) {
    let found = null
    const visit = n => {
        if (found) return
        if (ts.isCallExpression(n) && /forwardRef$/.test(n.expression.getText()) && n.typeArguments?.length) {
            const type = checker.getTypeFromTypeNode(n.typeArguments[0])
            if (type.symbol?.declarations?.some(isOurs)) found = type
        } else if (!ts.isFunctionLike(n)) ts.forEachChild(n, visit)
    }
    if (decl) visit(decl)
    return found
}

const line = (name, optional, type, notes) => `  ${name}${optional ? '?' : ''}: ${type}${notes ? `  // ${notes}` : ''}`
const isOptional = symbol => !!(symbol.flags & ts.SymbolFlags.Optional)

function componentReference(name) {
    const { props, inherits, any, defaults, refType } = componentInfo(name)
    const sb = [`### ${name}`, '']
    const doc = docParagraphs(valueType(name).symbol)
    if (doc) sb.push(doc, '')
    if (!props.length) sb.push('No props.')
    else {
        sb.push('```ts', `interface ${name}Props {`)
        for (const p of props) {
            const value = defaults[p.name]
            sb.push(line(p.name, isOptional(p), typeText(p, isOptional(p)), [value && `default: ${value}`, docOf(p)].filter(Boolean).join('. ')))
        }
        sb.push('}', '```')
    }
    if (inherits || any) sb.push('', 'Other props are added to its HTML element.')
    if (refType) {
        sb.push('', 'Available from its `ref`:', '', '```ts', `interface ${refType.symbol.name} {`)
        for (const p of checker.getPropertiesOfType(refType)) sb.push(line(p.name, isOptional(p), typeText(p, isOptional(p)), docOf(p)))
        sb.push('}', '```')
    }
    return sb.join('\n')
}

function signatureText(symbol) {
    const type = checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration ?? entry)
    const signature = type.getCallSignatures()[0]
    if (!signature) return `${symbol.name}: ${typeText(symbol)}`
    const text = cell(checker.signatureToString(signature, undefined, flags))
    return symbol.name + text
}

function functionReference(name) {
    const { symbol, type } = valueType(name)
    const signature = type.getCallSignatures()[0]
    const sb = [`### ${name}`, '']
    const doc = docOf(symbol)
    if (doc) sb.push(doc, '')
    const returns = signature && checker.getReturnTypeOfSignature(signature)
    const members = name.startsWith('use') && returns ? checker.getPropertiesOfType(returns) : []
    if (!members.length) return [...sb, '```ts', signatureText(symbol), '```'].join('\n')
    sb.push('```ts', `const {`)
    for (const m of members) sb.push(`  ${signatureText(m)}${docOf(m) ? `  // ${docOf(m)}` : ''}`)
    sb.push(`} = ${name}()`, '```')
    return sb.join('\n')
}

const reference = names => names.map(x => isComponent(x) ? componentReference(x) : functionReference(x)).join('\n\n')

/** The interfaces of this library that props use, so agents don't have to look for them */
function typesReference() {
    const file = program.getSourceFile(path.join(ROOT, 'src/types.ts'))
    const names = ['ResponseStatus', 'ResponseError', 'ApiState', 'UploadedFile', 'InputInfo', 'InputProp', 'Column', 'Breakpoint', 'GridAllowOptions', 'GridShowOptions', 'FormStyle', 'TableStyleOptions', 'AuthenticateResponse', 'Pair', 'KeyValuePair', 'LinkInfo', 'AutoQueryGridDefaults', 'ApiPrefs', 'UiConfig']
    const sb = []
    for (const source of [file, program.getSourceFile(path.join(ROOT, 'src/components/types.ts'))]) for (const s of source.statements)
        if ((ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s)) && names.includes(s.name.text)) sb.push(s.getText())
    return sb.join('\n\n')
}

// --- guides ----------------------------------------------------------------

const problems = []

/** Examples are only useful to an agent when their props exist */
function checkExample(page, code) {
    const file = ts.createSourceFile('x.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    const visit = node => {
        if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
            const name = node.tagName.getText()
            for (const attr of node.attributes.properties) {
                if (!ts.isJsxAttribute(attr)) continue
                const prop = attr.name.getText()
                if (prop === 'slot') problems.push(`${page}: <${name} slot=${attr.initializer?.getText()}> isn't React`)
                if (!/^[A-Z]/.test(name) || !exported.has(name) || !isComponent(name)) continue
                const info = componentInfo(name)
                if (['ref', 'key', 'className', 'children'].includes(prop) || info.any) continue
                const { decl, type } = valueType(name)
                const param = type.getCallSignatures()[0].getParameters()[0]
                if (!checker.getPropertyOfType(checker.getTypeOfSymbolAtLocation(param, decl), prop))
                    problems.push(`${page}: <${name}> has no ${prop} prop`)
            }
        }
        ts.forEachChild(node, visit)
    }
    visit(file)
}

const link = href => href.startsWith('/') ? URL + href : href

function toMarkdown(page) {
    const file = ts.createSourceFile(page, fs.readFileSync(path.join(SITE, page + '.tsx'), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    const out = []
    let title = page

    const textOf = node => {
        if (!node) return null
        if (ts.isJsxExpression(node)) return textOf(node.expression)
        if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text
        // e.g. the base URL of the live examples
        if (ts.isTemplateExpression(node)) return node.head.text + node.templateSpans.map(x => x.literal.text).join('')
        return null
    }
    const attrsOf = el => Object.fromEntries(el.attributes.properties.filter(ts.isJsxAttribute).map(a => [a.name.getText(), textOf(a.initializer)]))
    const entities = s => s.replace(/&(\w+|#\d+);/g, (m, x) => ({ lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", nbsp: ' ', copy: '©' })[x] ?? m)
    const childrenOf = n => ts.isJsxElement(n) || ts.isJsxFragment(n) ? n.children : []

    /** Inline content of a paragraph, heading, list item or table cell */
    function inline(nodes) {
        return nodes.map(n => {
            if (ts.isJsxText(n)) return entities(n.text.replace(/\s+/g, ' '))
            if (ts.isJsxExpression(n)) return textOf(n) ?? ''
            if (ts.isJsxElement(n)) {
                const tag = n.openingElement.tagName.getText(), attrs = attrsOf(n.openingElement), content = inline(n.children)
                if (tag === 'code') return '`' + content + '`'
                if (tag === 'strong' || tag === 'b') return `**${content}**`
                if (tag === 'em' || tag === 'i') return `*${content}*`
                const href = attrs.href ?? attrs.to
                return href ? `[${content}](${link(href)})` : content
            }
            return ''
        }).join('')
    }
    const push = s => { if (s.trim()) out.push(s.trim()) }
    const fence = (code, lang) => push('```' + (lang || 'tsx') + '\n' + code.trim() + '\n```')

    function block(n) {
        if (ts.isJsxExpression(n) || ts.isJsxText(n)) return
        const open = ts.isJsxElement(n) ? n.openingElement : n
        if (ts.isJsxFragment(n)) return n.children.forEach(block)
        const tag = open.tagName.getText(), attrs = attrsOf(open), children = childrenOf(n)
        switch (tag) {
            case 'GalleryLayout': title = attrs.title ?? title; return children.forEach(block)
            case 'CodeExample': {
                push(attrs.title ? `## ${attrs.title}` : '')
                push(attrs.description ?? '')
                if (attrs.code) { fence(attrs.code, attrs.language); checkExample(page, attrs.code) }
                return // its children are the running example
            }
            case 'CodeBlock':
                if (!attrs.code) return
                // replaced by the API reference
                if (/^\s*(export )?interface \w+Props\b/.test(attrs.code)) { checkProps(attrs.code); return }
                if (!attrs.language || /tsx|jsx|typescript|javascript/.test(attrs.language)) checkExample(page, attrs.code)
                return fence(attrs.code, attrs.language)
            case 'h1': case 'h2': return push('## ' + inline(children))
            case 'h3': return push('### ' + inline(children))
            case 'h4': return push('#### ' + inline(children))
            case 'p': return push(inline(children))
            case 'ul': case 'ol':
                return push(children.filter(ts.isJsxElement).map((x, i) => `${tag === 'ol' ? i + 1 + '.' : '-'} ${inline(x.children).trim()}`).join('\n'))
            case 'table': {
                const rows = []
                const visit = x => { if (ts.isJsxElement(x)) x.openingElement.tagName.getText() === 'tr' ? rows.push(x.children.filter(ts.isJsxElement).map(c => cell(inline(c.children)).replaceAll('|', '\\|'))) : x.children.forEach(visit) }
                visit(n)
                if (rows.length) push([rows[0], rows[0].map(() => '---'), ...rows.slice(1)].map(r => `| ${r.join(' | ')} |`).join('\n'))
                return
            }
            default: return children.forEach(block)
        }
    }
    function checkProps(code) {
        const name = code.match(/interface (\w+)Props/)[1]
        if (!exported.has(name) || !isComponent(name)) return
        const { props, any } = componentInfo(name)
        const src = ts.createSourceFile('x.ts', code, ts.ScriptTarget.Latest, true)
        const listed = src.statements.filter(ts.isInterfaceDeclaration)[0].members.map(m => m.name?.getText())
        const { type, decl } = valueType(name), param = type.getCallSignatures()[0].getParameters()[0], t = checker.getTypeOfSymbolAtLocation(param, decl)
        const wrong = listed.filter(x => x && !checker.getPropertyOfType(t, x))
        if (wrong.length) problems.push(`${page}: ${name}Props lists props it doesn't have: ${wrong.join(', ')}`)
    }

    // the page is the component that returns <GalleryLayout>
    const visit = n => {
        if (ts.isJsxElement(n) && n.openingElement.tagName.getText() === 'GalleryLayout') return block(n)
        ts.forEachChild(n, visit)
    }
    visit(file)
    // a heading whose content was the running example or replaced by the API reference
    const isHeading = x => /^#+ /.test(x), level = x => x.match(/^#+/)[0].length
    const kept = out.filter((x, i) => !isHeading(x) || (i + 1 < out.length && !(isHeading(out[i + 1]) && level(out[i + 1]) <= level(x))))
    return { title, body: kept.join('\n\n') }
}

// --- output ----------------------------------------------------------------

const documented = new Set(Object.values(PAGES).flatMap(x => x[1]))
const others = [...exported.keys()].filter(x => !documented.has(x) && isComponent(x) && !/Context$|Store$/.test(x))
const write = (file, s) => fs.writeFileSync(path.join(OUT, file), s.trimEnd() + '\n')

fs.mkdirSync(OUT, { recursive: true })
if (!referenceOnly && !fs.existsSync(SITE)) throw new Error(`${SITE} not found, clone https://github.com/ServiceStack/react.servicestack.net next to this repo`)

const titles = {}
for (const [file, [page, names]] of Object.entries(PAGES)) {
    const target = path.join(OUT, file + '.md')
    let guide
    if (referenceOnly) {
        guide = fs.readFileSync(target, 'utf8').split(MARKER)[0].trimEnd()
        titles[file] = guide.match(/^# (.+)$/m)[1]
    } else {
        const { title, body } = toMarkdown(page)
        titles[file] = title
        guide = `# ${title}\n\n${body}`
    }
    write(file + '.md', names.length ? `${guide}\n\n${MARKER}\n\n## API Reference\n\n${reference(names)}` : guide)
}
write('other-components.md', `# Other Components\n\n${reference(others)}`)
write('types.md', `# Types\n\nTypes used by the props of several components. All types are in \`../dist/index.d.ts\`.\n\n\`\`\`ts\n${typesReference()}\n\`\`\``)

const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
write('README.md', `# @servicestack/react

The docs for this version of the library. Each page has examples and an API Reference with every prop, its type and default.

| Docs | Components and functions |
|---|---|
${Object.entries(PAGES).map(([file, [, names]]) => `| [${titles[file]}](${file}.md) | ${names.map(x => `\`${x}\``).join(', ') || 'Setup'} |`).join('\n')}
| [Other Components](other-components.md) | ${others.map(x => `\`${x}\``).join(', ')} |
| [Types](types.md) | Types used by several components |

The live examples are at [react.servicestack.net](${URL}).
`)
for (const x of new Set(problems)) console.warn('WARN ' + x)
console.log(`docs: ${Object.keys(PAGES).length + 3} files, ${documented.size + others.length} components and functions${problems.length ? `, ${new Set(problems).size} problems in the guides` : ''}`)
