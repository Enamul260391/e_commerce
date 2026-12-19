import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import type { CustomerRow } from "@repo/api-client";
import { messagesFor } from "@repo/config/translations";
import { CustomersTable } from "./customers-table";

const renderI18n = (ui: ReactNode) =>
  render(<NextIntlClientProvider locale="bn" messages={messagesFor("bn")}>{ui}</NextIntlClientProvider>);

const rows: CustomerRow[] = [
  { id: "cu1", name: "রাহেলা আক্তার", email: "rahela@example.com", phone: "01812345678", addresses: [], orderCount: 4, totalSpent: 12000 },
  { id: "cu2", name: "করিম উদ্দিন", email: "karim@example.com", phone: "01912345678", addresses: [], orderCount: 1, totalSpent: 2500 },
];

describe("CustomersTable", () => {
  it("lists customers and filters by search term", () => {
    renderI18n(<CustomersTable rows={rows} />);
    expect(screen.getByText("রাহেলা আক্তার")).toBeTruthy();
    expect(screen.getByText("করিম উদ্দিন")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("গ্রাহক খুঁজুন"), { target: { value: "karim" } });
    expect(screen.queryByText("রাহেলা আক্তার")).toBeNull();
    expect(screen.getByText("করিম উদ্দিন")).toBeTruthy();
  });

  it("shows an empty state when nothing matches", () => {
    renderI18n(<CustomersTable rows={rows} />);
    fireEvent.change(screen.getByLabelText("গ্রাহক খুঁজুন"), { target: { value: "no-such-customer" } });
    expect(screen.getByText("কোনো গ্রাহক পাওয়া যায়নি")).toBeTruthy();
  });
});
