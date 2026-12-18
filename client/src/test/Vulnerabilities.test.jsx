import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi, describe, it, expect } from "vitest";

vi.mock("../services/api.js", () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: { data: { items: [], pagination: { page: 1, pages: 1 } } } })
  }
}));

vi.mock("../context/AuthContext.jsx", () => ({
  useAuth: () => ({ user: { role: "Analyst" } })
}));

import Vulnerabilities from "../pages/Vulnerabilities.jsx";

describe("Vulnerabilities", () => {
  it("shows an empty state and renders filters", async () => {
    render(<MemoryRouter><Vulnerabilities /></MemoryRouter>);
    expect(await screen.findByText("No findings match these filters.")).toBeInTheDocument();
    expect(screen.getByLabelText("Severity filter")).toBeInTheDocument();
  });

  it("sends search, filters, sort, and mine parameters", async () => {
    const api = (await import("../services/api.js")).default;
    const user = userEvent.setup();
    render(<MemoryRouter><Vulnerabilities /></MemoryRouter>);
    await screen.findByText("No findings match these filters.");

    await user.type(screen.getByLabelText("Search findings"), "SQL");
    await user.selectOptions(screen.getByLabelText("Severity filter"), "High");
    await user.selectOptions(screen.getByLabelText("Status filter"), "Open");
    await user.selectOptions(screen.getByLabelText("Sort findings"), "severity");
    await user.click(screen.getByLabelText("Assigned to me"));
    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(api.get).toHaveBeenCalledWith("/vulnerabilities", {
      params: { search: "SQL", severity: "High", status: "Open", sort: "severity", mine: true, page: 1, limit: 10 }
    });
  });
});
