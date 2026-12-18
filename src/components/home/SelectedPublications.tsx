'use client';

import Link from 'next/link';
import { useMessages } from '@/lib/i18n/useMessages';
import type { Publication } from '@/types/publication';
import PaperRow from '@/components/publications/PaperRow';

interface SelectedPublicationsProps {
    publications: Publication[];
    title?: string;
    enableOnePageMode?: boolean;
    delay?: number;
}

export default function SelectedPublications({ publications, title, enableOnePageMode, delay = 0.2 }: SelectedPublicationsProps) {
    const messages = useMessages();
    return (
        <section className="animate-fade-up" style={{ animationDelay: `${delay}s` }}>
            <div className="section-title">
                <h2>{title || messages.home.selectedPublications}</h2>
                <Link href={enableOnePageMode ? "/#publications" : "/publications/"} className="text-accent font-medium">
                    {messages.home.viewAll}
                </Link>
            </div>
            {publications.map(pub => <PaperRow key={pub.id} pub={pub} compact />)}
        </section>
    );
}
