"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { normaliseCode } from "@/lib/pods";

export function JoinPodForm() {
  const router = useRouter();
  const [raw, setRaw] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const code = normaliseCode(raw);
    if (!code) return;

    setPending(true);
    setError(null);

    const res = await fetch("/api/pods/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(
        (data as { error?: string }).error ??
          "Pod not found. Check the code and try again.",
      );
      setPending(false);
      return;
    }

    const data = (await res.json()) as { code: string };
    router.push(`/pods/${data.code}`);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Join a pod</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="invite-code" className="text-sm font-medium">
              Invite code
            </label>
            <input
              id="invite-code"
              type="text"
              placeholder="ABC234"
              maxLength={10}
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              className="w-full rounded-md border bg-background px-3 py-2 font-mono text-sm uppercase placeholder:normal-case placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button
            type="submit"
            disabled={pending || normaliseCode(raw).length < 6}
            className="w-full"
          >
            {pending ? "Joining…" : "Join pod"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
