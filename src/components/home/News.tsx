'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useMessages } from '@/lib/i18n/useMessages';

export interface NewsItem {
    date: string;
    content: string;
}

interface NewsProps {
    items: NewsItem[];
    title?: string;
    delay?: number;
}

const newsMarkdownComponents = {
    p: ({ children }: React.ComponentProps<'p'>) => <>{children}</>,
    a: ({ children, href }: React.ComponentProps<'a'>) => (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent font-medium transition-all duration-200 rounded hover:bg-accent/10 hover:shadow-sm [&_strong]:text-inherit"
        >{children}</a>
    ),
    strong: ({ children }: React.ComponentProps<'strong'>) => <strong className="font-semibold text-primary">{children}</strong>,
    em: ({ children }: React.ComponentProps<'em'>) => <em className="italic text-neutral-600 dark:text-neutral-400">{children}</em>,
    code: ({ children }: React.ComponentProps<'code'>) => (
        <code className="px-1 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-[0.95em]">{children}</code>
    ),
};

export default function News({ items, title, delay = 0.3 }: NewsProps) {
    const messages = useMessages();
    const resolvedTitle = title || messages.home.news;
    const [expanded, setExpanded] = useState(false);
    const visibleItems = expanded ? items : items.slice(0, 5);
    const hasMoreItems = items.length > 5;

    return (
        <motion.section
            className="animate-fade-up"
            style={{ animationDelay: `${delay}s` }}
        >
            <div className="section-title">
                <h2 className="text-2xl font-serif font-bold text-primary">{resolvedTitle}</h2>
                {/* Lives in the header (like "View All" on Selected Publications) so the
                    list doesn't need a button row of its own underneath. */}
                {hasMoreItems && (
                    <button
                        type="button"
                        onClick={() => setExpanded((current) => !current)}
                        aria-expanded={expanded}
                        aria-controls="news-feed"
                        className="inline-flex flex-shrink-0 items-center gap-1 rounded text-sm font-medium text-accent transition-all duration-200 hover:bg-accent/10 hover:text-accent-dark hover:shadow-sm"
                    >
                        {expanded ? 'Show less' : 'All news'}
                        <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
                    </button>
                )}
            </div>
            <ol id="news-feed" className="news-feed">
                {visibleItems.map((item, index) => (
                    <li key={`${item.date}-${index}`}>
                        <time dateTime={item.date}>
                            {new Date(item.date + '-01T00:00:00Z').toLocaleDateString('en-US', {
                                month: 'short', year: 'numeric', timeZone: 'UTC',
                            })}
                        </time>
                        <div>
                            <ReactMarkdown components={newsMarkdownComponents}>{item.content}</ReactMarkdown>
                        </div>
                    </li>
                ))}
            </ol>
        </motion.section>
    );
}
