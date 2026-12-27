# 한방스윙스 홈페이지

Next.js, Supabase, Vercel로 만든 동아리 홈페이지입니다. 화면의 숫자, 일정, 이름, 문구는 아직 임시로 넣은 내용입니다.

| 주소                                                                                                                      | 내용                                                                             |
| ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `/`                                                                                                                       | 메인 화면                                                                        |
| `/about/greeting`, `/about/history`, `/about/place`                                                                       | 동아리 소개: 인사말, 연혁, 연습 장소                                             |
| `/activity/meeting`, `/activity/practice`, `/activity/assembly`, `/activity/gallery`                                      | 활동: 정기 모임, 평일 연습, 개강·종강 총회, 갤러리                               |
| `/game/schedule`, `/game/result`                                                                                          | 경기: 경기 일정, 경기 결과                                                       |
| `/team/player`, `/team/officer`                                                                                           | 선수단: 선수 소개, 역대 임원진                                                   |
| `/notice`, `/notice/번호`, `/news`, `/news/번호`                                                                          | 공지: 공지사항, 활동 소식                                                        |
| `/info/faq`, `/info/contact`                                                                                              | 안내: 자주 묻는 질문, 문의하기(화면만)                                           |
| `/apply`                                                                                                                  | 신입 부원 지원서. 로그인 없이 제출합니다.                                        |
| `/login`                                                                                                                  | 임원진 로그인. `/admin/login`도 여기로 넘어갑니다.                               |
| `/signup`                                                                                                                 | 회원가입(화면만). 가입 기능을 만들 때까지 없는 페이지로 숨겨 두었습니다.         |
| `/admin`                                                                                                                  | 관리자 홈. `admins`에 등록된 계정만 들어갑니다.                                  |
| `/admin/recruitments`                                                                                                     | 모집을 만들고, 지원서를 심사하고, 엑셀용 CSV를 받습니다.                         |
| `/admin/notices`, `schedule`, `results`, `news`, `gallery`, `players`, `officers`, `pages`, `faq`, `inquiries`, `members` | 나머지 관리자 화면. 아직 화면만 있고 저장되지 않습니다.                          |
| `/api/session`                                                                                                            | 로그인한 관리자에게만 이름을 알려 줍니다. 상단의 "관리자 메뉴"를 띄울 때 씁니다. |
| `/api/cron`                                                                                                               | 매일 한 번 보관 기간이 지난 지원서를 지웁니다.                                   |

## 내용과 메뉴 고치기

- 로그인과 회원가입을 열거나 숨기는 값은 `lib/features.ts`에 있습니다. 지금은 로그인만 열려 있습니다.
- 메뉴 구성과 각 묶음의 상단 이미지는 `lib/navigation.ts`에서 바꿉니다.
- 공지, 경기, 선수, 연혁 같은 내용은 `lib/content/`의 `data-*.ts`에 모여 있습니다. 화면은 `lib/content/index.ts`의 함수만 부르므로, 나중에 DB로 옮길 때 이 함수 안쪽만 바꾸면 됩니다.
- 관리자 화면에만 쓰는 임시 내용은 `lib/content/admin.ts`에 있습니다.
- 색과 공통 요소는 `app/globals.css`, 상단과 하단은 `app/site.css`, 공개 화면은 `app/pages.css`, 관리자 화면은 `app/admin/admin.css`에 있습니다.

## 처음 배포하기

개인 계정보다 동아리 공용 이메일로 가입하면 임원진이 바뀔 때 넘겨주기 쉽습니다.

### 1. Supabase

1. [supabase.com](https://supabase.com/dashboard)에서 새 프로젝트를 만듭니다. 지역은 Seoul을 고릅니다.
2. SQL Editor에 `supabase/migrations/20261226000000_recruiting.sql` 내용을 붙여 넣고 실행합니다.
3. Authentication 설정에서 새 사용자 가입(Allow new users to sign up)을 끕니다.
4. Authentication > Users에서 임원진 계정을 만듭니다. 비밀번호는 10자 이상으로 정합니다.
5. SQL Editor에서 그 계정을 임원진으로 등록합니다.

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = '임원진 이메일';
   ```

### 2. Vercel

1. [vercel.com/new](https://vercel.com/new)에서 이 GitHub 저장소를 가져옵니다.
2. Environment Variables에 `.env.example`의 두 값을 넣습니다. 값은 Supabase 프로젝트 설정의 API Keys에 있습니다. `sb_secret_`로 시작하는 비밀 키는 쓰지 않으니 넣지 마세요.
3. Deploy를 누릅니다. 환경 변수를 나중에 바꿨다면 다시 배포해야 적용됩니다.
4. 프로젝트의 Settings > Domains에 도메인을 추가하고, 화면에 나오는 DNS 값을 도메인 구입처에 넣습니다.

## 임원진이 바뀔 때

새 계정을 위 4번, 5번 순서로 등록하고, 이전 계정은 Authentication > Users에서 삭제합니다. 삭제하면 임원진 권한도 함께 사라집니다.

## 매 학기 모집

1. `/admin/recruitments`에서 새 모집을 만들고 공개로 저장합니다. 시작 시각과 마감 시각에 맞춰 지원서가 열리고 닫힙니다.
2. 마감 후 심사하고 CSV를 받아 둡니다. 보관 일수가 지나면 지원서는 자동으로 삭제되고 되돌릴 수 없습니다.

Supabase 무료 프로젝트는 오래 쓰지 않으면 멈출 수 있으니 모집 전에 `/admin`에 들어가지는지 확인하세요.

## 개발

Docker가 필요합니다.

```bash
npm install
npx supabase start        # 로컬 DB. 끝나면 URL과 PUBLISHABLE_KEY가 나옵니다
cp .env.example .env.local
npm run dev
npx supabase test db      # 접근 권한 테스트
npm run format            # 코드 모양 정리(Prettier)
```
