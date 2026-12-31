export type ContentDate = {
  year: number;
  month: number;
  day: number;
};

function todayInSeoul(now = new Date()): ContentDate {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return { year: read("year"), month: read("month"), day: read("day") };
}

export const OCCASIONS = ["그냥", "생일", "응원", "감사", "새해", "보고싶음"] as const;
export type Occasion = (typeof OCCASIONS)[number];

export const ACTIVITY_TAGS = ["전체", "10분", "집", "밖", "밤", "주말", "강아지"] as const;
export type ActivityTag = (typeof ACTIVITY_TAGS)[number];

export const PHRASE_PACKS: Record<Occasion, readonly string[]> = {
  그냥: [
    "요즘 잘 지내지? 생각나서 남겨.",
    "별일 없지? 그냥 안부가 궁금했어.",
    "오늘 하루는 어땠어?",
    "다음에 만나면 밥 먹자.",
    "너 생각하면 그냥 웃음 나.",
    "연락이 뜸해도 괜찮으니까, 잘 지내.",
    "문득 생각나서 한 줄 남겨.",
    "이번 주도 고생했어.",
  ],
  생일: [
    "생일 축하해. 맛있는 거 많이 먹어.",
    "오늘은 네가 주인공이야. 하고 싶은 거 해.",
    "생일 축하해. 올해도 네 편이야.",
    "케이크보다 네가 더 반가운 날이야.",
    "원하는 거 하나쯤은 꼭 이뤄지는 하루였으면.",
    "생일 축하해. 무리하지 말고 푹 쉬어.",
    "오늘만큼은 걱정 내려놓고 즐겨.",
    "생일 축하해. 내년에도 이렇게 남겨 줄게.",
  ],
  응원: [
    "항상 응원할게. 무리하지 마.",
    "지금처럼만 해도 충분해.",
    "잘하고 있어. 내가 봤어.",
    "힘들면 잠깐 멈춰도 돼.",
    "결과는 몰라도, 과정은 멋졌어.",
    "오늘은 너 자신을 좀 칭찬해.",
    "천천히 가도 도착하면 돼.",
    "옆에 있을게. 혼자 끌어안지 마.",
  ],
  감사: [
    "같이 있어서 든든했어.",
    "그때 도와줘서 고마웠어.",
    "별말 안 해도 챙겨 줘서 고마워.",
    "네가 있어서 하루가 덜 힘들었어.",
    "사소한 것도 기억해 줘서 고마워.",
    "오늘은 고맙다는 말부터 하고 싶었어.",
    "네가 웃으면 주변이 편해져.",
    "늘 한결같아서 고마워.",
  ],
  새해: [
    "올해도 건강하고, 하고 싶은 거 해.",
    "새해엔 덜 바쁘고 더 자주 보자.",
    "작년보다 조금 더 가벼운 한 해였으면.",
    "새해 복 많이 받아. 밥은 잘 챙겨 먹어.",
    "올해는 미뤄 둔 거 하나만 해보자.",
    "새로운 한 해도 네 속도로 가면 돼.",
    "새해에도 잘 부탁해.",
    "올해는 좋은 소식이 먼저 왔으면.",
  ],
  보고싶음: [
    "너랑 있으면 그냥 편해.",
    "문득 보고 싶어서 남겨.",
    "다음에 만나면 그때 못 한 얘기 하자.",
    "요즘 네 웃음이 좀 그립다.",
    "멀리 있어도 네 편인 사람 여기 있어.",
    "시간 되면 얼굴 한 번 보자.",
    "보고 싶다는 말이 제일 먼저 떠올랐어.",
    "다음에 만나면 산책부터 하자.",
  ],
};

export const DAILY_PROMPTS = [
  "요즘 제일 자주 듣는 노래는?",
  "최근에 혼자 웃었던 일은?",
  "올해 꼭 먹고 싶은 음식은?",
  "지금 가장 갖고 싶은 하루는 어떤 모습이야?",
  "최근에 고마웠던 작은 일은?",
  "다음에 같이 가고 싶은 곳은?",
  "요즘 빠진 취미나 관심사는?",
  "어릴 때 불리던 별명이 있어?",
  "비 오는 날 하고 싶은 일은?",
  "올해 새로 해본 일이 있어?",
  "요즘 나를 웃게 하는 사람은?",
  "다시 보고 싶은 영화나 드라마는?",
  "오늘 나를 살린 사소한 것은?",
  "나중에 꼭 배우고 싶은 것은?",
  "최근에 산 것 중 잘 산 것은?",
  "혼자만의 아지트가 있다면 어디야?",
  "요즘 자주 하는 혼잣말은?",
  "가장 좋아하는 계절과 그 이유는?",
  "최근에 미뤄 둔 일은 뭐야?",
  "누군가에게 받은 최고의 칭찬은?",
  "지금 냉장고에 있으면 행복한 음식은?",
  "다시 아이로 돌아간다면 하고 싶은 일은?",
  "요즘 나를 지탱하는 루틴은?",
  "올해 찍고 싶은 사진 한 장은?",
  "가장 좋아하는 냄새는?",
  "최근에 새로 알게 된 사실은?",
  "힘든 날 나를 달래는 방법은?",
  "같이 밤새 이야기하고 싶은 주제는?",
  "요즘 자주 가는 장소는?",
  "어릴 때 장래희망은 뭐였어?",
  "지금 듣고 싶은 말은?",
  "최근에 용기 낸 일이 있어?",
  "가장 좋아하는 간식은?",
  "올해 버리고 싶은 습관은?",
  "다음에 배우고 싶은 요리는?",
  "나를 설명하는 단어 세 개는?",
  "최근에 본 하늘 중에 기억나는 장면은?",
  "주말에 아무 계획 없으면 뭐 해?",
  "가장 좋아하는 가족 메뉴는?",
  "요즘 나를 설레게 하는 작은 일은?",
  "다시 듣고 싶은 조언이 있어?",
  "오늘 하루를 색깔로 말하면?",
  "최근에 선물하고 싶었던 것은?",
  "가장 편한 옷차림은?",
  "올해 가보고 싶은 동네는?",
  "나를 웃기는 가족 에피소드는?",
  "지금 필요한 휴식은 어떤 모습이야?",
  "내일의 나에게 한 줄 남긴다면?",
] as const;

export type FamilyActivity = {
  title: string;
  detail: string;
  tags: readonly Exclude<ActivityTag, "전체">[];
};

export const FAMILY_ACTIVITIES: readonly FamilyActivity[] = [
  { title: "냉장고 파먹기", detail: "있는 재료로 저녁 메뉴를 같이 정해 보세요.", tags: ["집", "10분"] },
  { title: "가족 플레이리스트", detail: "각자 요즘 듣는 노래 두 곡씩 모아 보세요.", tags: ["집", "밤"] },
  { title: "사진 한 장 찾기", detail: "앨범에서 오래된 사진 한 장을 골라 그날 이야기를 나눠 보세요.", tags: ["집", "주말"] },
  { title: "저녁 산책", detail: "동네를 한 바퀴 돌면서 올해 좋았던 일을 하나씩 말해 보세요.", tags: ["밖", "밤"] },
  { title: "강아지 간식 시간", detail: "간식을 숨겨 두고 찾는 놀이를 해 보세요.", tags: ["강아지", "집", "10분"] },
  { title: "보드게임 한 판", detail: "짧게 끝나는 게임으로 승부를 내 보세요.", tags: ["집", "주말"] },
  { title: "영화 엔딩 상상", detail: "같이 보다가 끝나기 전에 멈추고 결말을 말해 보세요.", tags: ["집", "밤"] },
  { title: "내일 메뉴 투표", detail: "후보 세 개를 적고 다수결로 정해 보세요.", tags: ["집", "10분"] },
  { title: "칭찬 돌아가며 하기", detail: "한 사람씩 오늘 고마웠던 점을 말해 보세요.", tags: ["집", "10분", "밤"] },
  { title: "창밖 날씨 기록", detail: "오늘 하늘을 한 줄로 적고 내일과 비교해 보세요.", tags: ["집", "10분"] },
  { title: "동네 빵집 탐방", detail: "가본 적 없는 가게에서 메뉴 하나만 골라 보세요.", tags: ["밖", "주말"] },
  { title: "손편지 쓰기", detail: "롤링페이퍼 말고 종이에 세 줄만 적어 건네 보세요.", tags: ["집", "밤"] },
  { title: "어릴 때 간식 재현", detail: "예전에 좋아하던 간식을 다시 만들어 보세요.", tags: ["집", "주말"] },
  { title: "가족 퀴즈", detail: "서로의 최애 음식, 노래, 계절을 맞춰 보세요.", tags: ["집", "10분"] },
  { title: "식물에 물 주기", detail: "집에 있는 화분을 같이 돌보고 이름을 지어 보세요.", tags: ["집", "10분"] },
  { title: "야경 보러 가기", detail: "가까운 곳에서 밤 풍경을 보고 사진 한 장만 남겨 보세요.", tags: ["밖", "밤", "주말"] },
  { title: "강아지 산책 코스 바꾸기", detail: "늘 가던 길 대신 한 블록만 다른 길로 가 보세요.", tags: ["강아지", "밖"] },
  { title: "서랍 하나 정리", detail: "미뤄 둔 서랍 하나만 같이 비워 보세요.", tags: ["집", "주말"] },
  { title: "라디오처럼 사연 읽기", detail: "롤링페이퍼 메시지 하나를 골라 소리 내 읽어 보세요.", tags: ["집", "밤"] },
  { title: "오늘의 미션 뽑기", detail: "쪽지에 할 일을 적어 하나 뽑아 바로 해 보세요.", tags: ["집", "10분"] },
  { title: "시장 장보기", detail: "제철 과일 하나만 골라 같이 먹어 보세요.", tags: ["밖", "주말"] },
  { title: "조명 낮추고 수다", detail: "화면을 끄고 오늘 있었던 일만 이야기해 보세요.", tags: ["집", "밤"] },
  { title: "가족 별명 짓기", detail: "서로를 하루 동안 부를 별명을 정해 보세요.", tags: ["집", "10분"] },
  { title: "비 오는 날 실내 소풍", detail: "거실에 돗자리를 펴고 간식을 나눠 보세요.", tags: ["집", "주말"] },
  { title: "아침 스트레칭", detail: "일어나서 5분만 같이 몸을 풀어 보세요.", tags: ["집", "10분"] },
  { title: "동네 도서관 가기", detail: "각자 책 한 권을 골라 표지만 소개해 보세요.", tags: ["밖", "주말"] },
  { title: "강아지 사진 콘테스트", detail: "오늘 찍은 사진 중 베스트를 골라 보세요.", tags: ["강아지", "집", "10분"] },
  { title: "올해 버킷 세 줄", detail: "거창하지 않은 목표를 세 줄만 적어 보세요.", tags: ["집", "밤"] },
  { title: "같이 요리 중계", detail: "한 사람은 요리하고 한 사람은 중계해 보세요.", tags: ["집", "주말"] },
  { title: "추억의 노래 맞히기", detail: "앞부분만 틀고 제목을 맞춰 보세요.", tags: ["집", "밤"] },
  { title: "감사 메시지 보내기", detail: "생각난 사람에게 롤링페이퍼 링크를 보내 보세요.", tags: ["집", "10분"] },
  { title: "해 질 녘 걷기", detail: "노을이 보이는 쪽으로 천천히 걸어 보세요.", tags: ["밖", "밤"] },
  { title: "가족 메뉴 레시피 적기", detail: "자주 해 먹는 메뉴의 순서를 짧게 남겨 보세요.", tags: ["집", "주말"] },
  { title: "오늘의 날씨 옷 고르기", detail: "내일 입을 옷을 미리 같이 골라 보세요.", tags: ["집", "10분", "밤"] },
  { title: "창의 낙서 대회", detail: "종이에 1분 동안 그려서 제목을 붙여 보세요.", tags: ["집", "10분"] },
  { title: "주말 늦잠 브런치", detail: "간단하게라도 늦은 아침을 같이 차려 보세요.", tags: ["집", "주말"] },
];

export const WEEKEND_PLANS = [
  "오전엔 늦잠, 오후엔 동네 한 바퀴, 저녁엔 같이 요리하기",
  "시장에서 과일 사고, 집에서 영화 한 편 보기",
  "사진 정리하고, 그중 한 장으로 이야기 나누기",
  "가까운 공원에 돗자리 펴고 간식 먹기",
  "각자 할 일 한 시간, 그다음엔 같이 게임하기",
  "안 가본 카페 가서 메뉴 하나씩 바꿔 마시기",
  "옷장 정리하고, 안 입는 옷은 따로 모아 두기",
  "해 지기 전에 산책하고, 돌아와 롤링페이퍼 읽기",
] as const;

export const NIGHT_NOTES = [
  "오늘은 여기까지. 내일은 조금만 천천히 해도 돼요.",
  "물 한 잔 마시고, 화면은 이제 꺼도 괜찮아요.",
  "잘한 일 하나만 떠올리고 눈을 감아 보세요.",
  "내일 아침에 먹을 것을 미리 생각해 두면 하루가 가벼워져요.",
  "연락을 못 했어도 괜찮아요. 마음은 남겨 둘 수 있어요.",
  "오늘의 피로는 오늘의 것으로 두고 주무세요.",
] as const;

export const HOLIDAY_PROMPTS = [
  "쉬는 날에 제일 하고 싶은 일은?",
  "오늘은 누구와 같이 있고 싶나요?",
  "쉬는 날 꼭 먹고 싶은 음식은?",
  "오늘은 누구에게 먼저 연락하고 싶나요?",
  "쉬는 날 아침은 어떤 모습이면 좋겠어요?",
  "오늘 하루를 천천히 보낸다면 뭐부터 할까요?",
] as const;

export const RAIN_PROMPTS = [
  "비 오는 날 듣고 싶은 소리는?",
  "창밖이 흐릴 때 생각나는 사람은?",
  "비 오는 날 집에서 하고 싶은 일은?",
  "비 오는 날 먹고 싶은 음식은?",
  "우산 없이 걷고 싶은 곳이 있나요?",
  "비 오는 날의 기억 중 남아 있는 장면은?",
] as const;

export const SNOW_PROMPTS = [
  "눈 오는 날 생각나는 기억은?",
  "눈 오는 날 먹고 싶은 음식은?",
  "창밖에 눈이 오면 제일 먼저 뭐 하고 싶나요?",
  "눈 오는 날 같이 있고 싶은 사람은?",
  "눈 오는 날 듣고 싶은 노래는?",
  "첫눈 오면 누구에게 먼저 말하고 싶나요?",
] as const;

export const RAIN_WEEKEND_PLANS = [
  "늦잠 자고, 집에서 영화 한 편 보고, 따뜻한 거 먹기",
  "창밖 보면서 사진 정리하고, 그중 한 장으로 이야기하기",
  "거실에 돗자리 펴고 간식 먹기",
  "각자 할 일 한 시간, 그다음엔 같이 게임하기",
  "실내에서 보드게임 하고, 저녁엔 같이 요리하기",
] as const;

export const SNOW_WEEKEND_PLANS = [
  "눈 구경하고, 들어와 따뜻한 거 마시기",
  "집에서 간식 만들고, 창밖 사진 한 장 남기기",
  "짧은 눈길 산책 뒤 영화 한 편 보기",
  "어릴 때 눈 오던 날 이야기 나누기",
  "담요 덮고 같이 쉬다가 저녁 메뉴 정하기",
] as const;

export type DayMood = {
  holidays: readonly string[];
  weatherKind: "clear" | "cloud" | "rain" | "snow" | "storm" | "fog" | null;
};

export function isOccasion(value: string): value is Occasion {
  return (OCCASIONS as readonly string[]).includes(value);
}

export function isActivityTag(value: string): value is ActivityTag {
  return (ACTIVITY_TAGS as readonly string[]).includes(value);
}

export function dayNumber(date: ContentDate): number {
  return Math.floor(Date.UTC(date.year, date.month - 1, date.day) / 86_400_000);
}

export function pickByDate<T>(items: readonly T[], date: ContentDate, salt = 0): T {
  if (items.length === 0) {
    throw new Error("고를 항목이 없습니다.");
  }
  const index = Math.abs(dayNumber(date) + salt) % items.length;
  return items[index] as T;
}

export function promptForDate(date: ContentDate = todayInSeoul()): string {
  return pickByDate(DAILY_PROMPTS, date);
}

export function weekendPlanForDate(date: ContentDate = todayInSeoul()): string {
  return pickByDate(WEEKEND_PLANS, date, 3);
}

export function nightNoteForDate(date: ContentDate = todayInSeoul()): string {
  return pickByDate(NIGHT_NOTES, date, 7);
}

function indoorActivity(activity: FamilyActivity): boolean {
  return activity.tags.includes("집") || !activity.tags.includes("밖");
}

export function activitiesForMood(mood: DayMood): FamilyActivity[] {
  switch (mood.weatherKind) {
    case "rain":
    case "snow":
    case "storm":
      return FAMILY_ACTIVITIES.filter(indoorActivity);
    case "clear":
    case "cloud":
    case "fog":
    case null:
      return [...FAMILY_ACTIVITIES];
    default: {
      const exhaustive: never = mood.weatherKind;
      return exhaustive;
    }
  }
}

export function promptForDay(date: ContentDate, mood: DayMood): string {
  if (mood.holidays.length > 0) return pickByDate(HOLIDAY_PROMPTS, date, 11);
  switch (mood.weatherKind) {
    case "rain":
    case "storm":
      return pickByDate(RAIN_PROMPTS, date, 13);
    case "snow":
      return pickByDate(SNOW_PROMPTS, date, 17);
    case "clear":
    case "cloud":
    case "fog":
    case null:
      return promptForDate(date);
    default: {
      const exhaustive: never = mood.weatherKind;
      return exhaustive;
    }
  }
}

export function weekendPlanForDay(date: ContentDate, mood: DayMood): string {
  switch (mood.weatherKind) {
    case "rain":
    case "storm":
      return pickByDate(RAIN_WEEKEND_PLANS, date, 3);
    case "snow":
      return pickByDate(SNOW_WEEKEND_PLANS, date, 5);
    case "clear":
    case "cloud":
    case "fog":
    case null:
      return weekendPlanForDate(date);
    default: {
      const exhaustive: never = mood.weatherKind;
      return exhaustive;
    }
  }
}

export function activitiesForDate(date: ContentDate = todayInSeoul(), count = 3): FamilyActivity[] {
  return pickActivities(FAMILY_ACTIVITIES, date, count);
}

export function activitiesForDay(date: ContentDate, mood: DayMood, count = 3): FamilyActivity[] {
  const pool = activitiesForMood(mood);
  return pickActivities(pool.length > 0 ? pool : FAMILY_ACTIVITIES, date, count);
}

function pickActivities(pool: readonly FamilyActivity[], date: ContentDate, count: number): FamilyActivity[] {
  if (pool.length === 0) return [];
  const start = Math.abs(dayNumber(date)) % pool.length;
  return Array.from({ length: Math.min(count, pool.length) }, (_, offset) => {
    return pool[(start + offset) % pool.length] as FamilyActivity;
  });
}

export function seasonNote(month: number): string {
  if (month === 12 || month <= 2) return "겨울이에요. 따뜻한 실내 활동이 잘 맞아요.";
  if (month <= 5) return "봄이에요. 짧은 산책과 새 메뉴가 잘 맞아요.";
  if (month <= 8) return "여름이에요. 해 진 뒤 가벼운 외출이 잘 맞아요.";
  if (month <= 11) return "가을이에요. 사진과 산책을 같이 하기 좋아요.";
  return "이번 달 활동을 천천히 골라 보세요.";
}

export function dayNote(
  month: number,
  mood: DayMood,
  weatherText: string | null,
): string {
  const parts: string[] = [];
  if (mood.holidays.length > 0) {
    parts.push(`오늘은 ${mood.holidays.join(", ")}이에요.`);
  }
  if (weatherText) parts.push(weatherText);
  if (parts.length === 0) return seasonNote(month);
  switch (mood.weatherKind) {
    case "rain":
    case "storm":
      parts.push("밖보다는 집에서 할 일이 잘 맞아요.");
      break;
    case "snow":
      parts.push("눈 오는 날이라 따뜻한 실내 활동을 먼저 골랐어요.");
      break;
    case "clear":
    case "cloud":
    case "fog":
    case null:
      break;
    default: {
      const exhaustive: never = mood.weatherKind;
      return exhaustive;
    }
  }
  return parts.join(" ");
}

export function phrasesFor(occasion: Occasion): readonly string[] {
  switch (occasion) {
    case "그냥":
    case "생일":
    case "응원":
    case "감사":
    case "새해":
    case "보고싶음":
      return PHRASE_PACKS[occasion];
    default: {
      const exhaustive: never = occasion;
      return exhaustive;
    }
  }
}

export function activitiesForTag(tag: ActivityTag): FamilyActivity[] {
  switch (tag) {
    case "전체":
      return [...FAMILY_ACTIVITIES];
    case "10분":
    case "집":
    case "밖":
    case "밤":
    case "주말":
    case "강아지":
      return FAMILY_ACTIVITIES.filter((activity) => activity.tags.includes(tag));
    default: {
      const exhaustive: never = tag;
      return exhaustive;
    }
  }
}
