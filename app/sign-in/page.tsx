import { signIn } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default function SignInPage() {
  return (
    <div className="mx-auto max-w-md py-10">
      <Card>
        <CardHeader>
          <CardTitle>Sign in</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-muted-foreground">
            We use a passwordless email link — no passwords, no third-party
            tracking.
          </p>
          <form
            action={async (formData) => {
              "use server";
              await signIn("nodemailer", {
                email: formData.get("email"),
                redirectTo: "/onboarding/quiz",
              });
            }}
            className="space-y-3"
          >
            <input
              type="email"
              name="email"
              required
              placeholder="you@example.com"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button type="submit" className="w-full">
              Email me a sign-in link
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
