'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight, Globe } from 'lucide-react';
import type { ProjectItem } from '@/types/page';
import { useSwipe } from '@/hooks/useSwipe';

interface ProjectShowcaseProps {
    projects: ProjectItem[];
    title?: string;
    delay?: number;
}

export default function ProjectShowcase({ projects, title = 'Recent Projects', delay = 0.4 }: ProjectShowcaseProps) {
    const [index, setIndex] = useState(0);
    const strip = useRef<HTMLDivElement>(null);
    const active = projects[index] ?? projects[0];
    const step = (direction: number) => setIndex(i => (i + direction + projects.length) % projects.length);
    const swipe = useSwipe(step);

    useEffect(() => {
        const tabs = strip.current;
        const selected = tabs?.querySelector<HTMLElement>('[aria-selected="true"]');
        if (!tabs || !selected || tabs.scrollWidth <= tabs.clientWidth) return;
        tabs.scrollTo({
            left: selected.offsetLeft - (tabs.clientWidth - selected.offsetWidth) / 2,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
    }, [index]);

    const navigate = (event: KeyboardEvent) => {
        let next = index;
        switch (event.key) {
            case 'ArrowUp': case 'ArrowLeft': next--; break;
            case 'ArrowDown': case 'ArrowRight': next++; break;
            case 'Home': next = 0; break;
            case 'End': next = projects.length - 1; break;
            default: return;
        }
        event.preventDefault();
        next = (next + projects.length) % projects.length;
        setIndex(next);
        strip.current?.querySelectorAll('button')[next]?.focus({ preventScroll: true });
    };

    if (!active) return null;
    return (
        <section className="project-shelf animate-fade-up" aria-label={title} style={{ animationDelay: `${delay}s` }}>
            <div className="section-title">
                <h2>{title}</h2>
                <div className="project-steps">
                    <span>{index + 1} / {projects.length}</span>
                    <button onClick={() => step(-1)} aria-label="Previous project"><ChevronLeft size={18} /></button>
                    <button onClick={() => step(1)} aria-label="Next project"><ChevronRight size={18} /></button>
                </div>
            </div>
            <div className="project-stage">
                <div className="project-index" ref={strip} role="tablist" aria-label="Select project" onKeyDown={navigate}>
                    {projects.map((project, i) => (
                        <button key={project.title} type="button" role="tab" id={`project-tab-${i}`}
                            aria-selected={project === active} aria-controls="project-spotlight"
                            tabIndex={project === active ? 0 : -1}
                            onClick={() => setIndex(i)}>
                            {project.title}
                            <span>{project.papers?.at(-1)?.label || project.year}</span>
                        </button>
                    ))}
                </div>
                <div id="project-spotlight" role="tabpanel" aria-labelledby={`project-tab-${index}`} {...swipe}>
                    <div className="project-panel" key={active.title}>
                        <div className="project-poster">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={active.image} alt={`${active.title} project poster`} draggable={false} />
                        </div>
                        <div className="project-caption">
                            <div>
                                <div className="project-meta">
                                    <p>{active.category}</p>
                                    {active.papers && active.papers.length > 1 && active.papers.map(paper => (
                                        paper.href ? (
                                            <a key={paper.title} className="project-paper" href={paper.href}
                                                target="_blank" rel="noopener noreferrer" title={paper.title}
                                                aria-label={`${paper.label}: ${paper.title}`}>
                                                {paper.label}
                                            </a>
                                        ) : <span key={paper.title} className="project-paper">{paper.label}</span>
                                    ))}
                                </div>
                                <h3>{active.title}<span>{active.subtitle}</span></h3>
                            </div>
                            <a className="project-visit" href={active.href} target="_blank" rel="noopener noreferrer"
                                aria-label={`View ${active.title} project`}>
                                <Globe size={16} /> View project
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
