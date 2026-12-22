import type { Account } from "../types";

type Props = {
  account: Account;
  search: string;
  onSearch: (value: string) => void;
};

export default function TopBar({ account, search, onSearch }: Props) {
  return (
    <header className="topbar">
      <div className="search"><span>⌕</span><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search complaints..." /></div>
      <button className="icon-button">◷</button>
      <div className="top-avatar" title={account.name}>{account.initials}</div>
    </header>
  );
}
