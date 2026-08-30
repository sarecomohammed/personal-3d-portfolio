/**
 * Cache tag dictionary — single source of truth.
 *
 * ARCHITECTURE.md §"قاموس tags" defines the exact list. We expose both
 * raw string constants (for tests and ad-hoc invalidation) and factory
 * functions for entity-scoped tags so callers cannot accidentally typo
 * a slug into the wrong shape.
 *
 * Tag names map to entities, not routes. The mapping from tag → route is
 * owned by the page/handler that called `unstable_cache(..., [tag])` or
 * `revalidateTag(tag)`. The cache module knows nothing about Next.js.
 */

export const CACHE_TAGS = {
  SITE_SETTINGS: "site-settings",
  EXPERIENCES: "experiences",
  PROJECTS: "projects",
  POSTS: "posts",
  CATEGORIES: "categories",
  TAGS: "tags",
  SITEMAP: "sitemap",
  RSS: "rss",
} as const;

export type CacheTagName = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

/**
 * Entity-scoped tag factories.
 *
 * The slug pattern is enforced by Zod at the boundary; this function only
 * enforces a defensive sanity check so a malformed input cannot smuggle a
 * delimiter into the tag namespace.
 */
const SLUG_SAFE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function assertSlug(slug: string, entity: string): void {
  if (typeof slug !== "string" || !SLUG_SAFE.test(slug)) {
    throw new Error(
      `Cache tag for ${entity} received an invalid slug: ${JSON.stringify(slug)}`,
    );
  }
}

export const cacheTags = {
  siteSettings(): CacheTagName {
    return CACHE_TAGS.SITE_SETTINGS;
  },

  experiences(): CacheTagName {
    return CACHE_TAGS.EXPERIENCES;
  },

  projects(): CacheTagName {
    return CACHE_TAGS.PROJECTS;
  },
  project(slug: string): string {
    assertSlug(slug, "project");
    return `project:${slug}`;
  },

  posts(): CacheTagName {
    return CACHE_TAGS.POSTS;
  },
  post(slug: string): string {
    assertSlug(slug, "post");
    return `post:${slug}`;
  },

  categories(): CacheTagName {
    return CACHE_TAGS.CATEGORIES;
  },
  category(slug: string): string {
    assertSlug(slug, "category");
    return `category:${slug}`;
  },

  tags(): CacheTagName {
    return CACHE_TAGS.TAGS;
  },
  tag(slug: string): string {
    assertSlug(slug, "tag");
    return `tag:${slug}`;
  },

  media(id: string): string {
    if (typeof id !== "string" || id.length === 0) {
      throw new Error(`Cache tag for media received empty id`);
    }
    return `media:${id}`;
  },

  sitemap(): CacheTagName {
    return CACHE_TAGS.SITEMAP;
  },

  rss(): CacheTagName {
    return CACHE_TAGS.RSS;
  },
} as const;

/**
 * Returns every tag whose invalidation a given operation must trigger.
 * The matrix comes from ARCHITECTURE.md "مصفوفة invalidation".
 */
export type PublishPostInput = {
  oldSlug?: string | null;
  newSlug: string;
  categorySlugs?: readonly (string | null)[];
  tagSlugs?: readonly (string | null)[];
  mediaIds?: readonly string[];
};

export function tagsForPublishedPost(input: PublishPostInput): string[] {
  const out = new Set<string>([CACHE_TAGS.POSTS, CACHE_TAGS.SITEMAP, CACHE_TAGS.RSS]);
  if (input.oldSlug && input.oldSlug !== input.newSlug) {
    out.add(cacheTags.post(input.oldSlug));
  }
  out.add(cacheTags.post(input.newSlug));
  for (const slug of input.categorySlugs ?? []) {
    if (slug) {
      out.add(CACHE_TAGS.CATEGORIES);
      out.add(cacheTags.category(slug));
    }
  }
  for (const slug of input.tagSlugs ?? []) {
    if (slug) {
      out.add(CACHE_TAGS.TAGS);
      out.add(cacheTags.tag(slug));
    }
  }
  for (const id of input.mediaIds ?? []) {
    out.add(cacheTags.media(id));
  }
  return [...out];
}

export type UpdateProjectInput = {
  oldSlug?: string | null;
  newSlug: string;
  mediaIds?: readonly string[];
};

export function tagsForUpdatedProject(input: UpdateProjectInput): string[] {
  const out = new Set<string>([CACHE_TAGS.PROJECTS, CACHE_TAGS.SITEMAP]);
  if (input.oldSlug && input.oldSlug !== input.newSlug) {
    out.add(cacheTags.project(input.oldSlug));
  }
  out.add(cacheTags.project(input.newSlug));
  for (const id of input.mediaIds ?? []) {
    out.add(cacheTags.media(id));
  }
  return [...out];
}

export function tagsForSiteSettings(): string[] {
  return [CACHE_TAGS.SITE_SETTINGS];
}

export function tagsForExperience(): string[] {
  return [CACHE_TAGS.EXPERIENCES, CACHE_TAGS.SITE_SETTINGS];
}

export type TaxonomyChangeInput = {
  kind: "category" | "tag";
  oldSlug?: string | null;
  newSlug: string;
  affectedPostSlugs?: readonly string[];
};

export function tagsForTaxonomyChange(input: TaxonomyChangeInput): string[] {
  const out = new Set<string>();
  const listTag = input.kind === "category" ? CACHE_TAGS.CATEGORIES : CACHE_TAGS.TAGS;
  out.add(listTag);

  if (input.oldSlug && input.oldSlug !== input.newSlug) {
    out.add(
      input.kind === "category"
        ? cacheTags.category(input.oldSlug)
        : cacheTags.tag(input.oldSlug),
    );
  }
  out.add(
    input.kind === "category"
      ? cacheTags.category(input.newSlug)
      : cacheTags.tag(input.newSlug),
  );

  if (input.affectedPostSlugs?.length) {
    out.add(CACHE_TAGS.POSTS);
    for (const slug of input.affectedPostSlugs) {
      out.add(cacheTags.post(slug));
    }
  }
  return [...out];
}

export function tagsForMediaReplacement(input: {
  oldMediaIds: readonly string[];
  newMediaIds: readonly string[];
  affectedPostSlugs?: readonly string[];
  affectedProjectSlugs?: readonly string[];
}): string[] {
  const out = new Set<string>();
  for (const id of input.oldMediaIds) out.add(cacheTags.media(id));
  for (const id of input.newMediaIds) out.add(cacheTags.media(id));
  if (input.affectedPostSlugs?.length) {
    out.add(CACHE_TAGS.POSTS);
    for (const slug of input.affectedPostSlugs) out.add(cacheTags.post(slug));
  }
  if (input.affectedProjectSlugs?.length) {
    out.add(CACHE_TAGS.PROJECTS);
    for (const slug of input.affectedProjectSlugs)
      out.add(cacheTags.project(slug));
  }
  return [...out];
}