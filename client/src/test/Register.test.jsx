import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi, describe, it, expect } from "vitest";

vi.mock("../context/AuthContext.jsx", () => ({
  useAuth: () => ({ register: vi.fn().mockResolvedValue(undefined) })
}));

import Register from "../pages/Register.jsx";

describe("Register", () => {
  it("validates name, email, and password before registration", () => {
    render(<MemoryRouter><Register /></MemoryRouter>);
    fireEvent.submit(screen.getByRole("button", { name: "Create account" }).closest("form"));
    expect(screen.getByText("Name must be at least 2 characters.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Valid Name" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "bad" } });
    fireEvent.submit(screen.getByRole("button", { name: "Create account" }).closest("form"));
    expect(screen.getByText("Enter a valid email.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "user@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "short" } });
    fireEvent.submit(screen.getByRole("button", { name: "Create account" }).closest("form"));
    expect(screen.getByText("Password must be at least 8 characters.")).toBeInTheDocument();
  });
});
