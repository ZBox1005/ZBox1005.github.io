'use client';

import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { HighlightItem } from '@/types/page';
import { useSwipe } from '@/hooks/useSwipe';

interface HighlightsProps {
    items: HighlightItem[];
    title: string;
}

export default function Highlights({ items, title }: HighlightsProps) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [hovered, setHovered] = useState(false);
    const swipe = useSwipe(step => setIndex(i => (i + step + items.length) % items.length));
    if (!items.length) return null;

    const current = index % items.length;
    return (
        <section className="highlights" aria-roledescription="carousel" aria-label={title}
            onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true); }}
            onPointerLeave={() => setHovered(false)}
            onFocus={event => { if (event.target.closest('.highlight-story')) setPaused(true); }}>
            <div className="section-title">
                <h2>{title}</h2>
                {items.length > 1 && (
                    <div className="highlight-controls">
                        {items.map((item, i) => (
                            <button key={item.title} type="button" aria-label={item.title} title={item.title}
                                aria-current={current === i ? 'true' : undefined}
                                onClick={() => setIndex(i)}>
                                <span>
                                    {current === i && (
                                        <span className="highlight-progress"
                                            style={{ animationPlayState: paused || hovered ? 'paused' : 'running' }}
                                            onAnimationEnd={() => setIndex((current + 1) % items.length)}
                                        />
                                    )}
                                </span>
                            </button>
                        ))}
                        <button className="highlight-play" type="button" onClick={() => setPaused(!paused)}
                            aria-label={paused ? 'Play highlights' : 'Pause highlights'}>
                            {paused ? <Play size={15} /> : <Pause size={15} />}
                        </button>
                    </div>
                )}
            </div>
            {/* Stack slides to reserve the tallest caption's height even during a crossfade. */}
            <div className="grid touch-pan-y" {...swipe}>
                {items.map((item, i) => (
                    <a key={item.title} className="highlight-story" inert={current !== i}
                        href={item.href} target="_blank" rel="noopener noreferrer">
                        <div className="highlight-picture">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={item.image} alt={item.alt || item.title} decoding="async" />
                            {item.tag && <span>{item.tag}</span>}
                            {item.inset && (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img src={item.inset} className="highlight-inset" alt="" />
                            )}
                        </div>
                        <p className="story-byline">{[item.venue, item.date].filter(Boolean).join('  ·  ')}</p>
                        <h3>{item.title}</h3>
                        {item.description && <p className="story-caption">{item.description}</p>}
                    </a>
                ))}
            </div>
        </section>
    );
}
