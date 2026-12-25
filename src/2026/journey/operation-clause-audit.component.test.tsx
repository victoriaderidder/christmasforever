import { fireEvent, render, screen, within } from "@testing-library/react";
import OperationClauseAudit from "./operation-clause-audit.component";

test("help lists the assign-breach command", () => {
  render(
    <OperationClauseAudit
      accountName="Mysterious Teddy Bear"
      onComplete={jest.fn()}
    />
  );

  const submitCommand = (command: string) => {
    const input = screen.getByLabelText("Terminal command");
    fireEvent.change(input, { target: { value: command } });
    fireEvent.submit(input.closest("form")!);
  };

  submitCommand("help");
  const log = within(screen.getByRole("log"));
  expect(log.getByText("assign-breach")).toBeTruthy();
  expect(log.getByText("ls")).toBeTruthy();
  expect(log.getByText("open")).toBeTruthy();
  expect(log.queryByText("grep")).toBeNull();

  submitCommand("ls");
  expect(log.getByText("README.txt")).toBeTruthy();
  submitCommand("open README.txt");
  expect(screen.getByDisplayValue(/CLAUSE SYSTEM - BREACH NOTICE/)).toBeTruthy();
});

test("grep command discovers password clues", () => {
  render(
    <OperationClauseAudit
      accountName="Test Account"
      onComplete={jest.fn()}
    />
  );

  const submitCommand = (command: string) => {
    const input = screen.getByLabelText("Terminal command");
    fireEvent.change(input, { target: { value: command } });
    fireEvent.submit(input.closest("form")!);
  };

  const log = within(screen.getByRole("log"));

  submitCommand("grep Rudolph reindeer-schedule.log");
  expect(log.getByText(/ANOMALOUS FLIGHT TIME/)).toBeTruthy();
  expect(log.getByText(/Hint: Rudolph appears/)).toBeTruthy();
});

test("cat command displays accessible log files", () => {
  render(
    <OperationClauseAudit
      accountName="Test Account"
      onComplete={jest.fn()}
    />
  );

  const submitCommand = (command: string) => {
    const input = screen.getByLabelText("Terminal command");
    fireEvent.change(input, { target: { value: command } });
    fireEvent.submit(input.closest("form")!);
  };

  const log = within(screen.getByRole("log"));

  submitCommand("cat reindeer-schedule.log");
  expect(log.getByText(/ANOMALY: One entry shows Rudolph/)).toBeTruthy();
});

test("assign-breach command requires date and time arguments", () => {
  render(
    <OperationClauseAudit
      accountName="Test Account"
      onComplete={jest.fn()}
    />
  );

  const submitCommand = (command: string) => {
    const input = screen.getByLabelText("Terminal command");
    fireEvent.change(input, { target: { value: command } });
    fireEvent.submit(input.closest("form")!);
  };

  const log = within(screen.getByRole("log"));

  submitCommand("assign-breach");
  expect(log.getByText(/Usage: assign-breach/)).toBeTruthy();
  expect(log.getByText(/Look through the logs/)).toBeTruthy();
});

test("assign-breach command progresses through tiers with correct date/time", () => {
  render(
    <OperationClauseAudit
      accountName="Test Account"
      onComplete={jest.fn()}
    />
  );

  const submitCommand = (command: string) => {
    const input = screen.getByLabelText("Terminal command");
    fireEvent.change(input, { target: { value: command } });
    fireEvent.submit(input.closest("form")!);
  };

  const log = within(screen.getByRole("log"));

  submitCommand("assign-breach 2026-12-15 03:14");
  expect(log.getByText(/BREACH CONFIRMED/)).toBeTruthy();
  expect(log.getByText(/Reindeer schedule shows cloned entry/)).toBeTruthy();
});

test("correlate command traces routes across tiers", () => {
  render(
    <OperationClauseAudit
      accountName="Test Account"
      onComplete={jest.fn()}
    />
  );

  const submitCommand = (command: string) => {
    const input = screen.getByLabelText("Terminal command");
    fireEvent.change(input, { target: { value: command } });
    fireEvent.submit(input.closest("form")!);
  };

  const log = within(screen.getByRole("log"));

  submitCommand("assign-breach 2026-12-15 03:14");
  submitCommand("correlate reindeer-schedule.log chimney-routes.db");
  expect(log.getByText(/1 ORPHANED route detected/)).toBeTruthy();
  expect(log.getByText(/51.2300N 0.0000W/)).toBeTruthy();
});

