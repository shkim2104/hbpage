import type { Metadata } from "next";
import { PRIVACY_VERSION } from "@/lib/privacy";

export const metadata: Metadata = { title: "개인정보 처리방침" };

export default function PrivacyPage() {
  return (
    <main id="main" className="policy" tabIndex={-1}>
      <article className="article">
        <header className="article__head">
          <h1>개인정보 처리방침</h1>
          <p className="article__meta">시행일 {PRIVACY_VERSION}</p>
        </header>
        <div className="article__body">
          <p>
            한방스윙스는 홈페이지를 운영하는 데 꼭 필요한 개인정보만 받고, 아래에 적은 목적에만
            씁니다.
          </p>

          <h3>1. 수집하는 정보와 목적, 보관 기간</h3>
          <dl className="fact-table">
            <div>
              <dt>회원가입</dt>
              <dd>
                이름, 이메일, 비밀번호를 회원 확인과 로그인에 씁니다. 탈퇴하면 바로 삭제합니다. 메일
                확인을 마치지 않은 가입은 하루가 지나면 자동으로 삭제합니다.
              </dd>
            </div>
            <div>
              <dt>부원 지원</dt>
              <dd>
                이름, 학번, 연락처, 이메일, 지원서 답변을 신입 부원 선발과 결과 안내에 씁니다.
                모집마다 지원서에 안내한 기간이 지나면 자동으로 삭제합니다.
              </dd>
            </div>
            <div>
              <dt>선수 소개</dt>
              <dd>
                본인이 동의한 선수의 이름, 등번호, 포지션, 학번, 학부, 사진을 홈페이지에 공개합니다.
                본인이 내려 달라고 요청하면 바로 삭제합니다.
              </dd>
            </div>
            <div>
              <dt>활동 사진</dt>
              <dd>
                동아리 활동을 알리려고 활동 사진을 갤러리와 공지에 공개합니다. 사진에 나온 사람이
                내려 달라고 요청하면 바로 삭제합니다.
              </dd>
            </div>
            <div>
              <dt>자동 기록</dt>
              <dd>
                접속 IP, 접속 시각, 브라우저 종류가 로그인 유지와 부정 이용 방지를 위해 기록됩니다.
              </dd>
            </div>
          </dl>

          <h3>2. 다른 곳에 제공하거나 맡기는 경우</h3>
          <p>
            개인정보를 다른 사람이나 단체에 제공하지 않습니다. 홈페이지 운영을 위해 아래 회사의
            서비스를 이용합니다.
          </p>
          <dl className="fact-table">
            <div>
              <dt>Supabase</dt>
              <dd>로그인과 데이터 보관. 데이터베이스는 서울 지역 서버에 있습니다.</dd>
            </div>
            <div>
              <dt>Vercel</dt>
              <dd>홈페이지 화면과 요청 처리</dd>
            </div>
          </dl>

          <h3>3. 안전하게 지키는 방법</h3>
          <p>
            비밀번호는 되돌릴 수 없는 형태로 바꿔 저장하므로 관리자도 알 수 없습니다. 홈페이지와
            주고받는 내용과 저장된 데이터는 암호화됩니다. 회원은 본인 정보만 볼 수 있고, 회원 목록과
            지원서는 관리자로 등록된 임원진만 볼 수 있습니다.
          </p>

          <h3>4. 이용자의 권리</h3>
          <p>
            로그인한 뒤 내 정보 화면에서 본인 정보를 보고 언제든지 탈퇴할 수 있습니다. 정보를
            고치거나 지원서를 삭제하고 싶으면 아래 담당자에게 요청해 주세요. 만 14세 미만의
            개인정보는 받지 않습니다.
          </p>

          <h3>5. 쿠키</h3>
          <p>
            로그인을 유지하는 데 필요한 쿠키만 쓰며, 광고나 방문 분석을 위한 쿠키는 쓰지 않습니다.
          </p>

          <h3>6. 개인정보 담당자</h3>
          <p>김승현 (eversdky2104@gmail.com)</p>

          <h3>7. 바뀐 내용 알리기</h3>
          <p>이 방침이 바뀌면 시행하기 전에 홈페이지 공지사항으로 알립니다.</p>
        </div>
      </article>
    </main>
  );
}
