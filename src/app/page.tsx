import { getConfig } from '@/lib/config';
import { getMarkdownContent, getBibtexContent, getTomlContent, getPageConfig } from '@/lib/content';
import { parseBibTeX } from '@/lib/bibtexParser';
import { shortVenue } from '@/lib/utils';
import HomePageClient, { type HomePageLocaleData } from '@/components/home/HomePageClient';
import { Publication } from '@/types/publication';
import { BasePageConfig, PublicationPageConfig, TextPageConfig, CardPageConfig, CardItem, HighlightItem, ProfileCallout, ProjectItem, ExperiencePageConfig } from '@/types/page';
import { getRuntimeI18nConfig } from '@/lib/i18n/config';
import { resolveExperiencePage } from '@/lib/experience';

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

interface NewsItem {
  date: string;
  content: string;
}

type PageData =
  | { type: 'about'; id: string; sections: SectionConfig[] }
  | { type: 'publication'; id: string; config: PublicationPageConfig; publications: Publication[] }
  | { type: 'text'; id: string; config: TextPageConfig; content: string }
  | { type: 'card'; id: string; config: CardPageConfig }
  | { type: 'experience'; id: string; config: ExperiencePageConfig };

function processSections(sections: SectionConfig[], locale?: string): SectionConfig[] {
  const allPubs = sections.some(s => s.type === 'publications' || s.type === 'projects')
    ? parseBibTeX(getBibtexContent('publications.bib', locale), locale)
    : [];
  return sections.map((section: SectionConfig) => {
    switch (section.type) {
      case 'markdown':
        return {
          ...section,
          content: section.source ? getMarkdownContent(section.source, locale) : '',
        };
      case 'publications': {
        const filteredPubs = section.filter === 'selected'
          ? allPubs.filter((p) => p.selected)
          : allPubs;
        return {
          ...section,
          publications: filteredPubs.slice(0, section.limit || 5),
        };
      }
      case 'list': {
        const newsData = section.source ? getTomlContent<{ news: NewsItem[] }>(section.source, locale) : null;
        return {
          ...section,
          items: newsData?.news || [],
        };
      }
      case 'projects': {
        type ProjectConfig = ProjectItem & { publications?: string[] };
        const projectData = section.source
          ? getTomlContent<{ projects: ProjectConfig[] }>(section.source, locale)
          : null;
        return {
          ...section,
          projects: (projectData?.projects || []).map(({ publications = [], ...project }) => {
            const papers = publications.flatMap(id => {
              const paper = allPubs.find(p => p.id === id);
              if (!paper) {
                console.warn(`Unknown publication "${id}" for project ${project.title}`);
                return [];
              }
              return [paper];
            }).sort((a, b) => a.year - b.year).map(paper => ({
              label: [shortVenue(paper.journal || paper.conference || ''), paper.year].filter(Boolean).join(' '),
              title: paper.title,
              href: paper.url || (paper.doi ? `https://doi.org/${paper.doi}` : undefined),
            }));
            return { ...project, papers };
          }),
        };
      }
      default:
        return section;
    }
  });
}

function loadCurrentRoles(locale?: string): CardItem[] {
  const currentDatePattern = /\bpresent\b|\bcurrent\b|\bnow\b|至今|当前/i;
  const sources = ['research-experience', 'education'];

  return sources
    .flatMap((source) => {
      const config = getPageConfig<CardPageConfig>(source, locale);
      return config?.type === 'card' ? config.items : [];
    })
    .filter((item) => item.date && currentDatePattern.test(item.date))
    .slice(0, 2);
}

/** Sidebar highlights. Empty (file missing, `enabled = false`, or no cards) means the
 *  sidebar falls back to the "On This Page" list. */
function loadHighlights(locale?: string): HighlightItem[] {
  const data = getTomlContent<{ enabled?: boolean; highlights?: HighlightItem[] }>('highlights.toml', locale);
  if (!data || data.enabled === false) return [];
  return (data.highlights || []).filter((item) => item.title && item.image);
}

function loadPageDataForLocale(locale: string | undefined): HomePageLocaleData {
  const localeConfig = getConfig(locale);
  const enableOnePageMode = localeConfig.features.enable_one_page_mode;

  const aboutConfig = getPageConfig<{ profile?: { research_interests?: string[]; open_to?: ProfileCallout }; sections?: SectionConfig[] }>('about', locale);
  const researchInterests = aboutConfig?.profile?.research_interests;
  const openTo = aboutConfig?.profile?.open_to?.label ? aboutConfig.profile.open_to : undefined;
  const sectionLinks = (aboutConfig?.sections || []).map((section) => ({
    id: section.id,
    label: section.title || section.id,
  }));

  let pagesToShow: PageData[] = [];

  if (enableOnePageMode) {
    pagesToShow = localeConfig.navigation
      .filter((item) => item.type === 'page')
      .map((item) => {
        const rawConfig = getPageConfig(item.target, locale);
        if (!rawConfig) return null;

        const pageConfig = rawConfig as BasePageConfig;

        if (pageConfig.type === 'about' || 'sections' in (rawConfig as object)) {
          return {
            type: 'about',
            id: item.target,
            sections: processSections((rawConfig as { sections: SectionConfig[] }).sections || [], locale),
          } as PageData;
        }

        if (pageConfig.type === 'publication') {
          const pubConfig = pageConfig as PublicationPageConfig;
          const bibtex = getBibtexContent(pubConfig.source, locale);
          return {
            type: 'publication',
            id: item.target,
            config: pubConfig,
            publications: parseBibTeX(bibtex, locale),
          } as PageData;
        }

        if (pageConfig.type === 'text') {
          const textConfig = pageConfig as TextPageConfig;
          return {
            type: 'text',
            id: item.target,
            config: textConfig,
            content: getMarkdownContent(textConfig.source, locale),
          } as PageData;
        }

        if (pageConfig.type === 'card') {
          return {
            type: 'card',
            id: item.target,
            config: pageConfig as CardPageConfig,
          } as PageData;
        }

        if (pageConfig.type === 'experience') {
          return {
            type: 'experience',
            id: item.target,
            config: resolveExperiencePage(pageConfig as ExperiencePageConfig, locale),
          } as PageData;
        }

        return null;
      })
      .filter((item): item is PageData => item !== null);
  } else if (aboutConfig) {
    pagesToShow = [{
      type: 'about',
      id: 'about',
      sections: processSections(aboutConfig.sections || [], locale),
    }];
  }

  return {
    author: localeConfig.author,
    social: localeConfig.social,
    features: localeConfig.features,
    enableOnePageMode,
    researchInterests,
    openTo,
    currentRoles: loadCurrentRoles(locale),
    highlights: loadHighlights(locale),
    sectionLinks,
    pagesToShow,
  };
}

export default function Home() {
  const baseConfig = getConfig();
  const runtimeI18n = getRuntimeI18nConfig(baseConfig.i18n);
  const targetLocales = runtimeI18n.enabled ? runtimeI18n.locales : [runtimeI18n.defaultLocale];

  const dataByLocale: Record<string, HomePageLocaleData> = {};

  for (const locale of targetLocales) {
    dataByLocale[locale] = loadPageDataForLocale(locale);
  }

  if (!dataByLocale[runtimeI18n.defaultLocale]) {
    dataByLocale[runtimeI18n.defaultLocale] = loadPageDataForLocale(undefined);
  }

  return <HomePageClient dataByLocale={dataByLocale} defaultLocale={runtimeI18n.defaultLocale} />;
}
