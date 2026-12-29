import type { SeerahChapter } from '../types';
import { SEERAH_CHAPTERS_PART1 } from './seerahChaptersPart1';
import { SEERAH_CHAPTERS_PART2 } from './seerahChaptersPart2';
import { SEERAH_CHAPTERS_PART3 } from './seerahChaptersPart3';
import { SEERAH_CHAPTERS_PART4 } from './seerahChaptersPart4';

/** All 28 chronological chapters of the Prophet’s life, each with cited events. */
export const SEERAH_CHAPTERS: SeerahChapter[] = [
  ...SEERAH_CHAPTERS_PART1,
  ...SEERAH_CHAPTERS_PART2,
  ...SEERAH_CHAPTERS_PART3,
  ...SEERAH_CHAPTERS_PART4,
];
