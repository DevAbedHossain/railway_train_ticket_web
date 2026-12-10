import { createElement, type ComponentProps, type ElementType } from "react"
import ReactMarkdown, { type Components, type ExtraProps } from "react-markdown"
import remarkGfm from "remark-gfm"

/**
 * Renders assistant replies as Markdown (react-markdown + GFM: tables,
 * lists, links, code…). Raw HTML in replies is not rendered (library
 * default), so reply text cannot inject markup. Styles live here because the
 * app has no typography plugin.
 */

/** Renders `tag` with a class, dropping react-markdown's internal `node` prop. */
function styled<T extends ElementType>(tag: T, className: string, extra: object = {}) {
  return function Styled(props: ComponentProps<T> & ExtraProps) {
    const rest: Record<string, unknown> = { ...props }
    delete rest.node
    return createElement(tag, { ...rest, ...extra, className })
  }
}

const heading = styled("p", "font-semibold text-foreground")

const components: Components = {
  h1: heading,
  h2: heading,
  h3: heading,
  h4: heading,
  ul: styled("ul", "flex list-disc flex-col gap-1 pl-5"),
  ol: styled("ol", "flex list-decimal flex-col gap-1 pl-5"),
  a: styled("a", "font-medium text-primary underline", { target: "_blank", rel: "noreferrer" }),
  blockquote: styled("blockquote", "border-l-2 border-border pl-3 text-muted-foreground"),
  code: styled("code", "rounded bg-background/60 px-1 py-0.5 font-mono text-[0.85em]"),
  pre: styled(
    "pre",
    "overflow-x-auto rounded-lg bg-background/60 p-3 font-mono text-xs [&_code]:bg-transparent [&_code]:p-0"
  ),
  table: styled("table", "block w-full overflow-x-auto border-collapse text-left text-xs"),
  th: styled("th", "border-b border-border px-2 py-1.5 font-semibold"),
  td: styled("td", "border-b border-border/60 px-2 py-1.5"),
  hr: styled("hr", "border-border"),
}

export default function ChatMarkdown({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-2.5 leading-relaxed">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </ReactMarkdown>
    </div>
  )
}
