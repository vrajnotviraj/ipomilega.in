import { PenBox } from 'lucide-react';
import { Blog } from '@/types/ipo';
import { EmptyState } from '@/components/ui/EmptyState';
import { PostCard } from '@/components/blog/PostCard';
import { toSummary } from '@/lib/blog/format';
import { NewsletterSignup } from '@/components/home/NewsletterSignup';
import { SectionHeading } from '@/components/home/SectionHeading';
import { t } from '@/lib/i18n/server';

/** Latest three blog posts, with the newsletter signup unless the page already shows it. */
export function BlogSection({ blogs, showSignup }: { blogs: Blog[]; showSignup: boolean }) {
  const d = t().home.blog;
  return (
    <section className="space-y-10 py-10 sm:space-y-12 sm:py-12">
      <div>
        <SectionHeading title={d.title} href="/blogs" linkText={d.allPosts} />
        {blogs.length === 0 ? (
          <EmptyState icon={PenBox} title={d.emptyTitle} hint={d.emptyHint} />
        ) : (
          <div className="reveal-stagger grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
            {blogs.slice(0, 3).map((blog) => (
              <PostCard key={blog._id} post={toSummary(blog)} />
            ))}
          </div>
        )}
      </div>

      {showSignup && <NewsletterSignup />}
    </section>
  );
}
