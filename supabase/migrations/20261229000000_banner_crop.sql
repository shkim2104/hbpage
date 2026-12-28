-- 배너 사진의 크기와 위치: 관리자가 공지를 쓰는 화면에서 PC와 휴대폰을 따로 맞춘 값.
--
-- 사진 파일은 자르지 않고 숫자만 저장하므로 언제든 다시 맞출 수 있다.
--   x, y: 보이는 위치(%). 0은 왼쪽/위, 50은 가운데, 100은 오른쪽/아래
--   zoom: 크기(%). 100은 배너를 빈틈없이 채우는 가장 작은 크기, 200은 그 두 배
-- 이미 있는 글은 기본값(가운데, 100%)이 들어가 지금과 똑같이 보인다.
-- 이 숫자를 화면에 쓰는 규칙은 lib/banner-crop.ts에 있다.
alter table public.notices
  add column banner_pc_x smallint not null default 50 check (banner_pc_x between 0 and 100),
  add column banner_pc_y smallint not null default 50 check (banner_pc_y between 0 and 100),
  add column banner_pc_zoom smallint not null default 100 check (banner_pc_zoom between 100 and 200),
  add column banner_mobile_x smallint not null default 50 check (banner_mobile_x between 0 and 100),
  add column banner_mobile_y smallint not null default 50 check (banner_mobile_y between 0 and 100),
  add column banner_mobile_zoom smallint not null default 100 check (banner_mobile_zoom between 100 and 200);
