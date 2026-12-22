import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, useLocation } from "react-router-dom";
import ChoiceStory, { type ChoiceStoryOption } from "./choice-story.component";

const options: ChoiceStoryOption[] = [
  {
    id: "william",
    label: "William",
    steps: [
      { kind: "story", content: <p>William's story</p> },
      {
        kind: "riddle",
        render: (onComplete) => (
          <button type="button" onClick={onComplete}>
            Solve riddle
          </button>
        ),
      },
    ],
  },
  {
    id: "elfward",
    label: "Edward",
    steps: [{ kind: "story", content: <p>Edward's story</p> }],
  },
];

const RouteLocation = () => {
  const { pathname, search } = useLocation();
  return (
    <output data-testid="route-location">
      {pathname}
      {search}
    </output>
  );
};

const renderWithRouter = (ui: ReactNode, initialEntries = ["/2026/4"]) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      {ui}
      <RouteLocation />
    </MemoryRouter>
  );

const readLocation = () =>
  screen.getByTestId("route-location").textContent ?? "";

test("restores a selected option from the branch/step route", () => {
  renderWithRouter(
    <ChoiceStory options={options} onComplete={jest.fn()} />,
    ["/2026/4?choice=elfward/1"]
  );

  expect(screen.getByText("Edward's story")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Edward" })).toBeNull();
});

test("returns to the choice prompt after an option story and riddle", () => {
  const onComplete = jest.fn();

  renderWithRouter(
    <ChoiceStory
      prompt="Who are you?"
      options={options}
      onComplete={onComplete}
      returnToPrompt
    />
  );

  fireEvent.click(screen.getByRole("button", { name: "William" }));
  expect(readLocation()).toBe("/2026/4?choice=william/1");
  fireEvent.click(screen.getByText("William's story"));
  expect(readLocation()).toBe("/2026/4?choice=william/2");
  fireEvent.click(screen.getByRole("button", { name: "Solve riddle" }));

  expect(screen.getByText("Who are you?")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "William" })).toBeNull();
  expect(screen.getByRole("button", { name: "Edward" })).toBeTruthy();
  expect(screen.queryByText("Continue story")).toBeNull();
  expect(readLocation()).toBe("/2026/4");
  expect(onComplete).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "Edward" }));
  expect(readLocation()).toBe("/2026/4?choice=elfward/1");
  fireEvent.click(screen.getByText("Edward's story"));
  expect(readLocation()).toBe("/2026/4");

  expect(screen.getByText("Continue story")).toBeTruthy();
  fireEvent.click(screen.getByText("Continue story"));
  expect(onComplete).toHaveBeenCalledTimes(1);
});

test("removes an option with no steps after returning to the prompt", () => {
  renderWithRouter(
    <ChoiceStory
      prompt="Who are you?"
      options={[
        { id: "skip", label: "Skip ahead", steps: [] },
        ...options,
      ]}
      onComplete={jest.fn()}
      returnToPrompt
    />
  );

  fireEvent.click(screen.getByRole("button", { name: "Skip ahead" }));

  expect(screen.queryByRole("button", { name: "Skip ahead" })).toBeNull();
  expect(screen.getByRole("button", { name: "William" })).toBeTruthy();
});

test("shows custom continuation text as a Story after all options are complete", () => {
  const onComplete = jest.fn();

  renderWithRouter(
    <ChoiceStory
      options={[
        {
          id: "william",
          label: "William",
          steps: [{ kind: "story", content: <p>William's story</p> }],
        },
      ]}
      onComplete={onComplete}
      returnToPrompt
      continueText="Leave the crossroads"
    />
  );

  fireEvent.click(screen.getByRole("button", { name: "William" }));
  fireEvent.click(screen.getByText("William's story"));

  expect(screen.getByText("Leave the crossroads")).toBeTruthy();
  fireEvent.click(screen.getByText("Leave the crossroads"));

  expect(onComplete).toHaveBeenCalledTimes(1);
});

test("continues immediately after all options are complete when enabled", () => {
  const onComplete = jest.fn();

  renderWithRouter(
    <ChoiceStory
      options={[
        {
          id: "william",
          label: "William",
          steps: [{ kind: "story", content: <p>William's story</p> }],
        },
      ]}
      onComplete={onComplete}
      returnToPrompt
      autoContinue
    />
  );

  fireEvent.click(screen.getByRole("button", { name: "William" }));
  fireEvent.click(screen.getByText("William's story"));

  expect(onComplete).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("button", { name: "William" })).toBeNull();
  expect(screen.queryByText("Continue story")).toBeNull();
});

test("continues the parent story when returnToPrompt is disabled", () => {
  const onComplete = jest.fn();

  renderWithRouter(
    <ChoiceStory
      prompt="Who are you?"
      options={options}
      onComplete={onComplete}
    />
  );

  fireEvent.click(screen.getByRole("button", { name: "Edward" }));
  fireEvent.click(screen.getByText("Edward's story"));

  expect(onComplete).toHaveBeenCalledTimes(1);
});

test("renders options when the prompt is omitted", () => {
  const onComplete = jest.fn();

  renderWithRouter(
    <ChoiceStory options={options} onComplete={onComplete} />
  );

  expect(screen.queryByText("Who are you?")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Edward" }));
  fireEvent.click(screen.getByText("Edward's story"));

  expect(onComplete).toHaveBeenCalledTimes(1);
});

test("supports a choice nested inside another option", () => {
  const onComplete = jest.fn();

  renderWithRouter(
    <ChoiceStory
      prompt="Who are you?"
      options={[
        {
          id: "lizzy",
          label: "Lizzy",
          steps: [
            { kind: "story", content: <p>Lizzy's story</p> },
            {
              kind: "choice",
              prompt: "What do you do?",
              options: [
                {
                  id: "investigate",
                  label: "Investigate",
                  steps: [
                    {
                      kind: "choice",
                      prompt: "What do you look at?",
                      options: [
                        {
                          id: "letter",
                          label: "Read the letter",
                          steps: [
                            {
                              kind: "story",
                              content: <p>The letter contains a clue</p>,
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ]}
      onComplete={onComplete}
      returnToPrompt
    />
  );

  fireEvent.click(screen.getByRole("button", { name: "Lizzy" }));
  fireEvent.click(screen.getByText("Lizzy's story"));
  fireEvent.click(screen.getByRole("button", { name: "Investigate" }));
  expect(readLocation()).toBe(
    "/2026/4?choice=lizzy/2/investigate/1"
  );
  fireEvent.click(screen.getByRole("button", { name: "Read the letter" }));
  expect(readLocation()).toBe(
    "/2026/4?choice=lizzy/2/investigate/1/letter/1"
  );
  fireEvent.click(screen.getByText("The letter contains a clue"));

  expect(screen.getByText("Who are you?")).toBeTruthy();
  expect(readLocation()).toBe("/2026/4");
  expect(onComplete).not.toHaveBeenCalled();
});
