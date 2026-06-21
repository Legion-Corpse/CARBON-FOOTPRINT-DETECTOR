import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function VerifyRequestPage() {
  return (
    <div className="mx-auto max-w-md py-10">
      <Card>
        <CardHeader>
          <CardTitle>Check your email</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          A sign-in link is on its way. Open it on this device to continue to the
          misperception quiz.
        </CardContent>
      </Card>
    </div>
  );
}
