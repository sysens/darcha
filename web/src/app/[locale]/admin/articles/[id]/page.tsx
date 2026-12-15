import { ArticleForm } from '@/components/admin/article-form';
import type { AdminArticle } from '@/components/admin/logic';
import { type IdProps, numericId, requireAdmin, titled } from '@/components/admin/server';
import { sapi } from '@/lib/server';

export const generateMetadata = titled('articles');

/** `/admin/articles/new` ham shu sahifa: forma bitta. */
export default async function ArticlePage({ params }: IdProps) {
  const { id } = await params;
  await requireAdmin(params, `/admin/articles/${id}`);
  return <ArticleForm key={id} article={id === 'new' ? null : await sapi<AdminArticle>(`/admin/articles/${numericId(id)}`)} />;
}
