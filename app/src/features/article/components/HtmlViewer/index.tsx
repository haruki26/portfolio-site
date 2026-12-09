import parse, {
  type Element,
  type HTMLReactParserOptions,
  type Text,
} from 'html-react-parser'
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter'
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash'
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx'
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript'
import { solarizedDarkAtom as highlightStyle } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { cn } from '@/libs/cn'

SyntaxHighlighter.registerLanguage('bash', bash)
SyntaxHighlighter.registerLanguage('typescript', typescript)
SyntaxHighlighter.registerLanguage('tsx', tsx)

const supportedLanguages = new Set(['bash', 'typescript', 'ts', 'tsx'])

const isElement = (domNode: unknown): domNode is Element =>
  typeof domNode === 'object' &&
  domNode !== null &&
  'type' in domNode &&
  domNode.type === 'tag'

const isText = (domNode: unknown): domNode is Text =>
  typeof domNode === 'object' &&
  domNode !== null &&
  'type' in domNode &&
  domNode.type === 'text'

const options: HTMLReactParserOptions = {
  replace(domNode) {
    if (!isElement(domNode)) return

    switch (domNode.name) {
      case 'pre': {
        const firstChild = domNode.firstChild

        if (
          firstChild !== null &&
          isElement(firstChild) &&
          firstChild.name === 'code' &&
          isText(firstChild.firstChild)
        ) {
          const lang = firstChild.attribs.class
            ?.split(/\s+/)
            .find((className) => className.startsWith('language-'))
            ?.slice('language-'.length)

          return (
            <SyntaxHighlighter
              language={lang && supportedLanguages.has(lang) ? lang : 'text'}
              style={highlightStyle}
            >
              {firstChild.firstChild.data}
            </SyntaxHighlighter>
          )
        }
        break
      }
      case 'code': {
        if (isText(domNode.firstChild)) {
          return (
            <code
              className={cn(
                'rounded-md bg-slate-800 p-1 text-zinc-100 before:hidden after:hidden dark:bg-gray-600',
              )}
            >
              {domNode.firstChild.data}
            </code>
          )
        }
        break
      }
      case 'img': {
        return (
          <img
            {...domNode.attribs}
            alt={domNode.attribs.alt || 'Article image'}
            loading="lazy"
          />
        )
      }
    }
  },
}

interface Props {
  htmlString: string
  className?: string
}

const HtmlViewer: React.FC<Props> = ({ htmlString, className }) => {
  const parsedHtml = parse(htmlString, options)

  return (
    <div
      className={cn(
        'prose text-base-content mx-auto w-full px-3 wrap-anywhere break-keep',
        'prose-pre:overflow-x-auto prose-code:font-jetbrains-mono prose-headings:text-base-content',
        'prose-a:text-secondary-100 prose-li:text-base-content prose-strong:text-primary-100',
        'prose-img:rounded-md max-w-3xl md:text-xl',
        className,
      )}
    >
      {parsedHtml}
    </div>
  )
}

export default HtmlViewer
