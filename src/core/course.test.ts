import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  COURSE_MODULES,
  getAllCourseLessonEntries,
  getAdjacentCourseLessons,
  getCourseLesson,
  getCourseModule,
  getModuleProgress,
  getOverallCourseProgress,
  makeCourseLessonKey,
  searchCourseLessons,
} from './courseService';
import { renderSalahPostureSvg } from '../components/salahPostureSvg';
import { COURSE_QUIZZES, getModuleQuizQuestions, getOverallQuizStats } from '../data/course/courseQuizzes';
import { getWorshipStreakDays } from './store';
import type { DailyWorshipLog, SalahPostureKey } from '../types';

const ALL_POSTURES: SalahPostureKey[] = [
  'takbir',
  'qiyam',
  'ruku',
  'qaumah',
  'sajdah',
  'jalsah',
  'tashahhud',
  'salam',
];

describe('7-Module Hanafi Fiqh Course', () => {
  it('contains all 7 modules with non-empty lessons and unique keys', () => {
    assert.equal(COURSE_MODULES.length, 7);
    const numbers = COURSE_MODULES.map((m) => m.number);
    assert.deepEqual(numbers, [1, 2, 3, 4, 5, 6, 7]);

    const entries = getAllCourseLessonEntries();
    assert.ok(entries.length >= 21, `Expected at least 21 lessons, got ${entries.length}`);

    const keys = new Set<string>();
    for (const entry of entries) {
      assert.ok(entry.module.titleBn.trim().length > 0);
      assert.ok(entry.module.titleEn.trim().length > 0);
      assert.ok(entry.lesson.titleBn.trim().length > 0);
      assert.ok(entry.lesson.titleEn.trim().length > 0);
      assert.ok(entry.lesson.introParagraphsBn.length > 0);
      assert.equal(entry.key, makeCourseLessonKey(entry.module.slug, entry.lesson.slug));
      assert.equal(keys.has(entry.key), false, `Duplicate lesson key: ${entry.key}`);
      keys.add(entry.key);
    }
  });

  it('ensures every scripture block has vowelled Arabic, transliteration, and Bengali meaning', () => {
    for (const mod of COURSE_MODULES) {
      for (const lesson of mod.lessons) {
        for (const block of lesson.scriptureBlocks ?? []) {
          assert.ok(block.arabic.trim().length > 0, `Missing Arabic in ${lesson.slug}: ${block.titleBn}`);
          assert.ok(
            block.transliterationBn.trim().length > 0,
            `Missing transliteration in ${lesson.slug}: ${block.titleBn}`
          );
          assert.ok(block.meaningBn.trim().length > 0, `Missing Bengali meaning in ${lesson.slug}: ${block.titleBn}`);
        }
      }
    }
  });

  it('renders valid SVG diagrams for all 8 Salah postures in both male and female variants', () => {
    for (const posture of ALL_POSTURES) {
      const maleSvg = renderSalahPostureSvg(posture, 'male');
      const femaleSvg = renderSalahPostureSvg(posture, 'female');
      assert.ok(maleSvg.includes('<svg') && maleSvg.includes('</svg>'), `Invalid male SVG for ${posture}`);
      assert.ok(femaleSvg.includes('<svg') && femaleSvg.includes('</svg>'), `Invalid female SVG for ${posture}`);
      assert.notEqual(maleSvg, femaleSvg, `Male and female SVG should be distinct for ${posture}`);
    }
  });

  it('includes Men vs Women differences, Jummah, Eid (6 Takbeer), Tarawih, Witr, Qasr, and Sajdah Tilawat in Module 5', () => {
    const mod5 = getCourseModule('salah-fiqh');
    assert.ok(mod5);
    const mod5Text = JSON.stringify(mod5);
    assert.ok(mod5Text.includes('পুরুষ') && mod5Text.includes('নারী'));
    assert.ok(mod5Text.includes('জুম'));
    assert.ok(mod5Text.includes('ঈদ'));
    assert.ok(mod5Text.includes('৬ তাকবির') || mod5Text.includes('৬টি তাকবির'));
    assert.ok(mod5Text.includes('তারাবীহ') || mod5Text.includes('তারাবিহ'));
    assert.ok(mod5Text.includes('বিতর'));
    assert.ok(mod5Text.includes('কসর'));
    assert.ok(mod5Text.includes('সিজদায়ে তিলাওয়াত') || mod5Text.includes('তিলাওয়াত'));
  });

  it('includes 8 posture steps, Fatihah + all last 10 short Surahs, Sayyidul Istighfar, Ayatul Kursi, and virtue Surahs in Module 6', () => {
    const mod6 = getCourseModule('practical-salah');
    assert.ok(mod6);

    const postureLesson = getCourseLesson('practical-salah', 'step-by-step-postures')?.lesson;
    assert.ok(postureLesson?.postureSteps);
    assert.equal(postureLesson.postureSteps.length, 8);
    assert.deepEqual(
      postureLesson.postureSteps.map((s) => s.key),
      ALL_POSTURES
    );

    const surahsLesson = getCourseLesson('practical-salah', 'short-surahs-fatihah-nas')?.lesson;
    assert.ok(surahsLesson?.scriptureBlocks);
    const surahRoutes = surahsLesson.scriptureBlocks.map((b) => b.linkRoute);
    for (const n of [1, 103, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114]) {
      assert.ok(surahRoutes.includes(`/quran/${n}`), `Missing /quran/${n} in short-surahs-fatihah-nas`);
    }

    const mod6Text = JSON.stringify(mod6);
    for (const term of ['সাইয়্যেদুল ইস্তিগফার', 'আয়াতুল কুরসী', 'ইয়াসীন', 'মুলক', 'ওয়াকিয়া', 'কাহফ', 'রহমান']) {
      assert.ok(mod6Text.includes(term), `Module 6 missing ${term}`);
    }
  });

  it('computes adjacency, progress percentages, and search results accurately', () => {
    const first = getAllCourseLessonEntries()[0];
    const last = getAllCourseLessonEntries().at(-1)!;

    const firstAdj = getAdjacentCourseLessons(first.module.slug, first.lesson.slug);
    assert.equal(firstAdj.prev, null);
    assert.ok(firstAdj.next);

    const lastAdj = getAdjacentCourseLessons(last.module.slug, last.lesson.slug);
    assert.ok(lastAdj.prev);
    assert.equal(lastAdj.next, null);

    const mod1 = COURSE_MODULES[0];
    const mod1Progress = getModuleProgress(mod1, [makeCourseLessonKey(mod1.slug, mod1.lessons[0].slug)]);
    assert.equal(mod1Progress.completed, 1);
    assert.equal(mod1Progress.total, mod1.lessons.length);
    assert.equal(mod1Progress.percent, Math.round((1 / mod1.lessons.length) * 100));

    const overallEmpty = getOverallCourseProgress([]);
    assert.equal(overallEmpty.completed, 0);
    assert.equal(overallEmpty.percent, 0);

    const overallFull = getOverallCourseProgress(getAllCourseLessonEntries().map((e) => e.key));
    assert.equal(overallFull.percent, 100);

    const hits = searchCourseLessons('সিজদায়ে');
    assert.ok(hits.length > 0, 'Expected search hits for সিজদায়ে');
    assert.ok(hits.every((h) => h.route.startsWith('/course/')));
  });

  it('includes 5 verified quiz questions per module (35 total) with Hadith/Fiqh explanations', () => {
    assert.equal(Object.keys(COURSE_QUIZZES).length, 7);
    let total = 0;
    for (const mod of COURSE_MODULES) {
      const qs = getModuleQuizQuestions(mod.slug);
      assert.equal(qs.length, 5, `Expected 5 questions for ${mod.slug}`);
      for (const q of qs) {
        assert.ok(q.questionBn.trim().length > 0);
        assert.ok(q.questionEn.trim().length > 0);
        assert.equal(q.optionsBn.length, 4);
        assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
        assert.ok(q.explanationBn.trim().length > 0);
        assert.ok(q.reference.trim().length > 0);
      }
      total += qs.length;
    }
    assert.equal(total, 35);

    const stats = getOverallQuizStats({
      'kalima-iman': { best: 4, total: 5 },
      taharat: { best: 2, total: 5 },
    });
    assert.equal(stats.modulesPassed, 1);
    assert.equal(stats.totalModules, 7);
    assert.equal(stats.totalBest, 6);
    assert.equal(stats.totalQuestions, 35);
  });

  it('computes consecutive daily worship streak accurately', () => {
    const mk = (dateISO: string, fajr: boolean): DailyWorshipLog => ({
      dateISO,
      fajr,
      dhuhr: false,
      asr: false,
      maghrib: false,
      isha: false,
      quranRead: false,
      dhikrDone: false,
    });
    const ref = new Date(2026, 11, 28); // 2026-12-28
    const streak = getWorshipStreakDays(
      {
        '2026-12-27': mk('2026-12-27', true),
        '2026-12-26': mk('2026-12-26', true),
        '2026-12-24': mk('2026-12-24', true), // gap on 25th
      },
      mk('2026-12-28', false), // today not started yet
      ref
    );
    assert.equal(streak, 2);

    const withToday = getWorshipStreakDays(
      {
        '2026-12-27': mk('2026-12-27', true),
        '2026-12-26': mk('2026-12-26', true),
      },
      mk('2026-12-28', true),
      ref
    );
    assert.equal(withToday, 3);
  });
});
