"use client";

import { useMemo, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { MessageModal } from "@/components/MessageModal";
import { activitiesForDate, promptForDate } from "@/lib/content";
import { todayInSeoul } from "@/lib/calendar";
import type { PaperMessage } from "@/lib/paper";
import type { FamilyMember } from "@/lib/types";

function shuffle<T>(items: T[]): T[] {
  const next = [...items];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [next[index], next[swap]] = [next[swap] as T, next[index] as T];
  }
  return next;
}

export function PlayBoard({
  members,
  messages,
}: {
  members: FamilyMember[];
  messages: PaperMessage[];
}) {
  const today = todayInSeoul();
  const [picked, setPicked] = useState<PaperMessage | null>(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState("");
  const mission = activitiesForDate(today, 1)[0];

  const quiz = useMemo(() => {
    if (members.length < 2) return null;
    const answer = members[quizIndex % members.length];
    if (!answer) return null;
    const distractors = shuffle(members.filter((member) => member.id !== answer.id))
      .slice(0, 2)
      .map((member) => member.name);
    return {
      prompt: `${answer.birthMonth}월 ${answer.birthDay}일 ${answer.calendarType === "lunar" ? "음력" : "양력"} 생일은 누구일까요?`,
      answer: answer.name,
      choices: shuffle([answer.name, ...distractors]),
    };
  }, [members, quizIndex]);

  function drawMessage() {
    if (messages.length === 0) return;
    const next = messages[Math.floor(Math.random() * messages.length)] ?? null;
    setPicked(next);
  }

  return (
    <main className="page">
      <AppNav />
      <header className="mb-6">
        <p className="kicker">같이</p>
        <h1 className="m-0 text-[34px] font-semibold tracking-[-0.04em]">오늘은 가볍게</h1>
        <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
          받은 말을 다시 읽고, 가족 생일도 맞춰 보세요.
        </p>
      </header>

      <section className="panel mb-4 p-5">
        <p className="kicker">기억 뽑기</p>
        <h2 className="mt-1 mb-3 text-2xl font-semibold tracking-[-0.03em]">받은 말 다시 읽기</h2>
        {messages.length === 0 ? (
          <p className="m-0 text-[15px] leading-6 text-[var(--muted)]">아직 뽑을 말이 없어요. 롤링페이퍼에 먼저 모아 보세요.</p>
        ) : (
          <button type="button" className="primary-btn" onClick={drawMessage}>
            아무거나 한 장
          </button>
        )}
      </section>

      <section className="panel mb-4 p-5">
        <p className="kicker">가족 퀴즈</p>
        {quiz ? (
          <>
            <h2 className="mt-1 mb-4 text-2xl font-semibold tracking-[-0.03em]">{quiz.prompt}</h2>
            <div className="flex flex-wrap gap-2">
              {quiz.choices.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  className="chip"
                  data-active={quizAnswer === choice}
                  onClick={() => setQuizAnswer(choice)}
                >
                  {choice}
                </button>
              ))}
            </div>
            {quizAnswer ? (
              <p className="mt-4 mb-0 text-[15px] leading-6">
                {quizAnswer === quiz.answer ? "맞혔어요." : `아쉽네요. 정답은 ${quiz.answer}.`}
              </p>
            ) : null}
            <button
              type="button"
              className="ghost-btn mt-4"
              onClick={() => {
                setQuizIndex((value) => value + 1);
                setQuizAnswer("");
              }}
            >
              다른 문제 보기
            </button>
          </>
        ) : (
          <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
            퀴즈를 하려면 캘린더에 가족이 두 명 이상 있어야 해요.
          </p>
        )}
      </section>

      <section className="panel mb-4 p-5">
        <p className="kicker">오늘의 질문</p>
        <p className="mt-1 mb-0 text-[17px] leading-7">{promptForDate(today)}</p>
      </section>

      <section className="panel p-5">
        <p className="kicker">오늘의 미션</p>
        {mission ? (
          <>
            <h2 className="mt-1 mb-0 text-2xl font-semibold tracking-[-0.03em]">{mission.title}</h2>
            <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">{mission.detail}</p>
          </>
        ) : null}
      </section>

      <MessageModal message={picked} onClose={() => setPicked(null)} />
    </main>
  );
}
