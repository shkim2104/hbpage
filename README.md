# 한방스윙스 홈페이지

Next.js, Supabase, Vercel로 만든 동아리 홈페이지입니다. 화면의 숫자, 일정, 이름, 문구는 아직 임시로 넣은 내용입니다.

| 주소                                                                                 | 내용                                                                                                                 |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `/`                                                                                  | 메인 화면                                                                                                            |
| `/about/greeting`, `/about/history`, `/about/place`                                  | 동아리 소개: 인사말, 연혁, 연습 장소                                                                                 |
| `/activity/meeting`, `/activity/practice`, `/activity/assembly`, `/activity/gallery` | 활동: 정기 모임, 평일 연습, 개강·종강 총회, 갤러리                                                                   |
| `/game/schedule`, `/game/result`                                                     | 경기: 경기 일정, 경기 결과                                                                                           |
| `/team/player`, `/team/officer`                                                      | 선수단: 선수 소개, 역대 임원진                                                                                       |
| `/notice`, `/notice/번호`, `/news`, `/news/번호`                                     | 공지: 공지사항, 활동 소식                                                                                            |
| `/info/faq`, `/info/contact`                                                         | 안내: 자주 묻는 질문, 문의하기(화면만)                                                                               |
| `/apply`                                                                             | 신입 부원 지원서. 로그인 없이 제출합니다.                                                                            |
| `/login`                                                                             | 회원과 임원진 로그인. 임원진은 `/admin`으로, 회원은 메인으로 갑니다. `/admin/login`도 여기로 넘어갑니다.             |
| `/signup`                                                                            | 회원가입. 확인 메일의 링크는 `/auth/confirm`으로 돌아옵니다.                                                         |
| `/forgot-password`, `/reset-password`                                                | 비밀번호 찾기. 메일의 링크는 `/auth/reset`으로 돌아옵니다. 순서와 오류 찾는 법은 `lib/password-reset.ts`에 있습니다. |
| `/account`                                                                           | 내 정보, 로그아웃, 회원 탈퇴                                                                                         |
| `/privacy`                                                                           | 개인정보 처리방침                                                                                                    |
| `/admin`                                                                             | 관리자 홈. `admins`에 등록된 계정만 들어갑니다.                                                                      |
| `/admin/members`                                                                     | 회원 목록을 보고 관리자 권한을 주거나 뺍니다.                                                                        |
| `/admin/recruitments`                                                                | 모집을 만들고, 지원서를 심사하고, 엑셀용 CSV를 받습니다.                                                             |
| `/admin/notices`                                                                     | 공지를 쓰고 고치고, 메인 배너에 띄우고 순서를 정합니다.                                                              |
| `/admin/schedule`, `/admin/results`                                                  | 일정을 올리고 경기 결과를 넣습니다. 저장하면 바로 공개됩니다.                                                        |
| `/admin/players`                                                                     | 선수 정보와 사진을 올리고, 홈페이지에 보일지 정합니다.                                                               |
| `/admin/gallery`                                                                     | 사진 1~20장과 글을 묶은 게시물을 올리고 고치고 지웁니다. 쓰고 있는 저장 공간도 보여 줍니다.                          |
| `/admin/news`, `officers`, `pages`, `faq`, `inquiries`                               | 나머지 관리자 화면. 아직 화면만 있고 저장되지 않습니다.                                                              |
| `/api/session`                                                                       | 로그인한 본인의 이름과 관리자 여부를 알려 줍니다. 상단 메뉴를 띄울 때 씁니다.                                        |
| `/api/cron`                                                                          | 무료 DB가 멈추지 않도록 매일 한 번 조회합니다.                                                                       |

## 내용과 메뉴 고치기

- 로그인과 회원가입을 열거나 숨기는 값은 `lib/features.ts`에 있습니다. 지금은 둘 다 열려 있습니다.
- 메뉴 구성과 각 묶음의 상단 이미지는 `lib/navigation.ts`에서 바꿉니다.
- 공지와 배너는 관리자 화면에서 올립니다. 코드는 아래 "공지와 배너가 움직이는 순서"를 보세요.
- 배너에 띄운 공지가 없을 때 나오는 예시 배너는 `lib/content/data-banners.ts`에 있습니다. 공지를 하나라도 띄우면 예시는 나오지 않습니다.
- 경기 일정과 결과는 관리자 화면에서 올립니다. 한 일정이 어느 화면에 나오는지는 `lib/games.ts`, 저장은 `app/admin/(protected)/schedule/actions.ts`에 적어 두었습니다. 저장하지 못하면 Vercel의 Logs에서 `[일정` 또는 `[경기 결과`로 시작하는 줄을 봅니다.
- 선수는 관리자 화면에서 올립니다. 읽기는 `lib/players.ts`, 저장은 `app/admin/(protected)/players/actions.ts`에 있습니다. 저장하지 못하면 Vercel의 Logs에서 `[선수` 또는 `[사진`으로 시작하는 줄을 봅니다.
- 갤러리는 관리자 화면에서 게시물로 올립니다. 게시물 하나가 `gallery_posts` 표의 한 줄이고, 방문자 화면은 `app/(site)/activity/gallery`에 있습니다. 가운데 실밥은 `public/images/seam.svg`이고 좌우 배치는 `app/pages.css`의 `.seam`이 합니다. 읽기는 `lib/gallery.ts`, 저장은 `app/admin/(protected)/gallery/actions.ts`에 있습니다. 무료 저장 공간(1GB)을 넘지 않게 900MB에서 멈추며, 기준은 `lib/photos.ts`의 `STOP_BYTES`입니다.
- 활동 소식, 연혁 같은 내용은 `lib/content/`의 `data-*.ts`에 모여 있습니다. 화면은 `lib/content/index.ts`의 함수만 부르므로, 나중에 DB로 옮길 때 이 함수 안쪽만 바꾸면 됩니다.
- 관리자 화면에만 쓰는 임시 내용은 `lib/content/admin.ts`에 있습니다.
- 색과 공통 요소는 `app/globals.css`, 상단과 하단은 `app/site.css`, 공개 화면은 `app/pages.css`, 관리자 화면은 `app/admin/admin.css`에 있습니다.

## 공지와 배너가 움직이는 순서

1. 관리자가 `/admin/notices`에서 글을 저장합니다. 사진은 브라우저가 먼저 줄입니다(`lib/resize-image.ts`).
2. `app/admin/(protected)/notices/actions.ts`가 권한과 입력값을 확인하고, 사진은 Storage의 `photos` 버킷에(`lib/photos.ts`), 글은 `notices` 표에 저장합니다.
   배너 사진은 자르지 않고, PC와 휴대폰에서 보일 크기와 위치를 숫자로 저장합니다(`lib/banner-crop.ts`).
3. 저장이 끝나면 방문자 화면을 새로 만듭니다. 메인 배너, 공지사항, 공지 상세가 `lib/notices.ts`로 같은 표를 읽습니다.

| 이런 일이 생기면              | 여기를 봅니다                                                                                    |
| ----------------------------- | ------------------------------------------------------------------------------------------------ |
| 저장하지 못했다는 안내가 뜬다 | Vercel의 Logs에서 `[공지` 또는 `[사진`으로 시작하는 줄                                           |
| 공지가 모두 사라졌다          | Vercel의 Logs에서 `[공지 읽기]`. 표가 없으면 `supabase/migrations/`를 실행합니다                 |
| 사진만 보이지 않는다          | `next.config.ts`의 사진 주소 허용과 Vercel의 `NEXT_PUBLIC_SUPABASE_URL`                          |
| 본문 모양이 이상하다          | `lib/notice-body.ts`                                                                             |
| 배너 사진이 미리보기와 다르다 | `lib/banner-crop.ts`, `pages.css`의 `.banner__image`, `admin.css`의 `.crop-frame__image`         |
| 배너가 나오지 않는다          | 글이 임시 저장인지, "배너에 보일 마지막 날"이 지났는지. 조건은 `lib/notices.ts`의 `isBannerLive` |

## 기능을 추가할 때

기능마다 최신 `main`에서 `feature/이름` 브랜치를 새로 만들고, 확인이 끝나면 `main`에 합칩니다. `main`에 합치면 정식 홈페이지에 바로 배포됩니다. 코드에는 무엇을 어떤 순서로 하는지와 오류가 나면 볼 곳을 주석으로 적습니다.

## 처음 배포하기

개인 계정보다 동아리 공용 이메일로 가입하면 임원진이 바뀔 때 넘겨주기 쉽습니다.

### 1. Supabase

1. [supabase.com](https://supabase.com/dashboard)에서 새 프로젝트를 만듭니다. 지역은 Seoul을 고릅니다.
2. SQL Editor에 `supabase/migrations/`의 파일 내용을 이름 순서대로 붙여 넣고 실행합니다.
3. 아래 "회원가입 설정"대로 Authentication을 설정합니다.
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

### 3. 회원가입 설정

Supabase의 Authentication 메뉴에서 정합니다.

1. URL Configuration의 Site URL에 홈페이지 주소를, Redirect URLs에 `홈페이지 주소/auth/confirm`을 넣습니다.
2. Sign In / Providers > Email에서 Confirm email을 켜 두고, 비밀번호 최소 길이를 10으로 바꿉니다.
3. Emails > SMTP Settings에 메일을 보낼 계정을 연결합니다. 연결하지 않으면 Supabase 프로젝트 팀원에게만 확인 메일이 가므로 다른 사람은 가입할 수 없습니다. SMTP 비밀번호는 Supabase에만 넣고 저장소에는 올리지 마세요.

## 회원 정보와 보안

- 이메일과 비밀번호는 Supabase Auth가 보관하며, 비밀번호는 해시로만 저장됩니다. `members`에는 이름과 동의 기록(방침 시행일, 시각)만 둡니다.
- 회원은 본인 정보만, `admins`에 등록된 임원진은 회원 목록까지 볼 수 있습니다. DB의 RLS가 막으므로 화면 코드가 틀려도 지켜집니다.
- 회원이 탈퇴하면 계정과 회원 정보가 함께 지워집니다. 임원진은 `admins`에서 빠진 뒤에 탈퇴할 수 있습니다.
- 보관 기간이 지난 지원서와 하루 넘게 메일을 확인하지 않은 가입은 DB의 예약 작업(`purge-expired-data`)이 매일 새벽 3시에 지웁니다.
- 수집 항목이나 목적을 바꾸면 `app/(plain)/privacy/page.tsx`와 가입 화면의 안내를 고치고 `lib/privacy.ts`의 시행일도 바꿉니다.
- DB는 화면에서 직접 고치지 말고 `supabase/migrations/`에 새 파일을 추가해 바꿉니다. 접근 권한 테스트는 `supabase/tests/`에 있습니다.
- 학기에 한 번 Supabase의 Advisors > Security와 `npm audit`를 확인하세요. Supabase 무료 요금제는 자동 백업이 없습니다.

## 임원진이 바뀔 때

새 임원진이 홈페이지에서 회원가입을 하면, 관리자가 `/admin/members`에서 스위치를 켜 관리자로 등록합니다. 이전 임원진은 같은 화면에서 스위치를 끕니다. 마지막 관리자는 끌 수 없으니 새 임원진을 먼저 등록하세요. 위 5번의 SQL은 맨 처음 관리자 한 명을 등록할 때만 씁니다.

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
