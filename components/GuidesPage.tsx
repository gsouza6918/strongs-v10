import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Search,
  Dumbbell,
  UserPlus,
} from 'lucide-react';
import {
  GUIDE_CATEGORIES,
  GuideCategory,
  SeoGuide,
  TOP_ELEVEN_GUIDES,
  getGuideBySlug,
} from '../data/seoGuides';
import { Button } from './Button';

interface GuidesPageProps {
  selectedSlug: string | null;
  onNavigate: (page: string, param?: string) => void;
  onTrackGuideRead?: (guideTitle: string, slug: string) => void;
}

const SITE_URL = 'https://strongsbrazil.com';
const OG_IMAGE = 'https://i.imgur.com/zAy9Smg.png';

export const GuidesPage: React.FC<GuidesPageProps> = ({
  selectedSlug,
  onNavigate,
  onTrackGuideRead,
}) => {
  const [activeCategory, setActiveCategory] = useState<GuideCategory | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const activeGuide = useMemo(() => getGuideBySlug(selectedSlug), [selectedSlug]);

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOP_ELEVEN_GUIDES.filter((guide) => {
      if (activeCategory !== 'ALL' && guide.category !== activeCategory) return false;
      if (!q) return true;
      return (
        guide.title.toLowerCase().includes(q) ||
        guide.excerpt.toLowerCase().includes(q) ||
        guide.keywords.some((k) => k.toLowerCase().includes(q)) ||
        guide.sections.some((s) => s.heading.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, searchQuery]);

  const openGuide = (guide: SeoGuide) => {
    setOpenFaqIdx(0);
    onTrackGuideRead?.(guide.shortTitle, guide.slug);
    onNavigate('guide-detail', guide.slug);
  };

  // --- SINGLE GUIDE READER VIEW (/guias/<slug>) ---
  if (activeGuide) {
    const canonicalUrl = `${SITE_URL}/guias/${activeGuide.slug}`;
    const relatedGuides = TOP_ELEVEN_GUIDES.filter((g) => g.slug !== activeGuide.slug)
      .sort((a, b) => (a.category === activeGuide.category ? -1 : b.category === activeGuide.category ? 1 : 0))
      .slice(0, 3);

    const articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: activeGuide.title,
      description: activeGuide.metaDescription,
      image: OG_IMAGE,
      datePublished: activeGuide.updatedAt,
      dateModified: activeGuide.updatedAt,
      inLanguage: 'pt-BR',
      author: {
        '@type': 'Organization',
        name: 'Strongs Brazil',
        url: SITE_URL,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Strongs Brazil',
        logo: {
          '@type': 'ImageObject',
          url: OG_IMAGE,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
      keywords: activeGuide.keywords.join(', '),
    };

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Guias Top Eleven', item: `${SITE_URL}/guias` },
        { '@type': 'ListItem', position: 3, name: activeGuide.shortTitle, item: canonicalUrl },
      ],
    };

    const faqSchema =
      activeGuide.faqs.length > 0
        ? {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: activeGuide.faqs.map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: f.answer,
              },
            })),
          }
        : null;

    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
        <Helmet>
          <title>{activeGuide.metaTitle}</title>
          <meta name="description" content={activeGuide.metaDescription} />
          <meta name="keywords" content={activeGuide.keywords.join(', ')} />
          <link rel="canonical" href={canonicalUrl} />
          <meta property="og:type" content="article" />
          <meta property="og:title" content={activeGuide.metaTitle} />
          <meta property="og:description" content={activeGuide.metaDescription} />
          <meta property="og:url" content={canonicalUrl} />
          <meta property="og:image" content={OG_IMAGE} />
          <meta name="twitter:title" content={activeGuide.metaTitle} />
          <meta name="twitter:description" content={activeGuide.metaDescription} />
          <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
          <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
          {faqSchema && <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>}
        </Helmet>

        {/* Breadcrumb & Back */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a
            href="/guias"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('guides');
            }}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-strongs-gold transition-colors"
          >
            <ArrowLeft size={15} /> Voltar para todos os guias
          </a>

          <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-1.5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="hover:text-slate-300"
            >
              Início
            </a>
            <span aria-hidden="true">/</span>
            <a
              href="/guias"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('guides');
              }}
              className="hover:text-slate-300"
            >
              Guias Top Eleven
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-slate-300">{activeGuide.category}</span>
          </nav>
        </div>

        {/* Article Surface */}
        <article className="bg-strongs-surface border border-white/[0.08] rounded-2xl p-6 sm:p-10 space-y-8">
          <header className="space-y-4 pb-6 border-b border-white/[0.08]">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="text-strongs-gold font-semibold">{activeGuide.category}</span>
              <span aria-hidden="true">·</span>
              <span>{activeGuide.readTime}</span>
              <span aria-hidden="true">·</span>
              <span>Atualizado em {new Date(activeGuide.updatedAt + 'T12:00:00').toLocaleDateString('pt-BR')}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl md:text-[2.6rem] font-bold text-white leading-[1.05] tracking-tight">
              {activeGuide.title}
            </h1>

            <p className="text-base text-slate-300 leading-relaxed max-w-3xl">
              {activeGuide.excerpt}
            </p>
          </header>

          {/* Sections */}
          <div className="space-y-8">
            {activeGuide.sections.map((section, idx) => (
              <section key={idx} className="space-y-3.5">
                <h2 className="font-display text-2xl font-bold text-white tracking-tight">
                  {section.heading}
                </h2>

                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="text-[15px] text-slate-300 leading-relaxed">
                    {p}
                  </p>
                ))}

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2 pl-5 list-disc text-[15px] text-slate-300 leading-relaxed">
                    {section.bullets.map((item, bIdx) => {
                      const colonIdx = item.indexOf(':');
                      if (colonIdx > 0 && colonIdx < 55) {
                        return (
                          <li key={bIdx}>
                            <strong className="text-white">{item.slice(0, colonIdx + 1)}</strong>
                            {item.slice(colonIdx + 1)}
                          </li>
                        );
                      }
                      return <li key={bIdx}>{item}</li>;
                    })}
                  </ul>
                )}

                {section.table && (
                  <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-strongs-darker mt-3">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-white/[0.08] bg-white/[0.03]">
                          {section.table.headers.map((header, hIdx) => (
                            <th
                              key={hIdx}
                              className="px-4 py-3 text-xs font-bold text-strongs-gold uppercase tracking-wider whitespace-nowrap"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-white/[0.02]">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                                  cIdx === 0 ? 'font-semibold text-white whitespace-nowrap' : 'text-slate-300'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Action CTA Block */}
          <div className="rounded-xl bg-strongs-darker border border-strongs-gold/25 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-display text-2xl font-bold text-white">
                Coloque esse guia em prática agora
              </h3>
              <p className="text-sm text-slate-400">
                Use nosso Simulador gratuito ou inscreva seu clube no Recrutamento da Strongs Brazil.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Button onClick={() => onNavigate(activeGuide.primaryCta.page)}>
                <Dumbbell size={15} /> {activeGuide.primaryCta.label}
              </Button>
              <Button
                variant="secondary"
                onClick={() => onNavigate(activeGuide.secondaryCta.page)}
              >
                <UserPlus size={15} /> {activeGuide.secondaryCta.label}
              </Button>
            </div>
          </div>

          {/* FAQ Accordion */}
          {activeGuide.faqs.length > 0 && (
            <section className="space-y-3 pt-2 border-t border-white/[0.08]">
              <h2 className="font-display text-2xl font-bold text-white">
                Perguntas Frequentes
              </h2>
              <div className="divide-y divide-white/[0.08] border border-white/[0.08] rounded-xl bg-strongs-darker">
                {activeGuide.faqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={idx}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-4 text-sm font-semibold text-white hover:text-strongs-gold transition-colors"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          size={16}
                          className={`shrink-0 text-slate-400 transition-transform ${
                            isOpen ? 'rotate-180 text-strongs-gold' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 text-sm text-slate-300 leading-relaxed">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </article>

        {/* Related Guides */}
        <section className="space-y-4">
          <h3 className="font-display text-2xl font-bold text-white">
            Continue aprendendo sobre Top Eleven
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedGuides.map((guide) => (
              <a
                key={guide.slug}
                href={`/guias/${guide.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  openGuide(guide);
                }}
                className="bg-strongs-surface border border-white/[0.08] hover:border-strongs-gold/50 rounded-xl p-5 flex flex-col transition-colors group"
              >
                <div className="text-xs text-slate-400 mb-1.5">
                  <span className="text-strongs-gold font-medium">{guide.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{guide.readTime}</span>
                </div>
                <h4 className="font-display text-xl font-bold text-white group-hover:text-strongs-gold transition-colors leading-snug">
                  {guide.shortTitle}
                </h4>
                <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                  {guide.excerpt}
                </p>
                <span className="mt-auto pt-3 inline-flex items-center gap-1 text-xs font-semibold text-strongs-gold">
                  Ler guia <ChevronRight size={13} />
                </span>
              </a>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // --- GUIDES HUB VIEW (/guias) ---
  const hubCanonical = `${SITE_URL}/guias`;
  const hubTitle = 'Guias de Top Eleven Brasil: Treinos, Atributos, Táticas e Mutantes | Strongs Brazil';
  const hubDesc =
    'Biblioteca oficial de guias de Top Eleven em português: simulador de treinos, atributos brancos e cinzas, regra dos 180%, fast trainers, maletas verdes, táticas e confederações.';

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Guias Oficiais de Top Eleven — Strongs Brazil',
    description: hubDesc,
    url: hubCanonical,
    inLanguage: 'pt-BR',
    hasPart: TOP_ELEVEN_GUIDES.map((g) => ({
      '@type': 'Article',
      headline: g.title,
      url: `${SITE_URL}/guias/${g.slug}`,
      description: g.metaDescription,
    })),
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <Helmet>
        <title>{hubTitle}</title>
        <meta name="description" content={hubDesc} />
        <meta
          name="keywords"
          content="guias top eleven, dicas top eleven brasil, simulador de treinos top eleven, atributos brancos e cinzas top eleven, regra dos 180 top eleven, jogadores mutantes top eleven, fast trainer top eleven, maletas verdes top eleven, taticas top eleven, confederacoes top eleven, strongs brazil"
        />
        <link rel="canonical" href={hubCanonical} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={hubTitle} />
        <meta property="og:description" content={hubDesc} />
        <meta property="og:url" content={hubCanonical} />
        <meta property="og:image" content={OG_IMAGE} />
        <script type="application/ld+json">{JSON.stringify(collectionSchema)}</script>
      </Helmet>

      {/* Hub Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-white/[0.08]">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs text-strongs-gold font-semibold flex items-center gap-2">
            <BookOpen size={14} />
            <span>Biblioteca Oficial Top Eleven Brasil</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight leading-none">
            Guias Completos de <span className="text-strongs-gold">Top Eleven</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Tudo o que você precisa para dominar o jogo: planilha de treinos, atributos brancos e
            cinzas, regra dos 180%, fast trainers, maletas verdes, táticas e confederações de elite.
          </p>
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar tema (ex: 180%, ST, greens)..."
            className="w-full bg-strongs-surface border border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
          />
        </div>
      </header>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setActiveCategory('ALL')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            activeCategory === 'ALL'
              ? 'bg-strongs-gold text-strongs-darker'
              : 'bg-strongs-surface border border-white/10 text-slate-300 hover:text-white'
          }`}
        >
          Todos ({TOP_ELEVEN_GUIDES.length})
        </button>
        {GUIDE_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActiveCategory(category)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeCategory === category
                ? 'bg-strongs-gold text-strongs-darker'
                : 'bg-strongs-surface border border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Guides Grid */}
      {filteredGuides.length === 0 ? (
        <div className="bg-strongs-surface border border-white/[0.08] rounded-xl p-10 text-center space-y-2">
          <p className="text-sm text-slate-300">Nenhum guia encontrado para "{searchQuery}".</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('ALL');
            }}
            className="text-xs font-semibold text-strongs-gold underline"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredGuides.map((guide, index) => (
            <a
              key={guide.slug}
              href={`/guias/${guide.slug}`}
              onClick={(e) => {
                e.preventDefault();
                openGuide(guide);
              }}
              className="bg-strongs-surface border border-white/[0.08] hover:border-strongs-gold/50 rounded-xl p-6 flex flex-col transition-colors group"
            >
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                <span className="font-mono text-slate-500 tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-strongs-gold font-medium">{guide.category}</span>
                <span aria-hidden="true">·</span>
                <span>{guide.readTime}</span>
              </div>

              <h2 className="font-display text-2xl font-bold text-white leading-snug group-hover:text-strongs-gold transition-colors">
                {guide.title}
              </h2>

              <p className="text-sm text-slate-400 mt-2.5 leading-relaxed">{guide.excerpt}</p>

              <div className="mt-auto pt-5 flex items-center justify-between text-xs">
                <span className="font-semibold text-strongs-gold inline-flex items-center gap-1">
                  Ler guia completo
                  <ChevronRight
                    size={14}
                    className="group-hover:translate-x-0.5 transition-transform"
                  />
                </span>
                <span className="text-slate-500">{guide.sections.length} seções</span>
              </div>
            </a>
          ))}
        </div>
      )}

      {/* Bottom Recruitment & Simulator Conversion Strip */}
      <section className="bg-strongs-surface border border-white/[0.08] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Quer evoluir junto com uma das maiores comunidades do Brasil?
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Simule seus próximos mutantes na nossa planilha gratuita ou envie sua inscrição para
            disputar confederações Ouro, Platina, Diamante e Suprema na Strongs Brazil.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button onClick={() => onNavigate('simulador')}>
            <Dumbbell size={16} /> Abrir Simulador
          </Button>
          <Button variant="secondary" onClick={() => onNavigate('recrutamento')}>
            <UserPlus size={16} /> Recrutamento
          </Button>
        </div>
      </section>
    </div>
  );
};
