import { ArrowUpRight } from "lucide-react";

export default function UserCard({ user, onSelect }) {
  return (
    <button className="user-result" onClick={() => onSelect(user)} type="button">
      <span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span>
      <span className="user-result-copy"><strong>{user.name}</strong><small>@{user.username}</small></span>
      <ArrowUpRight size={17} />
    </button>
  );
}
