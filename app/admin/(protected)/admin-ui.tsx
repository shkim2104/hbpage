import Link from "next/link";

/** 아직 DB와 연결하지 않은 관리자 화면에 띄우는 안내 */
export function PreviewNotice({ children }: { children?: React.ReactNode }) {
  return (
    <p className="pending-notice admin-notice">
      {children ??
        "아직 준비 중인 화면입니다. 보이는 내용은 임시이며, 여기서 바꾼 것은 저장되지 않습니다."}
    </p>
  );
}

export function AdminHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="admin-head">
      <h1>{title}</h1>
      {children && <div className="admin-head__actions">{children}</div>}
    </div>
  );
}

export function Panel(props: {
  title?: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="panel">
      {props.title && (
        <div className="panel__head">
          <h2>{props.title}</h2>
          {props.aside}
        </div>
      )}
      {props.children}
    </section>
  );
}

export function PanelLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link className="panel__link" href={href}>
      {children}
    </Link>
  );
}

/** 이름과 값이 양쪽 끝에 놓이는 줄 */
export function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <p className="line">
      <strong>{label}</strong>
      <span>{children}</span>
    </p>
  );
}

/** 저장 기능이 생기기 전까지 눌리지 않는 스위치 */
export function Switch({ label, checked }: { label: string; checked: boolean }) {
  return (
    <input
      type="checkbox"
      role="switch"
      className="switch"
      aria-label={label}
      defaultChecked={checked}
      disabled
    />
  );
}

/** 실제로 켜고 끄는 스위치. 값은 부르는 쪽이 가지고 있고, name을 주면 form과 함께 전송된다. */
export function LiveSwitch(props: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  name?: string;
}) {
  return (
    <input
      type="checkbox"
      role="switch"
      className="switch"
      aria-label={props.label}
      name={props.name}
      checked={props.checked}
      disabled={props.disabled}
      onChange={(event) => props.onChange(event.target.checked)}
    />
  );
}

/** 저장 기능이 생기기 전까지 눌리지 않는 수정, 삭제 */
export function RowActions({
  target,
  actions = ["수정", "삭제"],
}: {
  target: string;
  actions?: string[];
}) {
  return (
    <span className="row-actions">
      {actions.map((action) => (
        <button
          key={action}
          type="button"
          className={action === "삭제" ? "is-danger" : undefined}
          aria-label={`${target} ${action}`}
          disabled
        >
          {action}
        </button>
      ))}
    </span>
  );
}

export function DropZone({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="drop-zone">
      <strong>{title}</strong>
      {hint}
    </div>
  );
}

/** 이름이 붙은 입력칸. label, optional, full 말고는 모두 input에 그대로 넘긴다. */
export function TextField({
  label,
  optional,
  full,
  ...input
}: {
  label: string;
  optional?: boolean;
  full?: boolean;
} & React.ComponentProps<"input">) {
  return (
    <label className={`field ${full ? "is-full" : ""}`}>
      <span className="field__label">
        {label}
        {optional && <span className="field__optional">선택</span>}
      </span>
      <input className="input" {...input} />
    </label>
  );
}

export function SelectField({
  label,
  options,
  full,
  ...select
}: {
  label: string;
  options: readonly string[];
  full?: boolean;
} & React.ComponentProps<"select">) {
  return (
    <label className={`field ${full ? "is-full" : ""}`}>
      <span className="field__label">{label}</span>
      <select className="input" {...select}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

/** 저장하지 못했을 때의 안내. 내용이 없으면 아무것도 그리지 않는다. */
export function FormError({ children }: { children: string }) {
  if (!children) return null;
  return (
    <p className="form-error admin-notice" role="alert">
      {children}
    </p>
  );
}

export function EditorField(props: { label: string; tools: string[]; placeholder: string }) {
  return (
    <div className="field is-full">
      <label className="field__label" htmlFor="editor">
        {props.label}
      </label>
      <div className="editor-tools" aria-hidden="true">
        {props.tools.map((tool) => (
          <span key={tool}>{tool}</span>
        ))}
      </div>
      <textarea id="editor" className="input editor" placeholder={props.placeholder} />
    </div>
  );
}

export function DisabledSave({ children = "저장하기" }: { children?: string }) {
  return (
    <button type="button" className="button" disabled>
      {children}
    </button>
  );
}

export function StatusBadge({
  tone,
  children,
}: {
  tone?: "good" | "bad";
  children: React.ReactNode;
}) {
  return <span className={`status ${tone ? `status--${tone}` : ""}`}>{children}</span>;
}

/** 좁은 화면에서는 표만 옆으로 밀린다. */
export function TableScroll({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="table-scroll" role="region" aria-label={label} tabIndex={0}>
      {children}
    </div>
  );
}
