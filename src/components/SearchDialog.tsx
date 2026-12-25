import { useEffect, useMemo, useRef, useState } from "react";
import Fuse from "fuse.js";

export type SearchItem = {
  slug: string;
  title: string;
  description: string;
  date: string;
  author: string;
  tags: string[];
};

type Props = {
  searchLists: SearchItem[];
};

const searchOptions = {
  keys: [
    { name: "title", weight: 2 },
    { name: "description", weight: 1.5 },
    { name: "tags", weight: 1.5 },
    { name: "slug", weight: 1 },
    { name: "author", weight: 0.5 },
  ],
  minMatchCharLength: 2,
  threshold: 0.4,
};

function SearchDialog({ searchLists }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fuse = useMemo(
    () => new Fuse(searchLists, searchOptions),
    [searchLists],
  );

  const posts = useMemo(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return searchLists;
    return fuse.search(trimmed).map((r) => r.item);
  }, [fuse, searchLists, searchQuery]);

  useEffect(() => {
    const dialog = dialogRef.current;
    const openDialog = () => {
      if (!dialog) return;
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => inputRef.current?.focus());
    };

    const searchBtn = document.querySelector<HTMLButtonElement>("#searchButton");
    searchBtn?.addEventListener("click", openDialog);

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog?.open) {
          dialog.close();
        } else {
          openDialog();
        }
      } else if (e.key === "Escape" && dialog?.open) {
        e.preventDefault();
        dialog.close();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      searchBtn?.removeEventListener("click", openDialog);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      dialogRef.current?.close();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="searchDialog"
      onClick={handleBackdropClick}
      aria-label="Search blog posts"
      className="border-highlight-med-light bg-surface-light text-text-light dark:border-highlight-med-dark dark:bg-surface-dark dark:text-text-dark mx-auto mt-[10vh] w-[min(92vw,38rem)] overflow-hidden rounded-2xl border p-0 shadow-2xl backdrop:bg-[#191724]/70 backdrop:backdrop-blur-xs"
    >
      <div className="flex flex-col">
        <div className="border-highlight-med-light dark:border-highlight-med-dark flex items-center gap-3 border-b px-4 py-3.5">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-subtle-light dark:text-subtle-dark h-5 w-5 shrink-0"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            id="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search posts, tags, topics..."
            autoComplete="off"
            className="placeholder:text-muted-light dark:placeholder:text-muted-dark w-full bg-transparent text-base outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          <button
            type="button"
            id="closeSearchBtn"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close search"
            className="text-subtle-light hover:bg-overlay-light hover:text-text-light dark:text-subtle-dark dark:hover:bg-overlay-dark dark:hover:text-text-dark inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {posts.length > 0 ? (
            <ul className="flex flex-col gap-1">
              {posts.map((post) => (
                <li key={post.slug}>
                  <a
                    href={`/blog/${post.slug}`}
                    className="hover:bg-overlay-light focus:bg-overlay-light dark:hover:bg-overlay-dark dark:focus:bg-overlay-dark block rounded-xl px-3.5 py-3 transition-colors outline-none"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-text-light dark:text-text-dark text-base font-bold">
                        {post.title}
                      </span>
                      <span className="text-subtle-light dark:text-subtle-dark shrink-0 font-mono text-xs tabular-nums">
                        {post.date}
                      </span>
                    </div>
                    <p className="text-subtle-light dark:text-subtle-dark mt-1 line-clamp-2 text-sm">
                      {post.description}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {post.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="bg-overlay-light text-iris-light dark:bg-overlay-dark dark:text-iris-dark rounded-md px-2 py-0.5 font-mono text-[11px]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-subtle-light dark:text-subtle-dark px-4 py-10 text-center text-sm">
              No posts matching{" "}
              <span className="text-text-light dark:text-text-dark font-semibold">
                "{searchQuery}"
              </span>
              . Try another keyword or tag.
            </div>
          )}
        </div>

        <div className="border-highlight-med-light bg-overlay-light/50 text-subtle-light dark:border-highlight-med-dark dark:bg-overlay-dark/40 dark:text-subtle-dark flex items-center justify-between border-t px-4 py-2 text-xs">
          <span>
            {posts.length} {posts.length === 1 ? "post" : "posts"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="border-highlight-med-light bg-surface-light dark:border-highlight-med-dark dark:bg-surface-dark rounded border px-1.5 py-0.5 font-mono text-[10px]">
              Esc
            </kbd>
            to close
          </span>
        </div>
      </div>
    </dialog>
  );
}

export default SearchDialog;
