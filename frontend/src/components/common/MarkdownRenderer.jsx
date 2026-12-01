
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const MarkdownRenderer = ({ content = "" }) => {
    return (
        <div className="min-w-0 text-sm leading-6 text-text-primary [&_li>p]:mb-0 [&_li>p]:leading-6">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    h1: ({ children }) => (
                        <h1 className="mb-2 mt-4 text-xl font-bold">
                            {children}
                        </h1>
                    ),
                    h2: ({ children }) => (
                        <h2 className="mb-2 mt-4 text-lg font-semibold">
                            {children}
                        </h2>
                    ),
                    h3: ({ children }) => (
                        <h3 className="mb-2 mt-3 text-base font-semibold">
                            {children}
                        </h3>
                    ),
                    p: ({ children }) => (
                        <p className="!m-0 break-words leading-6">
                            {children}
                        </p>
                    ),
                    ul: ({ children }) => (
                        <ul className="mb-2 list-disc space-y-1 pl-6">
                            {children}
                        </ul>
                    ),
                    ol: ({ children }) => (
                        <ol className="mb-2 list-decimal space-y-1 pl-6">
                            {children}
                        </ol>
                    ),
                    li: ({ children }) => (
                        <li className="pl-1 leading-6">
                            {children}
                        </li>
                    ),
                    strong: ({ children }) => (
                        <strong className="font-semibold text-text-primary">
                            {children}
                        </strong>
                    ),
                    blockquote: ({ children }) => (
                        <blockquote className="my-2 border-l-4 border-primary pl-4 text-text-secondary">
                            {children}
                        </blockquote>
                    ),
                    a: ({ href, children }) => (
                        <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary underline underline-offset-2 hover:opacity-80"
                        >
                            {children}
                        </a>
                    ),
                    pre: ({ children }) => (
                        <pre className="my-2 overflow-x-auto rounded-lg bg-background p-3 text-sm leading-5">
                            {children}
                        </pre>
                    ),
                    code: ({ children, className }) => {
                        const isBlock = Boolean(className);

                        return isBlock ? (
                            <code className={className}>{children}</code>
                        ) : (
                            <code className="rounded bg-background px-1.5 py-0.5 text-[0.9em]">
                                {children}
                            </code>
                        );
                    },
                    table: ({ children }) => (
                        <div className="my-2 overflow-x-auto">
                            <table className="w-full border-collapse text-left text-sm">
                                {children}
                            </table>
                        </div>
                    ),
                    th: ({ children }) => (
                        <th className="border border-border bg-background px-3 py-2 font-semibold">
                            {children}
                        </th>
                    ),
                    td: ({ children }) => (
                        <td className="border border-border px-3 py-2">
                            {children}
                        </td>
                    ),
                    hr: () => (
                        <hr className="my-3 border-border" />
                    ),
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
};

export default MarkdownRenderer;
