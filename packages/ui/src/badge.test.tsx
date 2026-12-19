import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./badge";

describe("Badge", () => {
  it("renders its label", () => {
    render(<Badge tone="success">প্রকাশিত</Badge>);
    expect(screen.getByText("প্রকাশিত")).toBeTruthy();
  });

  it("uses the requested tone token", () => {
    render(<Badge tone="danger">স্থগিত</Badge>);
    expect(screen.getByText("স্থগিত").className).toContain("bg-red-100");
  });
});
