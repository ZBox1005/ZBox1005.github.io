'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { AcademicCapIcon, EnvelopeIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { BrainCircuit, Check, Copy, FileText, Github, HeartPulse, Linkedin, ScanEye, ShieldCheck } from 'lucide-react';
import type { SiteConfig } from '@/lib/config';
import type { CardItem, PageSectionLink, ProfileCallout } from '@/types/page';
import { useMessages } from '@/lib/i18n/useMessages';
import { WeChatIcon, XIcon } from '@/components/ui/Icons';
import Ridgeline from './Ridgeline';

// Custom ORCID icon component
const OrcidIcon = ({ className }: { className?: string }) => (
    <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 0 1-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.562 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-2.016-1.284-3.722-4.097-3.722h-2.222z" />
    </svg>
);

interface ProfileProps {
    author: SiteConfig['author'];
    social: SiteConfig['social'];
    openTo?: ProfileCallout;
    currentRoles: CardItem[];
    researchInterests?: string[];
    sectionLinks: PageSectionLink[];
    highlightsEnabled: boolean;
    onOpenWeChat: () => void;
    children: ReactNode;
}

function ContactBar({ social, openTo, onOpenWeChat }: Pick<ProfileProps, 'social' | 'openTo' | 'onOpenWeChat'>) {
    const messages = useMessages();
    const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
    const copyEmail = async () => {
        if (!social.email) return;
        try {
            await navigator.clipboard.writeText(social.email);
            setCopyState('copied');
        } catch {
            setCopyState('failed');
        }
        setTimeout(() => setCopyState('idle'), 2200);
    };
    const profiles = [
        { name: 'Google Scholar', href: social.google_scholar, Icon: AcademicCapIcon },
        { name: 'ORCID', href: social.orcid, Icon: OrcidIcon },
        { name: 'GitHub', href: social.github, Icon: Github },
        { name: 'LinkedIn', href: social.linkedin, Icon: Linkedin },
        { name: 'X', href: social.x, Icon: XIcon },
    ];

    return (
        <div className="contact-bar">
            <div className="contact-actions">
                {social.email && (
                    <div className="email-action">
                        <a href={`mailto:${social.email}`} title={social.email}>
                            <EnvelopeIcon /> Email me
                        </a>
                        <button type="button" onClick={copyEmail} aria-label="Copy email address" title={`Copy ${social.email}`}>
                            {copyState === 'copied' ? <Check /> : <Copy />}
                        </button>
                        <span role="status" className="email-feedback" data-active={copyState !== 'idle'}>
                            {copyState === 'copied' ? 'Email copied' : social.email}
                        </span>
                    </div>
                )}
                {openTo?.href && (
                    <a className="cv-action" href={openTo.href} target="_blank" rel="noopener noreferrer">
                        <FileText /> View CV
                    </a>
                )}
            </div>
            <div className="profile-links">
                {(social.location || social.location_details) && (
                    <Popover>
                        <PopoverButton aria-label={messages.profile.location} title={social.location}>
                            <MapPinIcon />
                        </PopoverButton>
                        <PopoverPanel anchor="top" className="address-popup">
                            <strong>{messages.profile.workAddress}</strong>
                            {social.location_details?.map(line => <p key={line}>{line}</p>) ?? social.location}
                            {social.location_url && <a href={social.location_url} target="_blank" rel="noopener noreferrer">{messages.profile.googleMap}</a>}
                        </PopoverPanel>
                    </Popover>
                )}
                {profiles.map(({ name, href, Icon }) => typeof href === 'string' && href && (
                    <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name} title={name}>
                        <Icon className="social-icon" />
                    </a>
                ))}
                {social.wechat && (
                    <button type="button" aria-label={messages.profile.wechat} title={messages.profile.wechat}
                        aria-haspopup="dialog" onClick={onOpenWeChat}>
                        <WeChatIcon />
                    </button>
                )}
            </div>
        </div>
    );
}

const focusIcons = [ShieldCheck, BrainCircuit, ScanEye, HeartPulse];

export default function Profile({
    author, social, openTo, currentRoles, researchInterests, sectionLinks, highlightsEnabled, onOpenWeChat, children,
}: ProfileProps) {
    const messages = useMessages();
    return (
        <section className="intro scroll-mt-24" id="about" aria-labelledby="profile-name">
            <Ridgeline />
            <div className="home-width intro-grid">
                <header className="intro-heading">
                    {openTo && (
                        <a className="availability" href={openTo.href} target="_blank" rel="noopener noreferrer">
                            <span aria-hidden="true" />{openTo.label}
                        </a>
                    )}
                    <h1 id="profile-name">{author.name}</h1>
                </header>
                <div className="portrait-stage">
                    <div className="portrait">
                        <Image src={author.avatar} alt={author.name} width={420} height={420} priority />
                    </div>
                    {researchInterests && researchInterests.length > 0 && (
                        <div className="research-focus">
                            <h2>{messages.profile.researchInterests}</h2>
                            <ul>
                                {researchInterests.map((interest, index) => {
                                    const Icon = focusIcons[index];
                                    return (
                                        <li key={interest}>
                                            {Icon && <Icon aria-hidden="true" />}
                                            {interest}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    )}
                </div>
                <div className="intro-details">
                    {currentRoles.length > 0 && (
                        <div className="appointments" aria-label={messages.profile.currently}>
                            {[...currentRoles].reverse().map(role => (
                                <a key={role.title} href={role.profile_url ?? '/experience/'} title={`${role.title} · ${role.subtitle}`}
                                    target={role.profile_url ? '_blank' : undefined} rel="noopener noreferrer">
                                    {role.image && <Image src={role.image} width={22} height={22} alt="" />}
                                    <span>{role.profile_label || [role.title, role.subtitle].filter(Boolean).join(' · ')}</span>
                                </a>
                            ))}
                        </div>
                    )}
                    <div className="intro-bio">{children}</div>
                    <ContactBar social={social} openTo={openTo} onOpenWeChat={onOpenWeChat} />
                    {!highlightsEnabled && (
                        <nav className="intro-index" aria-label={messages.profile.onThisPage}>
                            {sectionLinks.map(link => <a key={link.id} href={`#${link.id}`}>{link.label}</a>)}
                        </nav>
                    )}
                </div>
            </div>
        </section>
    );
}
