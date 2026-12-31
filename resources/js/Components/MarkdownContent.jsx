import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function normalizeMarkdown(content) {
    if (!content) {
        return content;
    }

    const lines = content.replace(/\r\n/g, "\n").split("\n");
    const result = [];
    let inCodeFence = false;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();
        const isFence = /^(`{3,}|~{3,})/.test(trimmed);

        if (isFence) {
            inCodeFence = !inCodeFence;
            result.push(line);
            continue;
        }

        if (!inCodeFence) {
            const isTableLine = /^\|.*\|\s*$/.test(trimmed);
            const prev = result[result.length - 1];
            const prevTrimmed = prev?.trim() ?? "";
            const prevIsTableLine = /^\|.*\|\s*$/.test(prevTrimmed);
            const prevIsEmpty = prevTrimmed === "";

            if (isTableLine && !prevIsTableLine && !prevIsEmpty) {
                result.push("");
            }
        }

        result.push(line);
    }

    return result.join("\n");
}

const components = {
    h1: ({ children }) => (
        <h1 className="mb-3 mt-4 text-xl font-semibold text-gray-900 first:mt-0">
            {children}
        </h1>
    ),
    h2: ({ children }) => (
        <h2 className="mb-2 mt-4 text-lg font-semibold text-gray-900 first:mt-0">
            {children}
        </h2>
    ),
    h3: ({ children }) => (
        <h3 className="mb-2 mt-3 text-base font-semibold text-gray-900 first:mt-0">
            {children}
        </h3>
    ),
    p: ({ children }) => (
        <p className="mb-3 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700 last:mb-0">
            {children}
        </p>
    ),
    ul: ({ children }) => (
        <ul className="mb-3 list-disc space-y-1 pl-5 text-sm text-gray-700 last:mb-0">
            {children}
        </ul>
    ),
    ol: ({ children }) => (
        <ol className="mb-3 list-decimal space-y-1 pl-5 text-sm text-gray-700 last:mb-0">
            {children}
        </ol>
    ),
    li: ({ children }) => <li className="break-words">{children}</li>,
    a: ({ href, children }) => (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="text-indigo-600 underline underline-offset-2 hover:text-indigo-500"
        >
            {children}
        </a>
    ),
    blockquote: ({ children }) => (
        <blockquote className="mb-3 border-l-4 border-gray-200 pl-4 text-sm italic text-gray-600 last:mb-0">
            {children}
        </blockquote>
    ),
    code: ({ className, children, ...props }) => {
        const isBlock = /language-/.test(className || "");

        if (isBlock) {
            return (
                <code
                    className={`block whitespace-pre overflow-x-auto text-xs leading-5 text-gray-800 ${className || ""}`}
                    {...props}
                >
                    {children}
                </code>
            );
        }

        return (
            <code
                className="rounded bg-gray-100 px-1 py-0.5 text-[0.85em] text-gray-800"
                {...props}
            >
                {children}
            </code>
        );
    },
    pre: ({ children }) => (
        <pre className="mb-3 overflow-x-auto rounded-md border border-gray-200 bg-gray-50 p-3 last:mb-0">
            {children}
        </pre>
    ),
    table: ({ children }) => (
        <div className="mb-3 max-w-full overflow-x-auto last:mb-0">
            <table className="w-full min-w-full border-collapse border border-gray-200 text-sm">
                {children}
            </table>
        </div>
    ),
    thead: ({ children }) => (
        <thead className="bg-gray-50">{children}</thead>
    ),
    tbody: ({ children }) => <tbody>{children}</tbody>,
    tr: ({ children }) => (
        <tr className="border-b border-gray-200 align-top last:border-b-0">
            {children}
        </tr>
    ),
    th: ({ children }) => (
        <th className="whitespace-normal break-words border border-gray-200 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">
            {children}
        </th>
    ),
    td: ({ children }) => (
        <td className="whitespace-normal break-words border border-gray-200 px-3 py-2 align-top text-sm leading-6 text-gray-700">
            {children}
        </td>
    ),
    hr: () => <hr className="my-4 border-gray-200" />,
};

export default function MarkdownContent({ children, className = "" }) {
    if (!children) {
        return null;
    }

    const normalized = normalizeMarkdown(children);

    return (
        <div className={className}>
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
                {normalized}
            </ReactMarkdown>
        </div>
    );
}
