"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CreatePodForm() {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [result, setResult] = React.useState<{ code: string; name: string } | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const res = await fetch("/api/pods/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() || "My Pod" }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError((data as { error?: string }).error ?? "Something went wrong.");
      setPending(false);
      return;
    }

    const data = (await res.json()) as { code: string; name: string };
    setResult(data);
    setPending(false);
  }

  async function copyCode() {
    if (!result) return;
    await navigator.clipboard.writeText(result.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (result) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pod created! 🎉</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Share this invite code with people you want in{" "}
            <strong>{result.name}</strong>.
          </p>
          <div className="flex items-center gap-3 rounded-lg border bg-muted p-4">
            <span
              className="flex-1 text-center font-mono text-3xl font-bold tracking-widest"
              aria-label={`Invite code: ${result.code}`}
            >
              {result.code}
            </span>
            <Button size="sm" variant="outline" onClick={copyCode}>
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
          <Button
            className="w-full"
            onClick={() => router.push(`/pods/${result.code}`)}
          >
            Go to pod →
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Create a pod</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="pod-name" className="text-sm font-medium">
              Pod name <span className="text-muted-foreground">(optional)</span>
            </label>
            <input
              id="pod-name"
              type="text"
              placeholder="My household"
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Creating…" : "Create pod"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
