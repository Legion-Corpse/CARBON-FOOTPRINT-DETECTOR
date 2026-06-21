import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function OfflinePage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center py-10">
      <Card className="mx-auto max-w-sm text-center">
        <CardHeader>
          <CardTitle className="text-lg">You&apos;re offline 🌿</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Carbon Baseline needs a connection to load your results and sync
            check-ins. Your data is safe — it will be available when you
            reconnect.
          </p>
          <Button asChild variant="outline" className="w-full">
            <Link href="/">Try again</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
