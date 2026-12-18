import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";

describe("Button", () => {
  it("renders label and fires click", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>কার্টে যোগ</Button>);
    fireEvent.click(screen.getByRole("button", { name: "কার্টে যোগ" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not fire when disabled", () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>স্টক শেষ</Button>);
    fireEvent.click(screen.getByRole("button", { name: "স্টক শেষ" }));
    expect(onClick).not.toHaveBeenCalled();
  });
});
