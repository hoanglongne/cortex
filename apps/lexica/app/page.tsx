'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import { BookOpen, Award, RotateCcw, Check, Brain, ArrowLeft } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import ErrorBoundary from './components/ErrorBoundary';
import SwipeDeck from './components/SwipeDeck';
import HomeHeader from './components/HomeHeader';
import { LexicaLogo } from './components/LexicaLogo';
import TodayCard from './components/TodayCard';
import WelcomeBackCard from './components/WelcomeBackCard';
import { StepLine } from './components/StepNumbers';
import PaceCard from './components/PaceCard';
import PaceNudge from './components/PaceNudge';
import BlendCard from './components/BlendCard';
import TalkRanOutCard from './components/TalkRanOutCard';
import LevelHintCard from './components/LevelHintCard';
import RetakeCard from './components/RetakeCard';
import RecentWords from './components/RecentWords';
import GuideCard from './components/GuideCard';
import PledgeCard from './components/PledgeCard';
import TierNote from './components/TierNote';
import AccountChip from './components/AccountChip';
import { useFeatureTier } from './hooks/useFeatureTier';
import Motivation from './components/Motivation';
import BuddyHome from './components/BuddyHome';
import DailyProgress from './components/DailyProgress';
// Level selection now handled by route: /level-select
import { useLexicaStore, initializeLexicaStore } from './store/lexicaStore';
import { getProgressStats } from './lib/eloAlgorithm';
import { useSoundEffects } from './hooks/useSoundEffects';
import { analytics } from './lib/analytics';
import OnboardingFlow from './components/OnboardingFlow';
import { PageSkeleton } from './components/ui/Skeleton';

function greetingFor(hour: number): string {
  if (hour < 11) return 'Chào buổi sáng';
  if (hour < 14) return 'Chào buổi trưa';
  if (hour < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

function HomeContent() {
  const [greeting] = useState(() => greetingFor(new Date().getHours()));
  const cardProgress = useLexicaStore(state => state.cardProgress);
  const selectedLevel = useLexicaStore(state => state.selectedLevel);
  const hasSeenWelcome = useLexicaStore(state => state.hasSeenWelcome);
  const isInTest = useLexicaStore(state => state.isInTest);
  const testScore = useLexicaStore(state => state.testScore);
  const hasSeenOnboarding = useLexicaStore(state => state.hasSeenOnboarding);
  const dailyGoal = useLexicaStore(state => state.dailyGoal);
  const dailyProgress = useLexicaStore(state => state.dailyProgress);
  const path = useLexicaStore(state => state.path);


  const router = useRouter();
  const searchParams = useSearchParams();
  const { buttonPress, click } = useSoundEffects();

  // Session state - track if user has started learning session
  // A free swipe session (the Drop's cards, from "Luyện"): /?swipe=1
  const [sessionStarted, setSessionStarted] = useState(() => searchParams.get('swipe') === '1');

  // Goal celebration state
  const [showGoalCelebration, setShowGoalCelebration] = useState(false);
  const [showOverlearningReminder, setShowOverlearningReminder] = useState(false);
  const previousProgressRef = useRef<number | null>(null);
  const hasShownGoalCelebration = useRef<boolean>(false);
  const hasShownOverlearningReminder = useRef<boolean>(false);
  // F0 (lib/tiers.ts): the first days have no dialogs outside the learning flow
  // and no game layer on Home; they come with tier 1 and 2.
  const { tier } = useFeatureTier();


  // Initialize store on mount
  useEffect(() => {
    initializeLexicaStore();
    analytics.appOpen();
    // Push notifications are off until there is a subscribe route and a
    // service worker push handler; see docs/PRELAUNCH_PLAN.md.
  }, []);


  // Redirect to onboarding or test if needed
  useEffect(() => {
    // First time user → Onboarding
    if (!hasSeenOnboarding) {
      router.replace('/onboarding');
      return;
    }

    // Onboarding done but no level selected AND hasn't seen test welcome → Test
    // If user has seen welcome (clicked "Tự chọn level"), let them choose manually
    if (!selectedLevel && !isInTest && testScore === null && !hasSeenWelcome) {
      router.replace('/test');
      return;
    }

    // In test flow → Navigate to test pages
    if (isInTest && !selectedLevel) {
      router.replace('/test/quiz');
      return;
    }

    // Test completed but not accepted → Show result
    if (testScore !== null && !selectedLevel) {
      router.replace('/test/result');
      return;
    }

    // User has completed onboarding, seen test welcome, but no level selected → Level Select
    // This happens when user clicks "Tự chọn level" or "Đổi level"
    if (!selectedLevel && hasSeenWelcome && !isInTest && testScore === null) {
      router.replace('/level-select');
      return;
    }

    // Level known but no path yet: pick the branch and the pace (docs/LEXICA_DIRECTION.md).
    if (selectedLevel && !path) {
      router.replace('/path/setup');
    }
  }, [hasSeenOnboarding, selectedLevel, isInTest, testScore, hasSeenWelcome, router, path]);

  const progressStats = getProgressStats(cardProgress);
  const dueToday = progressStats.dueToday;

  // Update badge count when progress changes
  useEffect(() => {
    if (typeof window !== 'undefined' && 'setAppBadge' in navigator) {
      navigator.setAppBadge(progressStats.dueToday).catch(console.error);
    }
  }, [progressStats.dueToday]);

  // Track goal completion and show celebration
  useEffect(() => {
    const previousProgress = previousProgressRef.current;

    // Skip on first render (page load) - initialize the ref
    if (previousProgress === null) {
      previousProgressRef.current = dailyProgress;
      return;
    }

    // Check if we just reached the goal (progress changed from below to equal/above goal)
    if (tier >= 1 && previousProgress < dailyGoal && dailyProgress >= dailyGoal && dailyProgress > 0 && !hasShownGoalCelebration.current) {
      hasShownGoalCelebration.current = true;

      // Play celebration
      setTimeout(() => {
        setShowGoalCelebration(true);
      }, 500); // Small delay for better UX

      // Auto-hide after 4 seconds
      const hideTimer = setTimeout(() => {
        setShowGoalCelebration(false);
      }, 4500);

      return () => clearTimeout(hideTimer);
    }

    // Check if user reached 30 words - show overlearning reminder
    if (tier >= 1 && previousProgress < 30 && dailyProgress >= 30 && !hasShownOverlearningReminder.current) {
      hasShownOverlearningReminder.current = true;

      setTimeout(() => {
        setShowOverlearningReminder(true);
      }, 800);
      // No auto-dismiss - user must click button to close
    }

    // Update ref
    previousProgressRef.current = dailyProgress;
  }, [dailyProgress, dailyGoal, tier]);

  return (
    <div className="relative h-screen flex flex-col bg-bg overflow-hidden">
      {/* Goal Celebration Modal */}
      <AnimatePresence>
        {showGoalCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-4"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
            onClick={() => setShowGoalCelebration(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              className="lx-hard w-full max-w-sm bg-surface rounded-[22px] p-6 relative overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Subtle background glow effect */}
              <div className="absolute inset-0 bg-surface-2 pointer-events-none" />

              <div className="text-center relative z-10">
                {/* Celebration Icon with bounce */}
                <motion.div
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{
                    scale: 1,
                    rotate: 0,
                  }}
                  transition={{
                    delay: 0.1,
                    type: 'spring',
                    stiffness: 400,
                    damping: 10,
                  }}
                  className="mx-auto mb-4 w-20 h-20 rounded-2xl border-2 flex items-center justify-center relative lx-soft bg-surface-2"
                >
                  {/* Pulsing ring effect */}
                  <motion.div
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.5, 0, 0.5]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="absolute inset-0 rounded-2xl border-2 border-accent"
                  />
                  <Award className="w-10 h-10 text-accent" />
                </motion.div>

                {/* Title with bounce */}
                <motion.h2
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-2xl font-bold text-ink mb-3"
                >
                  Tuyệt vời!
                </motion.h2>

                {/* Message */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <p className="text-ink-2 text-base mb-2">
                    Bạn vừa hoàn thành mục tiêu hôm nay
                  </p>

                  {/* Goal achievement badge */}
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl mb-3 lx-soft bg-surface-2">
                    <Check className="w-5 h-5 text-accent" />
                    <span className="text-accent font-bold text-lg">{dailyGoal} từ vựng</span>
                  </div>
                </motion.div>

                {/* Encouragement */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-muted text-sm mt-4 leading-relaxed"
                >
                  {dailyProgress > dailyGoal
                    ? 'Tiếp tục duy trì phong độ này nhé!'
                    : 'Bạn cũng có thể học thêm để vượt mục tiêu!'}
                </motion.p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlearning Reminder (30+ words) */}
      <AnimatePresence>
        {showOverlearningReminder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-4"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
            onClick={() => setShowOverlearningReminder(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="lx-hard w-full max-w-md bg-surface rounded-[22px] p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center">
                {/* Warning Icon */}
                <div className="mx-auto mb-4 w-16 h-16 rounded-xl bg-warning/20 border border-warning/40 flex items-center justify-center">
                  <Brain className="w-8 h-8 text-warning" />
                </div>

                {/* Title */}
                <h2 className="text-xl font-bold text-ink mb-3">
                  Lưu ý về việc học quá nhiều
                </h2>

                {/* Message */}
                <p className="text-ink-2 text-sm mb-4 leading-relaxed">
                  Bạn đã học <span className="text-warning font-bold">{dailyProgress} từ mới</span> hôm nay.
                  Học quá nhiều từ trong một ngày có thể làm giảm khả năng ghi nhớ từng từ.
                </p>

                <div className="bg-surface-2 border border-line-strong rounded-xl p-4 text-left space-y-2">
                  <p className="text-ink-2 text-xs font-medium">Gợi ý cho bạn:</p>
                  <div className="space-y-1.5">
                    <Link
                      href="/learned#practice-section"
                      onClick={() => {
                        buttonPress();
                        setShowOverlearningReminder(false);
                      }}
                      className="flex items-center gap-2 text-accent text-xs hover:text-accent transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Ôn tập từ đã học để củng cố trí nhớ
                    </Link>
                    <Link
                      href="/learned"
                      onClick={() => {
                        buttonPress();
                        setShowOverlearningReminder(false);
                      }}
                      className="flex items-center gap-2 text-accent text-xs hover:text-accent transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Mở một từ để mổ xẻ gốc từ và xem từ nâng cấp
                    </Link>
                  </div>
                </div>

                <button
                  onClick={() => {
                    click();
                    setShowOverlearningReminder(false);
                  }}
                  className="mt-4 w-full py-2.5 bg-surface-2 hover:bg-surface-3 border border-line-strong rounded-lg text-ink-2 text-sm font-medium transition-colors"
                >
                  Đã hiểu
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop header: the logo, the four places to go, the account (the day, streak and level live in the page and in Tôi) */}
      <HomeHeader due={dueToday} />

      {/* Main: learning first (Today, the four numbers, Luyện thêm); the game layer after it on mobile, in a narrow right column on desktop */}
      <main className={`flex-1 flex flex-col items-center gap-4 px-3 sm:px-4 pt-3 sm:pt-4 pb-24 max-w-6xl xl:max-w-7xl mx-auto w-full lg:grid lg:items-start lg:content-start lg:gap-8 lg:px-8 lg:pt-8 lg:pb-8 lg:overflow-y-auto ${sessionStarted ? 'justify-center overflow-hidden lg:grid-cols-1' : 'overflow-y-auto lg:grid-cols-[minmax(0,1fr)_340px] lg:max-w-6xl'}`}>

        {sessionStarted ? (
          <div className="w-full flex flex-col items-center">
            <div className="w-full max-w-md lg:max-w-xl flex items-center gap-3 mb-3">
              <button onClick={() => { click(); setSessionStarted(false); }} className="h-9 px-3 lx-soft rounded-lg text-sm text-muted hover:text-ink flex items-center gap-1.5" aria-label="Về trang chủ">
                <ArrowLeft className="w-4 h-4" /> Về
              </button>
              <div className="flex-1"><DailyProgress done={dailyProgress} goal={dailyGoal} /></div>
            </div>
            <div className="w-full max-w-md lg:max-w-xl flex items-center justify-center mb-28 lg:mb-24" data-tour-id="swipe-deck">
              <ErrorBoundary>
                <SwipeDeck />
              </ErrorBoundary>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-xl mx-auto flex flex-col gap-4 lg:max-w-none">
            {/* Mobile: a greeting; the day and streak live in "Nhịp học" */}
            <div className="lg:hidden flex items-center justify-between px-1">
              <LexicaLogo className="h-5 w-auto text-ink" />
              <span className="flex items-center gap-3">
                <span className="text-sm text-muted">{greeting}</span>
                <AccountChip />
              </span>
            </div>
            <ErrorBoundary>
              <TodayCard />
            </ErrorBoundary>
            {tier >= 1 && <BuddyHome />}
            <BlendCard />
            {/* Home does one job: start today's session. Of the cards below, only the first that has
                something to say shows (a card with nothing to say renders nothing, so the first child
                in the DOM is the first that matters); putting one away shows the next. Order = priority. */}
            <div data-testid="home-extra" className="flex flex-col gap-4 [&>*+*]:hidden">
              <WelcomeBackCard />
              {tier >= 1 && <PledgeCard />}
              <PaceNudge />
              <TierNote />
              <GuideCard />
              <TalkRanOutCard />
              <LevelHintCard />
              <RetakeCard />
            </div>
            <div className="lg:hidden">
              <RecentWords />
            </div>
          </div>
        )}



        {/* The game layer: after the learning column on mobile, a narrow right column on desktop (one instance, so tests and screen readers see it once) */}
        {!sessionStarted && (
          <div className="w-full max-w-xl mx-auto flex flex-col gap-4 lg:max-w-none lg:self-start">
            <PaceCard />
            <StepLine />
            {tier >= 2 && <Motivation />}
          </div>
        )}
      </main>


      {/* Story modals now handled by dedicated routes */}
    </div>
  );
}

// ─── Wrapper với Suspense boundary ────────────────────────────────────────────

function HomePageFallback() {
    return <PageSkeleton />;
}

export default function Home() {
  // Someone new gets the onboarding right here, not after a redirect to /onboarding
  // that loaded another page on slow phones (~1 s, issue #178).
  const hasSeenOnboarding = useLexicaStore(state => state.hasSeenOnboarding);
  if (!hasSeenOnboarding) return <OnboardingFlow />;
  return (
    <Suspense fallback={<HomePageFallback />}>
      <HomeContent />
    </Suspense>
  );
}
