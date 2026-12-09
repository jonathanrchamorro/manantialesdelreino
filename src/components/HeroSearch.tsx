"use client";

import { useState, type FormEvent } from "react";
import { requestBookSearch } from "@/lib/bookSearch";
import { SearchIcon } from "./Icons";

// The submit is handled in the page: it filters the library below and scrolls to it.
// A link to /?q=<text> opens the home page with the library already filtered.
export default function HeroSearch() {
  const [query, setQuery] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    requestBookSearch(query.trim());
  };

  return (
    <form className="hero-search" role="search" action="/" onSubmit={submit}>
      <label htmlFor="hero-search-input" className="sr-only">
        Buscar un libro
      </label>
      <SearchIcon />
      <input
        id="hero-search-input"
        type="search"
        name="q"
        placeholder="Buscar un libro"
        autoComplete="off"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <button type="submit" className="btn btn-primary">
        Buscar
      </button>
    </form>
  );
}
