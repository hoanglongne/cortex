"use server";

import { getLexicaWords, listMyAnswers, type MyAnswer } from "@/actions/answers";
import { getReviewStatus, type ReviewStatus } from "@/actions/reviews";
import { getBandHistory, getMyFeedbackSummary, type BandPoint, type FeedbackSummary } from "@/actions/stats";

export interface ProgressData {
  summary: FeedbackSummary | null;
  failed: boolean;
  history: BandPoint[];
  answers: MyAnswer[];
  reviewer: ReviewStatus | null;
  learnedWords: string[];
}

/**
 * Everything the Progress screen shows, in one round trip. Server actions from
 * one page run one after another, so five separate calls queued up behind each
 * other; here the five reads run side by side on the server.
 */
export async function loadProgress(): Promise<ProgressData> {
  const [fb, history, answers, review, words] = await Promise.all([
    getMyFeedbackSummary().catch(() => ({ summary: null, error: "failed" })),
    getBandHistory().catch(() => []),
    listMyAnswers({ limit: 200 }).catch(() => ({ answers: [] as MyAnswer[] })),
    getReviewStatus({ skipWaiting: true }).catch(() => ({ status: null })),
    getLexicaWords().catch(() => ({ recent: [], all: [] })),
  ]);
  return {
    summary: fb.summary,
    failed: Boolean(fb.error),
    history,
    answers: answers.answers,
    reviewer: review.status,
    learnedWords: words.all,
  };
}
