import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Pagination } from "./pagination";

describe("Pagination", () => {
  it("renders nothing for a single page", () => {
    const { container } = render(<Pagination page={1} totalPages={1} hrefFor={(n) => `?page=${n}`} />);
    expect(container.firstChild).toBeNull();
  });

  it("links to next page and marks the current one", () => {
    render(<Pagination page={2} totalPages={4} hrefFor={(n) => `?page=${n}`} />);
    const current = screen.getByText("2");
    expect(current.getAttribute("aria-current")).toBe("page");
    expect(screen.getByLabelText("পরবর্তী পেজ").getAttribute("href")).toBe("?page=3");
  });
});
