import { render, screen } from "@testing-library/react";
import HomePage from "./page";

describe("HomePage", () => {
  it("renders RideGrid hero copy", () => {
    render(<HomePage />);
    expect(screen.getByText(/RideGrid/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Book standout cars/i)
    ).toBeInTheDocument();
  });
});
