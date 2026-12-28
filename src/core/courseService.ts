import { MODULE_1_IMAN } from '../data/course/module1Iman';
import { MODULE_2_TAHARAT } from '../data/course/module2Taharat';
import { MODULE_3_ABLUTION } from '../data/course/module3Ablution';
import { MODULE_4_AZAN } from '../data/course/module4Azan';
import { MODULE_5_SALAH_FIQH } from '../data/course/module5SalahFiqh';
import { MODULE_6_PRACTICAL } from '../data/course/module6Practical';
import { MODULE_7_DAILY } from '../data/course/module7Daily';
import type { CourseLesson, CourseModule } from '../types';

export const COURSE_MODULES: CourseModule[] = [
  MODULE_1_IMAN,
  MODULE_2_TAHARAT,
  MODULE_3_ABLUTION,
  MODULE_4_AZAN,
  MODULE_5_SALAH_FIQH,
  MODULE_6_PRACTICAL,
  MODULE_7_DAILY,
];

export function makeCourseLessonKey(moduleSlug: string, lessonSlug: string): string {
  return `${moduleSlug}/${lessonSlug}`;
}

export function getCourseModule(moduleSlug: string): CourseModule | undefined {
  return COURSE_MODULES.find((m) => m.slug === moduleSlug);
}

export function getCourseLesson(
  moduleSlug: string,
  lessonSlug?: string
): { module: CourseModule; lesson: CourseLesson } | undefined {
  const mod = getCourseModule(moduleSlug);
  if (!mod || mod.lessons.length === 0) return undefined;
  const lesson = lessonSlug ? mod.lessons.find((l) => l.slug === lessonSlug) : mod.lessons[0];
  if (!lesson) return undefined;
  return { module: mod, lesson };
}

export function getAllCourseLessonEntries(): Array<{ module: CourseModule; lesson: CourseLesson; key: string }> {
  const entries: Array<{ module: CourseModule; lesson: CourseLesson; key: string }> = [];
  for (const mod of COURSE_MODULES) {
    for (const lesson of mod.lessons) {
      entries.push({ module: mod, lesson, key: makeCourseLessonKey(mod.slug, lesson.slug) });
    }
  }
  return entries;
}

export function getAdjacentCourseLessons(moduleSlug: string, lessonSlug: string): {
  prev: { module: CourseModule; lesson: CourseLesson } | null;
  next: { module: CourseModule; lesson: CourseLesson } | null;
} {
  const all = getAllCourseLessonEntries();
  const idx = all.findIndex((e) => e.module.slug === moduleSlug && e.lesson.slug === lessonSlug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? { module: all[idx - 1].module, lesson: all[idx - 1].lesson } : null,
    next: idx < all.length - 1 ? { module: all[idx + 1].module, lesson: all[idx + 1].lesson } : null,
  };
}

export function getModuleProgress(
  mod: CourseModule,
  completedIds: string[]
): { completed: number; total: number; percent: number } {
  const total = mod.lessons.length;
  const completed = mod.lessons.filter((l) =>
    completedIds.includes(makeCourseLessonKey(mod.slug, l.slug))
  ).length;
  return { completed, total, percent: total === 0 ? 0 : Math.round((completed / total) * 100) };
}

export function getOverallCourseProgress(completedIds: string[]): {
  completed: number;
  total: number;
  percent: number;
} {
  const all = getAllCourseLessonEntries();
  const total = all.length;
  const completed = all.filter((e) => completedIds.includes(e.key)).length;
  return { completed, total, percent: total === 0 ? 0 : Math.round((completed / total) * 100) };
}

export function searchCourseLessons(query: string): Array<{
  module: CourseModule;
  lesson: CourseLesson;
  route: string;
}> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: Array<{ module: CourseModule; lesson: CourseLesson; route: string }> = [];
  for (const mod of COURSE_MODULES) {
    for (const lesson of mod.lessons) {
      const haystack = [
        mod.titleBn,
        mod.titleEn,
        lesson.titleBn,
        lesson.titleEn,
        lesson.summaryBn,
        ...lesson.introParagraphsBn,
        ...(lesson.scriptureBlocks?.map((b) => `${b.titleBn} ${b.transliterationBn} ${b.meaningBn}`) ?? []),
        ...(lesson.ruleGroups?.map((g) => `${g.headingBn} ${g.items.join(' ')}`) ?? []),
      ]
        .join(' ')
        .toLowerCase();
      if (haystack.includes(q)) {
        hits.push({
          module: mod,
          lesson,
          route: `/course/${mod.slug}/${lesson.slug}`,
        });
      }
    }
  }
  return hits;
}
