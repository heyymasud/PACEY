import type { ReactNode, Ref } from "react";
import { BackLink } from "./BackLink";
import { TITLE_CLASS } from "./title-class";

type PageHeaderProps = {
  title: string;
  /** Di bawah judul: tanggal atau satu kalimat pendek. */
  detail?: ReactNode;
  titleRef?: Ref<HTMLHeadingElement>;
  /** Tombol ikon di kanan. */
  actions?: ReactNode;
} & ({ /** Layar dalam: tombol kembali. */ back: string; leading?: never } | { back?: never; /** Layar tab: foto profil. */ leading: ReactNode });

/** Kepala semua layar setelah login: kiri foto profil atau kembali, judul, lalu aksi (brief komposisi-premium § 2). */
export function PageHeader({ back, leading, title, detail, titleRef, actions }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2">
      {back ? <BackLink href={back} /> : leading}
      <div className="min-w-[min(100%,8rem)] flex-1">
        <h1 ref={titleRef} tabIndex={-1} className={`text-balance wrap-anywhere outline-none ${TITLE_CLASS}`}>{title}</h1>
        {detail && <p className="mt-0.5 text-sm text-muted">{detail}</p>}
      </div>
      {actions && <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}
