import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { Journey2026 } from "./journey-2026.component";

const RouteLocation = () => {
  const { pathname } = useLocation();
  return <output data-testid="route-location">{pathname}</output>;
};

test("renders the continuation as a clickable story step", () => {
  render(
    <MemoryRouter initialEntries={["/2026/5"]}>
      <Routes>
        <Route path="/2026/:step" element={<Journey2026 />} />
      </Routes>
      <RouteLocation />
    </MemoryRouter>
  );

  fireEvent.click(screen.getByText("we out here"));

  expect(screen.getByTestId("route-location").textContent).toBe("/2026/6");
});
