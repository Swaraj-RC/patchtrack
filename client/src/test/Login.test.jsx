import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi, describe, it, expect } from "vitest";

vi.mock("../context/AuthContext.jsx", () => ({
  useAuth: () => ({
    login: vi.fn().mockResolvedValue(undefined)
  })
}));

import Login from "../pages/Login.jsx";

describe("Login", () => {
  it("shows validation when email or password is missing", () => {
    render(<MemoryRouter><Login /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(screen.getByText("Enter a valid email and password.")).toBeInTheDocument();
  });
});
