import type { CmsCommentStatus, CmsPostStatus } from '../core/cmsStore';

export type AdminSection =
  | 'overview'
  | 'editor'
  | 'all'
  | 'published'
  | 'drafts'
  | 'scheduled'
  | 'pending'
  | 'archived'
  | 'trash'
  | 'categories'
  | 'tags'
  | 'authors'
  | 'series'
  | 'poems'
  | 'media'
  | 'import'
  | 'comments'
  | 'messages'
  | 'analytics'
  | 'calendar'
  | 'settings'
  | 'daily'
  | 'layout'
  | 'tafsir'
  | 'users';

export const CONTENT_SECTIONS: AdminSection[] = [
  'all',
  'published',
  'drafts',
  'scheduled',
  'pending',
  'archived',
  'trash',
];

export const SECTION_STATUS: Partial<Record<AdminSection, CmsPostStatus>> = {
  published: 'published',
  drafts: 'draft',
  scheduled: 'scheduled',
  pending: 'review',
  archived: 'archived',
  trash: 'trash',
};

export const adminState = {
  section: 'overview' as AdminSection,
  search: '',
  categoryFilter: 'all',
  sortBy: 'latest' as 'latest' | 'oldest' | 'views' | 'updated',
  page: 1,
  selected: [] as string[],
  editingId: null as string | null,
  editorPresetIso: undefined as string | undefined,
  categoryDraftId: null as string | null,
  authorDraftId: null as string | null,
  seriesDraftId: null as string | null,
  episodeSeriesId: null as string | null,
  poemDraftId: null as string | null,
  pearlDraftId: null as string | null,
  commentFilter: 'all' as 'all' | CmsCommentStatus,
  messageFilter: 'all' as 'all' | 'new' | 'read' | 'replied',
  calendarMonth: new Date().toISOString().slice(0, 7),
  confirmTrash: false,
};

export const PAGE_SIZE = 15;

export function resetListState() {
  adminState.page = 1;
  adminState.selected = [];
  adminState.confirmTrash = false;
}

export function toggleSelected(id: string) {
  adminState.selected = adminState.selected.includes(id)
    ? adminState.selected.filter((x) => x !== id)
    : [...adminState.selected, id];
}

export function selectAllPage(ids: string[]) {
  const allSelected = ids.length > 0 && ids.every((id) => adminState.selected.includes(id));
  adminState.selected = allSelected
    ? adminState.selected.filter((id) => !ids.includes(id))
    : Array.from(new Set([...adminState.selected, ...ids]));
}
