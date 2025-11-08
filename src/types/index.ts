// Using Date for timestamps, convert to/from Firestore Timestamp as needed

export type Role = 'admin' | 'staff' | 'user';

export type UserStatus = 'active' | 'suspended';

export type PromptStatus = 'draft' | 'review' | 'published' | 'rejected';

export type Visibility = 'public' | 'login_required' | 'unlisted' | 'private';

export type Paywall = 'none' | 'login' | 'pro';

export type ReportType = 'prompt' | 'user';

export type ReportStatus = 'open' | 'reviewing' | 'closed';

// Extended User type with custom claims
export interface UserData {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
  status: UserStatus;
}

export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
  status: UserStatus;
  stats?: {
    promptsCount: number;
    likesCount: number;
    bookmarksCount: number;
  };
}

export interface Profile {
  uid: string;
  bio: string;
  links: { label: string; url: string }[];
  profession: string | string[];
  creatorPublic: boolean;
}

export interface Category {
  slug: string;
  name: string;
  icon: string;
  order: number;
  active: boolean;
}

export interface ContentTag {
  slug: string;
  name: string;
  active: boolean;
}

export interface Prompt {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  language: string;
  professionSlugs: string[];
  tagSlugs: string[];
  visibility: Visibility;
  ownerUid: string;
  status: PromptStatus;
  rejectReason: string | null;
  versions: number;
  stats: {
    views: number;
    copies: number;
    likes: number;
    bookmarks: number;
  };
  monetize: {
    creditShare: number;
    paywall: Paywall;
  };
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
  coverImagePath: string | null;
}

export interface PromptVersion {
  promptId: string;
  version: number;
  diff: Record<string, unknown>;
  editedBy: string;
  editedAt: Date;
}

export interface Like {
  uid: string;
  promptId: string;
  createdAt: Date;
}

export interface Bookmark {
  uid: string;
  promptId: string;
  createdAt: Date;
}

export interface CopyEvent {
  uid: string;
  promptId: string;
  copiedAt: Date;
  client: { ua: string; ipHash: string };
}

export interface View {
  uid: string | null;
  promptId: string;
  viewedAt: Date;
}

export interface Report {
  type: ReportType;
  targetId: string;
  reason: string;
  detail: string;
  reporterUid: string | null;
  createdAt: Date;
  status: ReportStatus;
  handledBy: string | null;
  handledAt: Date | null;
}

export interface CreatorStat {
  uid: string;
  period: string;
  copies: number;
  credits: number;
  updatedAt: Date;
}

export interface AuditLog {
  actorUid: string | 'system';
  action: string;
  targetType: string;
  targetId: string | null;
  metadata: Record<string, unknown>;
  createdAt: Date;
}
