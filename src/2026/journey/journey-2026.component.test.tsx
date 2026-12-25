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

test("Teddy Bear can start the audit only after a development list change", () => {
  const originalNodeEnv = process.env.NODE_ENV;
  Object.defineProperty(process.env, "NODE_ENV", {
    value: "development",
    configurable: true,
    writable: true,
  });

  try {
    render(
      <MemoryRouter initialEntries={["/2026/6"]}>
        <Routes>
          <Route path="/2026/:step" element={<Journey2026 />} />
        </Routes>
        <RouteLocation />
      </MemoryRouter>
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Mysterious Teddy Bear/ })
    );
    fireEvent.change(screen.getByLabelText("Admin access code"), {
      target: { value: "four" },
    });
    fireEvent.keyDown(screen.getByLabelText("Admin access code"), {
      key: "Enter",
    });

    const submitCommand = (value: string) => {
      const input = screen.getByLabelText("Terminal command");
      fireEvent.change(input, { target: { value } });
      fireEvent.submit(input.closest("form")!);
    };

    submitCommand("redemption");
    expect(screen.getByText("Command not found: redemption")).toBeTruthy();
    expect(screen.queryByText("CLAUSE FORENSIC AUDIT MODE")).toBeNull();

    submitCommand("dev naughty");
    expect(screen.getByText("You are now on the NAUGHTY LIST.")).toBeTruthy();
    expect(screen.getByTestId("route-location").textContent).toBe("/2026/6");
    submitCommand("help");
    expect(screen.getByText("redemption: Redeem yourself.")).toBeTruthy();
    expect(screen.queryByText(/dev naughty.*Show/i)).toBeNull();
    submitCommand("ReDeMpTiOn");
    expect(screen.getByText("CLAUSE FORENSIC AUDIT MODE")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(
      screen.getByRole("button", { name: /Mysterious Teddy Bear/ })
    );
    expect(
      screen.getByText("ACCESS DENIED. USER IS ON THE NAUGHTY LIST.")
    ).toBeTruthy();
  } finally {
    Object.defineProperty(process.env, "NODE_ENV", {
      value: originalNodeEnv,
      configurable: true,
      writable: true,
    });
  }
});

test("the naughty development command is unavailable outside development", () => {
  render(
    <MemoryRouter initialEntries={["/2026/6"]}>
      <Routes>
        <Route path="/2026/:step" element={<Journey2026 />} />
      </Routes>
    </MemoryRouter>
  );

  fireEvent.click(screen.getByRole("button", { name: /Mysterious Teddy Bear/ }));
  const password = screen.getByLabelText("Admin access code");
  fireEvent.change(password, { target: { value: "four" } });
  fireEvent.keyDown(password, { key: "Enter" });

  const input = screen.getByLabelText("Terminal command");
  fireEvent.change(input, { target: { value: "dev naughty" } });
  fireEvent.submit(input.closest("form")!);
  expect(screen.getByText("Command not found: dev naughty")).toBeTruthy();
  expect(screen.queryByText("You are now on the NAUGHTY LIST.")).toBeNull();
});
