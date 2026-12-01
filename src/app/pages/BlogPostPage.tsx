import { Link, useLocation } from "react-router";
import { ChevronRight } from "lucide-react";
import { ARTICLES } from "../blog/articles";
import { formatDate, postForPath } from "../blog/posts";
import { normalizePath } from "../i18n/routes";

// Slovak only. No fades anywhere: the heading is the largest text, and readers scroll fast
export function BlogPostPage() {
  const { pathname } = useLocation();
  const post = postForPath(normalizePath(pathname));
  const Body = post && ARTICLES[post.slug];
  // Routes exist only for posts.ts entries, so this stops the build when a body is missing
  if (!post || !Body) throw new Error(`No article body for ${pathname}`);

  return (
    <article>
      <header className="relative overflow-hidden pb-10 pt-36 md:pb-12 md:pt-44">
        <div className="relative z-10 mx-auto max-w-3xl px-6">
          <nav aria-label="Navigačná cesta" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-[0.8rem] text-subtle">
              <li><Link to="/" className="hover:text-blue-ink">Domov</Link></li>
              <li aria-hidden><ChevronRight size={13} /></li>
              <li><Link to="/blog/" className="hover:text-blue-ink">Blog</Link></li>
            </ol>
          </nav>
          <h1 className="mb-6 font-heading text-title font-black text-ink">{post.heading}</h1>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.85rem] text-subtle">
            <Link to="/o-nas/" className="text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-blue-ink">Mário Doman</Link>
            <span aria-hidden>·</span>
            <span>
              {post.modified === post.published ? "Publikované " : "Aktualizované "}
              <time dateTime={post.modified}>{formatDate(post.modified)}</time>
            </span>
            <span aria-hidden>·</span>
            <span>{post.readMinutes} min čítania</span>
          </p>
        </div>
      </header>

      {/* The footer's call to action follows directly, so the article doesn't repeat it */}
      <div className="mx-auto max-w-3xl px-6 pb-24">
        <Body />
      </div>
    </article>
  );
}
