# 한방스윙스 홈페이지

Next.js, Supabase, Vercel로 만든 동아리 홈페이지입니다. 메인 화면은 디자인이 확정되기 전까지 임시로 둡니다.

| 주소 | 내용 |
| --- | --- |
| `/apply` | 신입부원 지원서. 로그인 없이 제출합니다. |
| `/admin` | 임원진 화면. 모집을 만들고, 지원서를 심사하고, 엑셀용 CSV를 받습니다. |
| `/api/cron` | 매일 한 번 보관 기간이 지난 지원서를 지웁니다. |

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

1. `/admin`에서 새 모집을 만들고 공개로 저장합니다. 시작 시각과 마감 시각에 맞춰 지원서가 열리고 닫힙니다.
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
```
