import type { Metadata } from "next";
import { SubPage } from "@/components/sub-page";
import { RequiredMark } from "@/components/ui";
import { getContact } from "@/lib/content";

export const metadata: Metadata = { title: "문의하기" };

export default async function ContactPage() {
  const contact = await getContact();
  return (
    <SubPage href="/info/contact">
      <div className="contact">
        <div>
          <h2>
            무엇이든
            <br />
            물어보세요
          </h2>
          <dl className="contact__channels">
            {contact.channels.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <form aria-describedby="contact-pending">
          <p id="contact-pending" className="pending-notice">
            문의 기능은 아직 준비 중입니다. 지금은 내용을 적거나 보낼 수 없습니다.
          </p>
          <fieldset disabled className="form-grid">
            <label className="field">
              <span className="field__label">
                이름
                <RequiredMark />
              </span>
              <input className="input" placeholder="이름을 입력하세요" />
            </label>
            <label className="field">
              <span className="field__label">
                답변받을 이메일
                <RequiredMark />
              </span>
              <input className="input" type="email" placeholder="name@example.com" />
            </label>
            <label className="field is-full">
              <span className="field__label">
                문의 종류
                <RequiredMark />
              </span>
              <select className="input">
                <option value="">선택해 주세요</option>
                {contact.inquiryKinds.map((kind) => (
                  <option key={kind}>{kind}</option>
                ))}
              </select>
            </label>
            <label className="field is-full">
              <span className="field__label">
                제목
                <RequiredMark />
              </span>
              <input className="input" placeholder="제목을 입력하세요" />
            </label>
            <label className="field is-full">
              <span className="field__label">
                내용
                <RequiredMark />
              </span>
              <textarea className="input" placeholder="문의 내용을 입력하세요" />
            </label>
            <label className="checkbox is-full">
              <input type="checkbox" />
              개인정보 수집 및 이용에 동의합니다
            </label>
            <button className="button button--block is-full">문의 보내기</button>
          </fieldset>
        </form>
      </div>
    </SubPage>
  );
}
