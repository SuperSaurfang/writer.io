export type TimelineStoryPosition = 'beforeStory' | 'duringStory' | 'afterStory';

export interface TimelineEvent {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  storyTimeLabel: string;
  storyPosition: TimelineStoryPosition;
  sortOrder: number;
  characterIds: readonly string[];
  chapterIds: readonly string[];
  createdAt: string;
  lastEditedAt: string;
}

export interface TimelineEventRequest {
  title: string;
  description: string | null;
  storyTimeLabel: string;
  storyPosition: TimelineStoryPosition;
  characterIds: readonly string[];
  chapterIds: readonly string[];
}

export interface TimelineChapterOption {
  id: string;
  title: string;
  bookTitle: string;
}
