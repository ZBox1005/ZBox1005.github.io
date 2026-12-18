'use client';

import { useRef, useState } from 'react';
import { BookOpen, Check, Copy, FileText, Github, Globe, Maximize2, Newspaper, X } from 'lucide-react';
import { shortVenue } from '@/lib/utils';
import { useMessages } from '@/lib/i18n/useMessages';
import type { Publication } from '@/types/publication';
import { ArxivIcon, SyncedIcon } from '@/components/ui/Icons';
import FormattedBibTeXText from './FormattedBibTeXText';
import './papers.css';

function PaperFigure({ src, title }: { src: string; title: string }) {
    const modal = useRef<HTMLDialogElement>(null);
    const url = src.startsWith('/') ? src : '/papers/' + src;
    return (
        <>
            <button type="button" className="paper-figure" aria-label={`Enlarge figure: ${title}`}
                aria-haspopup="dialog" onClick={() => modal.current?.showModal()}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={title} loading="lazy" />
                <span><Maximize2 size={16} /></span>
            </button>
            <dialog ref={modal} className="figure-dialog" aria-label={title}
                onClick={e => { if (e.target === e.currentTarget) modal.current?.close(); }}>
                <button type="button" aria-label="Close figure" onClick={() => modal.current?.close()}><X /></button>
                {/* The figure links to the unscaled original, useful on small screens. */}
                <a href={url} target="_blank" rel="noopener noreferrer" title="Open original image">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={title} loading="lazy" />
                </a>
            </dialog>
        </>
    );
}

function Citation({ value }: { value: string }) {
    const messages = useMessages();
    const [state, setState] = useState<'ready' | 'copied' | 'failed'>('ready');
    async function copy() {
        try {
            await navigator.clipboard.writeText(value);
            setState('copied');
        } catch {
            setState('failed');
        }
        setTimeout(() => setState('ready'), 2200);
    }
    return (
        <div className="paper-citation">
            <button type="button" onClick={copy} aria-label={messages.common.copyToClipboard} title={messages.common.copyToClipboard}>
                {state === 'copied' ? <Check size={16} /> : <Copy size={16} />}
            </button>
            <span aria-live="polite">{state === 'failed' && 'Select the citation below to copy it manually.'}</span>
            <pre>{value}</pre>
        </div>
    );
}

export default function PaperRow({ pub, compact = false }: { pub: Publication; compact?: boolean }) {
    const messages = useMessages();
    const [panel, setPanel] = useState<'abstract' | 'bibtex' | null>(null);
    const paperUrl = pub.url || (pub.doi ? `https://doi.org/${pub.doi}` : undefined);
    const venue = pub.journal || pub.conference || '';
    const title = <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />;
    return (
        <article className="paper-row">
            {pub.preview && <PaperFigure src={pub.preview} title={pub.title} />}
            <div className="paper-body">
                <div className="paper-venue">
                    {venue && <span title={venue}>{compact ? shortVenue(venue) : venue}</span>}
                    <time>{pub.year}</time>
                    {pub.award && <strong>🏆 {pub.award}</strong>}
                </div>
                <h3>{paperUrl ? <a href={paperUrl} target="_blank" rel="noopener noreferrer">{title}</a> : title}</h3>
                <p className="paper-authors">
                    {pub.authors.map((a, i) => (
                        <span key={`${a.name}-${i}`}>
                            {i > 0 && ', '}
                            <span className={a.isHighlighted ? 'paper-self' : undefined}>
                                {a.name}{a.isCoAuthor && <sup>*</sup>}{a.isCorresponding && <sup>†</sup>}
                            </span>
                        </span>
                    ))}
                </p>
                {pub.description && <p className="paper-summary">{pub.description}</p>}
                <div className="paper-actions">
                    {paperUrl && (
                        <a href={paperUrl} target="_blank" rel="noopener noreferrer">
                            {paperUrl.includes('arxiv.org') ? <ArxivIcon /> : <FileText />} Paper
                        </a>
                    )}
                    {pub.code && <a href={pub.code} target="_blank" rel="noopener noreferrer"><Github />{messages.publications.code}</a>}
                    {pub.project && <a href={pub.project} target="_blank" rel="noopener noreferrer"><Globe />Project</a>}
                    {pub.press && (
                        <a href={pub.press} target="_blank" rel="noopener noreferrer"
                            title={pub.pressName === 'Synced' ? '机器之心 (Synced) coverage' : 'Press coverage'}>
                            {pub.pressName === 'Synced' ? <SyncedIcon /> : <Newspaper />}{pub.pressName || 'Press'}
                        </a>
                    )}
                    {pub.abstract && (
                        <button type="button" aria-expanded={panel === 'abstract'} onClick={() => setPanel(panel === 'abstract' ? null : 'abstract')}>
                            <FileText />{messages.publications.abstract}
                        </button>
                    )}
                    {pub.bibtex && (
                        <button type="button" aria-expanded={panel === 'bibtex'} onClick={() => setPanel(panel === 'bibtex' ? null : 'bibtex')}>
                            <BookOpen />{messages.publications.bibtex}
                        </button>
                    )}
                </div>
                {panel === 'abstract' && <p className="paper-summary">{pub.abstract}</p>}
                {panel === 'bibtex' && pub.bibtex && <Citation value={pub.bibtex} />}
            </div>
        </article>
    );
}
