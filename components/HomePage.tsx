import React, { useMemo, useState } from 'react';
import { BookOpen, ChevronRight, Lock, Search } from 'lucide-react';
import { AppData, User } from '../types';
import { Button } from './Button';
import { sanitizeUrl } from '../utils/security';
import { DEFAULT_NEWS_COVER } from '../services/storage';
import { TOP_ELEVEN_GUIDES } from '../data/seoGuides';
import heroStadiumImg from '../src/assets/images/hero_stadium_elite_1797375940187.jpg';

interface HomePageProps {
  data: AppData;
  currentUser: User | null;
  onNavigate: (page: string, param?: string) => void;
}

const HERO_STADIUM_IMAGE = heroStadiumImg;

export const HomePage: React.FC<HomePageProps> = ({ data, currentUser, onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const visibleNews = useMemo(() => {
    const base = data.news.filter((post) => (currentUser ? true : !post.isPrivate));
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        (n.subject || '').toLowerCase().includes(q)
    );
  }, [data.news, currentUser, searchQuery]);

  return (
    <div className="space-y-12 animate-fadeIn">
      {/* Cinematic Stadium Hero */}
      <section className="relative rounded-2xl overflow-hidden border border-white/10 min-h-[380px] md:min-h-[430px] flex items-end">
        <img
          src={HERO_STADIUM_IMAGE}
          alt="Estádio Strongs Brazil"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-strongs-darker via-strongs-darker/75 to-strongs-darker/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-strongs-darker/95 via-strongs-darker/60 to-transparent" />

        <div className="relative z-10 p-6 sm:p-10 md:p-12 max-w-2xl space-y-5">
          <div className="text-xs font-medium text-slate-300 flex items-center gap-2">
            <span>Comunidade Oficial Top Eleven</span>
            <span aria-hidden="true">·</span>
            <span>Brasil</span>
          </div>

          <h1
            className="font-display font-bold text-white leading-[0.95] tracking-tight"
            style={{ fontSize: 'clamp(2.5rem, 5vw, 4.25rem)' }}
          >
            Onde a elite do Top Eleven <span className="text-strongs-gold">compete de verdade</span>
          </h1>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-xl">
            Acompanhe o Ranking Global e a Copa Strongs, planeje treinos no simulador e faça parte
            das confederações mais competitivas do cenário.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button onClick={() => onNavigate('rankings')} className="px-6 py-3 text-sm">
              Explorar Rankings
              <ChevronRight size={16} />
            </Button>
            <Button
              variant="secondary"
              onClick={() => onNavigate('simulador')}
              className="px-5 py-3 text-sm"
            >
              Abrir Simulador
            </Button>
          </div>
        </div>
      </section>

      {/* Latest News Editorial Feed */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/[0.08]">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-none">
              Últimas Notícias
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Comunicados oficiais, guias táticos e resultados da comunidade.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrar notícias..."
              className="w-full bg-strongs-surface border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
            />
          </div>
        </div>

        {visibleNews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleNews.map((post) => {
              const cover = sanitizeUrl(post.coverImage) || DEFAULT_NEWS_COVER;
              return (
                <article
                  key={post.id}
                  onClick={() => onNavigate('news-detail', post.slug || post.id)}
                  className="bg-strongs-surface border border-white/[0.08] hover:border-strongs-gold/50 rounded-xl overflow-hidden cursor-pointer group transition-colors flex flex-col"
                >
                  <div className="aspect-[16/10] bg-strongs-darker overflow-hidden relative">
                    <img
                      src={cover}
                      alt={post.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = DEFAULT_NEWS_COVER;
                      }}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                      <span>{new Date(post.date).toLocaleDateString('pt-BR')}</span>
                      {post.subject && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{post.subject}</span>
                        </>
                      )}
                      {post.isPrivate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-400 inline-flex items-center gap-1 font-medium">
                            <Lock size={11} /> Exclusiva
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="font-display text-2xl font-bold text-white leading-tight group-hover:text-strongs-gold transition-colors">
                      {post.title}
                    </h3>

                    <div className="mt-auto pt-4 flex items-center text-xs font-semibold text-strongs-gold">
                      <span>Ler publicação</span>
                      <ChevronRight size={14} className="ml-1 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-strongs-surface border border-white/[0.08] rounded-xl p-10 text-center space-y-2">
            <p className="text-slate-300 text-sm">Nenhuma notícia encontrada.</p>
            {!currentUser && (
              <p className="text-xs text-slate-500">
                Faça login com uma conta verificada para visualizar publicações exclusivas para membros.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Evergreen Top Eleven SEO Guides Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/[0.08]">
          <div>
            <div className="text-xs font-semibold text-strongs-gold flex items-center gap-1.5 mb-1">
              <BookOpen size={13} />
              <span>Biblioteca Top Eleven Brasil</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-none">
              Guias Oficiais de Top Eleven
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Aprenda a usar o Simulador de Treinos, atributos brancos e cinzas, regra dos 180%,
              fast trainers e táticas de confederação.
            </p>
          </div>

          <a
            href="/guias"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('guides');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-strongs-gold hover:text-yellow-300 transition-colors whitespace-nowrap shrink-0"
          >
            Ver todos os {TOP_ELEVEN_GUIDES.length} guias <ChevronRight size={16} />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TOP_ELEVEN_GUIDES.filter((g) => g.featured).map((guide) => (
            <a
              key={guide.slug}
              href={`/guias/${guide.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('guide-detail', guide.slug);
              }}
              className="bg-strongs-surface border border-white/[0.08] hover:border-strongs-gold/50 rounded-xl p-5 flex flex-col transition-colors group"
            >
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
                <span className="text-strongs-gold font-medium">{guide.category}</span>
                <span aria-hidden="true">·</span>
                <span>{guide.readTime}</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-white leading-snug group-hover:text-strongs-gold transition-colors">
                {guide.shortTitle}
              </h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">{guide.excerpt}</p>
              <div className="mt-auto pt-4 inline-flex items-center gap-1 text-xs font-semibold text-strongs-gold">
                <span>Ler guia completo</span>
                <ChevronRight
                  size={14}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
