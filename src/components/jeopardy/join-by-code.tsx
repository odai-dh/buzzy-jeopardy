"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const CODE_LENGTH = 6;

export function JoinByCode() {
  const router = useRouter();
  const [code, setCode] = useState("");

  return (
    <form
      className="flex w-full"
      onSubmit={(event) => {
        event.preventDefault();
        if (code.length === CODE_LENGTH) router.push(`/join?code=${code}`);
      }}
    >
      <label htmlFor="game-code" className="sr-only">
        Game code
      </label>
      <input
        id="game-code"
        value={code}
        onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LENGTH))}
        placeholder="Game code"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        className="h-14 min-w-0 flex-1 rounded-none rounded-l-sm border-2 border-r-0 border-ink bg-white px-4 font-headline text-3xl font-extrabold uppercase text-ink placeholder:font-body placeholder:text-lg placeholder:font-normal placeholder:normal-case placeholder:text-ink/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-tile"
      />
      <Button type="submit" size="lg" disabled={code.length !== CODE_LENGTH} className="rounded-l-none disabled:opacity-100">
        Join
      </Button>
    </form>
  );
}
