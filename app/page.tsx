import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="space-y-8 py-6">
      <section className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight">
          Start by checking your intuition, not your footprint.
        </h1>
        <p className="text-muted-foreground">
          Most footprint apps hand you one fake-precise number and generic
          advice. This one starts with a 2-minute quiz to surface what actually
          matters, then gives you an estimate as an honest range — every figure
          sourced, nothing invented.
        </p>
        <div className="flex gap-3 pt-1">
          <Button asChild>
            <Link href="/onboarding/quiz">Take the misperception quiz</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/sign-in">Sign in</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          {
            title: "No tracking",
            body: "No bank linking, no GPS. One short survey plus periodic check-ins.",
          },
          {
            title: "Honest numbers",
            body: "Every figure ships with a range and a clickable source. No bare decimals.",
          },
          {
            title: "Advice you can act on",
            body: "Recommendations are filtered by your constraints before they're ranked.",
          },
        ].map((c) => (
          <Card key={c.title}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{c.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {c.body}
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
