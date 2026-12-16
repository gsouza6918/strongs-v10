import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Lock, Share2, Check } from 'lucide-react';
import { NewsPost } from '../types';
import { Button } from './Button';
import { sanitizeHtml, sanitizeUrl } from '../utils/security';
import { DEFAULT_NEWS_COVER } from '../services/storage';

interface NewsDetailPageProps {
  post?: NewsPost;
  onBack: () => void;
}

export const NewsDetailPage: React.FC<NewsDetailPageProps> = ({ post, onBack }) => {
  const [copied, setCopied] = useState(false);

  const sanitizedContent = useMemo(
    () => (post?.content ? sanitizeHtml(post.content) : ''),
    [post?.content]
  );

  if (!post) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 space-y-4">
        <h2 className="font-display text-3xl font-bold text-white">Notícia não encontrada</h2>
        <p className="text-sm text-slate-400">
          O link pode ter sido removido ou requer acesso autenticado.
        </p>
        <Button onClick={onBack}>Voltar para Início</Button>
      </div>
    );
  }

  const cover = sanitizeUrl(post.coverImage) || DEFAULT_NEWS_COVER;

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/noticia?id=${encodeURIComponent(post.slug || post.id)}`;
    navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article className="max-w-4xl mx-auto animate-fadeIn space-y-6">
      <Helmet>
        <title>{post.title} | Strongs Brazil</title>
        <meta name="description" content={post.subject || post.title} />
        <meta property="og:title" content={`${post.title} | Strongs Brazil`} />
        <meta property="og:description" content={post.subject || post.title} />
        <meta property="og:image" content={cover} />
      </Helmet>

      {/* Top Controls */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Voltar para Início</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-white/10 hover:border-white/25 transition-colors"
        >
          {copied ? <Check size={14} className="text-emerald-400" /> : <Share2 size={14} />}
          <span>{copied ? 'Link copiado' : 'Compartilhar'}</span>
        </button>
      </div>

      {/* Main Article Container */}
      <div className="bg-strongs-surface border border-white/10 rounded-2xl overflow-hidden">
        <div className="aspect-[16/8] relative bg-strongs-darker">
          <img
            src={cover}
            alt={post.title}
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = DEFAULT_NEWS_COVER;
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-strongs-surface via-strongs-surface/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10">
            <div className="flex items-center gap-2 text-xs text-slate-300 mb-2">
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
                    <Lock size={11} /> Exclusiva para membros
                  </span>
                </>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight">
              {post.title}
            </h1>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <div
            className="article-content max-w-none"
            dangerouslySetInnerHTML={{ __html: sanitizedContent }}
          />

          <div className="mt-10 pt-6 border-t border-white/10 flex justify-center">
            <Button variant="secondary" onClick={onBack}>
              <ArrowLeft size={16} /> Voltar para Início
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
};
