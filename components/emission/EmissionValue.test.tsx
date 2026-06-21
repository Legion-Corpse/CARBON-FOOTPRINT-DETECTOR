import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { EmissionValue } from "./EmissionValue";

describe("EmissionValue (integrity gatekeeper)", () => {
  it("renders the low–high range, not a single point value", () => {
    render(
      <EmissionValue
        low={800}
        high={1700}
        unit="kgCO2e/year"
        source="Some cited source — https://example.org"
        verified
      />,
    );
    // shows both ends of the range
    expect(screen.getByText(/800.*1,?700|800–1,?700/)).toBeInTheDocument();
  });

  it("always renders a clickable source control", () => {
    render(
      <EmissionValue
        low={1}
        high={2}
        unit="kgCO2e/year"
        source="Cited — https://example.org/factor"
        verified
      />,
    );
    expect(screen.getByRole("button", { name: /source/i })).toBeInTheDocument();
  });

  it("renders an 'unverified' badge and warning when verified is false", () => {
    render(
      <EmissionValue
        low={1}
        high={2}
        unit="kgCO2e/year"
        source="PLACEHOLDER"
        verified={false}
      />,
    );
    expect(screen.getByText(/unverified/i)).toBeInTheDocument();
    expect(screen.getByText(/not yet verified/i)).toBeInTheDocument();
  });

  it("does NOT show the unverified warning when verified", () => {
    render(
      <EmissionValue
        low={1}
        high={2}
        unit="kgCO2e/year"
        source="Cited source"
        verified
      />,
    );
    expect(screen.queryByText(/not yet verified/i)).not.toBeInTheDocument();
  });
});
