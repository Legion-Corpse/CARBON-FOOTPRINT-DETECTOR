import { SurveyForm } from "@/components/survey/SurveyForm";

export const dynamic = "force-dynamic";

export default function SurveyPage() {
  return (
    <div className="space-y-6 py-6">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Step 2 of 2 · baseline survey
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">
          A few questions about your situation
        </h1>
        <p className="text-muted-foreground">
          One-time only. No tracking, no account linking. These answers shape
          your estimate and decide which recommendations are realistic for you.
        </p>
      </div>
      <SurveyForm />
    </div>
  );
}
