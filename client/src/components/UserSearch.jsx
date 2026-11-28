import { Search, UserRoundSearch } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import UserCard from "./UserCard.jsx";

export default function UserSearch({ token, onSelect }) {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  function selectUser(user) {
    setQuery("");
    onSelect(user);
  }

  useEffect(() => {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      setUsers([]);
      setError("");
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      api.searchUsers(token, normalizedQuery, controller.signal)
        .then(({ users: results }) => {
          setUsers(results);
          setError("");
        })
        .catch((requestError) => {
          if (requestError.name !== "AbortError") setError(requestError.message);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, token]);

  return (
    <section className="search-section">
      <label className="section-label" htmlFor="user-search">FIND YOUR PEOPLE</label>
      <div className="search-box">
        <Search size={18} />
        <input
          id="user-search"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or username"
          value={query}
        />
        {query && <button aria-label="Clear search" onClick={() => setQuery("")} type="button">×</button>}
      </div>
      {query.trim() && (
        <div className="search-results">
          {loading && <p className="search-message">Searching members…</p>}
          {!loading && error && <p className="search-error">{error}</p>}
          {!loading && !error && users.length === 0 && (
            <p className="search-message"><UserRoundSearch size={18} /> No matching people yet.</p>
          )}
          {!loading && users.map((user) => <UserCard key={user.id} user={user} onSelect={selectUser} />)}
        </div>
      )}
      {!query.trim() && <p className="search-hint">Search registered members to start a private chat.</p>}
    </section>
  );
}
