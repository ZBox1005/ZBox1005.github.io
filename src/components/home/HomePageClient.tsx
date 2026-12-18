'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import Profile from '@/components/home/Profile';
import About from '@/components/home/About';
import Highlights from '@/components/home/Highlights';
import { useMessages } from '@/lib/i18n/useMessages';
import './home.css';
import SelectedPublications from '@/components/home/SelectedPublications';
import News, { NewsItem } from '@/components/home/News';
import ProjectShowcase from '@/components/home/ProjectShowcase';
import WeChatModal from '@/components/home/WeChatModal';
import PublicationsList from '@/components/publications/PublicationsList';
import TextPage from '@/components/pages/TextPage';
import CardPage from '@/components/pages/CardPage';
import ExperiencePage from '@/components/pages/ExperiencePage';
import type { SiteConfig } from '@/lib/config';
import { Publication } from '@/types/publication';
import { CardItem, CardPageConfig, ExperiencePageConfig, HighlightItem, PageSectionLink, ProfileCallout, ProjectItem, PublicationPageConfig, TextPageConfig } from '@/types/page';
import { useLocaleStore } from '@/lib/stores/localeStore';

interface SectionConfig {
  id: string;
  type: 'markdown' | 'publications' | 'list' | 'projects';
  title?: string;
  source?: string;
  filter?: string;
  limit?: number;
  content?: string;
  publications?: Publication[];
  items?: NewsItem[];
  projects?: ProjectItem[];
}

type PageData =
  | { type: 'about'; id: string; sections: SectionConfig[] }
  | { type: 'publication'; id: string; config: PublicationPageConfig; publications: Publication[] }
  | { type: 'text'; id: string; config: TextPageConfig; content: string }
  | { type: 'card'; id: string; config: CardPageConfig }
  | { type: 'experience'; id: string; config: ExperiencePageConfig };

export interface HomePageLocaleData {
  author: SiteConfig['author'];
  social: SiteConfig['social'];
  features: SiteConfig['features'];
  enableOnePageMode?: boolean;
  researchInterests?: string[];
  openTo?: ProfileCallout;
  currentRoles: CardItem[];
  highlights: HighlightItem[];
  sectionLinks: PageSectionLink[];
  pagesToShow: PageData[];
}

interface HomePageClientProps {
  dataByLocale: Record<string, HomePageLocaleData>;
  defaultLocale: string;
}

export default function HomePageClient({ dataByLocale, defaultLocale }: HomePageClientProps) {
  const messages = useMessages();
  const locale = useLocaleStore((state) => state.locale);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [wechatOpen, setWechatOpen] = useState(false);
  const fallback = dataByLocale[defaultLocale] || Object.values(dataByLocale)[0];
  const data = dataByLocale[locale] || fallback;
  const openWeChat = useCallback(() => setWechatOpen(true), []);
  const closeWeChat = useCallback(() => setWechatOpen(false), []);

  useEffect(() => {
    const updateVisibility = () => setShowBackToTop(window.scrollY > 700);
    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => window.removeEventListener('scroll', updateVisibility);
  }, []);

  if (!data) {
    return null;
  }

  return (
    <>
    <div className="home">
      {data.pagesToShow.map((page) => (
        <section
          key={page.id}
          id={page.type === 'about' && page.sections.some((section) => section.id === page.id) ? undefined : page.id}
          className={page.type === 'about' ? 'home-sections' : 'home-width py-10 scroll-mt-24'}
        >
          {page.type === 'about' && page.sections.map((section: SectionConfig, index: number) => {
            const delay = Math.min(0.08 * index, 0.2);
            switch (section.type) {
              case 'markdown':
                if (section.id === 'about') return (
                  <Profile
                    key={section.id}
                    author={data.author}
                    social={data.social}
                    currentRoles={data.currentRoles}
                    openTo={data.openTo}
                    researchInterests={data.researchInterests}
                    highlightsEnabled={data.highlights.length > 0}
                    sectionLinks={data.sectionLinks}
                    onOpenWeChat={openWeChat}
                  >
                    <About content={section.content || ''} title={section.title} delay={0} onOpenWeChat={openWeChat} />
                  </Profile>
                );
                return (
                  <div key={section.id} id={section.id} className="home-width home-section scroll-mt-24">
                    <About
                      content={section.content || ''}
                      title={section.title}
                      delay={delay}
                      onOpenWeChat={openWeChat}
                    />
                  </div>
                );
              case 'publications':
                return (
                  <div key={section.id} id={section.id} className="home-width home-section scroll-mt-24">
                    <SelectedPublications
                      publications={section.publications || []}
                      title={section.title}
                      enableOnePageMode={data.enableOnePageMode}
                      delay={delay}
                    />
                  </div>
                );
              case 'list':
                return (
                  <div key={section.id} id={section.id} className={`home-width home-section scroll-mt-24 ${data.highlights.length ? 'home-updates' : ''}`}>
                    <News
                      items={section.items || []}
                      title={section.title}
                      delay={delay}
                    />
                    {data.highlights.length > 0 && (
                      <Highlights items={data.highlights} title={messages.profile.highlights} />
                    )}
                  </div>
                );
              case 'projects':
                return (
                  <div key={section.id} id={section.id} className="home-width home-section scroll-mt-24">
                    <ProjectShowcase
                      projects={section.projects || []}
                      title={section.title}
                      delay={delay}
                    />
                  </div>
                );
              default:
                return null;
            }
          })}
          {page.type === 'publication' && (
            <PublicationsList
              config={page.config}
              publications={page.publications}
              embedded={true}
            />
          )}
          {page.type === 'text' && (
            <TextPage
              config={page.config}
              content={page.content}
              embedded={true}
            />
          )}
          {page.type === 'card' && (
            <CardPage
              config={page.config}
              embedded={true}
            />
          )}
          {page.type === 'experience' && (
            <ExperiencePage
              config={page.config}
              embedded={true}
            />
          )}
        </section>
      ))}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.9 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-5 right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-neutral-200/80 bg-background/90 text-neutral-600 shadow-lg backdrop-blur-xl transition-colors hover:border-accent/40 hover:text-accent lg:hidden dark:border-white/10 dark:text-neutral-400"
            aria-label="Back to top"
            title="Back to top"
          >
            <ArrowUp className="h-4 w-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
    {typeof data.social.wechat === 'string' && (
      <WeChatModal
        open={wechatOpen}
        qrSrc={data.social.wechat}
        onClose={closeWeChat}
      />
    )}
    </>
  );
}
