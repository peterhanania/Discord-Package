import Tippy from "@tippyjs/react";
import { IconFlag } from "@tabler/icons-react";
import accountFlagData from "../json/account_flags.json";

type AccountFlag = {
  description: string;
  icon: string;
};

const flags = accountFlagData as Record<string, AccountFlag | undefined>;

export default function AccountFlags({ data = [] }: { data?: string[] }) {
  const visibleFlags = [...new Set(data)].flatMap((key) => {
    const flag = flags[key];
    return flag?.icon ? [{ key, description: flag.description }] : [];
  });

  if (!visibleFlags.length) return null;

  return (
    <Tippy
      trigger="mouseenter focus click"
      content={
        <ul className="grid gap-1 p-1 text-left">
          {visibleFlags.map(({ key, description }) => <li key={key}>{description}</li>)}
        </ul>
      }
    >
      <button type="button" className="dashboard-flag-summary" aria-label="View account flags">
        <IconFlag size={17} aria-hidden="true" />
        {visibleFlags.length} account {visibleFlags.length === 1 ? "flag" : "flags"}
      </button>
    </Tippy>
  );
}
