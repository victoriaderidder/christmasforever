import { useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Story from "./story.component";
import styles from "./choice-story.module.css";

export type ChoiceStoryStep =
  | { kind: "story"; content: ReactNode }
  | { kind: "riddle"; render: (onComplete: () => void) => ReactNode }
  | {
      kind: "choice";
      prompt?: ReactNode;
      options: ChoiceStoryOption[];
      returnToPrompt?: boolean;
      continueText?: string;
    };

export interface ChoiceStoryOption {
  id: string;
  label: string;
  steps: ChoiceStoryStep[];
}

interface ChoiceStoryProps {
  prompt?: ReactNode;
  options: ChoiceStoryOption[];
  onComplete: () => void;
  returnToPrompt?: boolean;
  continueText?: string;
  autoContinue?: boolean;
  routeDepth?: number;
}

interface ChoiceStoryRouteLevel {
  optionId: string;
  stepIndex: number;
}

const parseChoiceStoryRoute = (search: string): ChoiceStoryRouteLevel[] => {
  const routeValue = search
    .slice(1)
    .split("&")
    .find((parameter) => parameter.startsWith("choice="))
    ?.slice("choice=".length);

  if (!routeValue) {
    return [];
  }

  const segments = routeValue.split("/");
  if (segments.length % 2 !== 0) {
    console.error("Invalid ChoiceStory route query.");
    return [];
  }

  const route: ChoiceStoryRouteLevel[] = [];
  for (let index = 0; index < segments.length; index += 2) {
    let optionId: string;
    try {
      optionId = decodeURIComponent(segments[index]);
    } catch (error) {
      console.error("Failed to decode a ChoiceStory option route.", error);
      return [];
    }

    const stepNumber = Number(segments[index + 1]);
    if (!optionId || !Number.isInteger(stepNumber) || stepNumber < 1) {
      console.error("Invalid ChoiceStory route query.");
      return [];
    }

    route.push({ optionId, stepIndex: stepNumber - 1 });
  }

  return route;
};

const ChoiceStory = ({
  prompt,
  options,
  onComplete,
  returnToPrompt = false,
  continueText = "Continue story",
  autoContinue = false,
  routeDepth = 0,
}: ChoiceStoryProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [completedOptionIds, setCompletedOptionIds] = useState<string[]>([]);
  const route = parseChoiceStoryRoute(location.search);
  const routeLevel = route[routeDepth];
  const routedOption = options.find(
    (option) => option.id === routeLevel?.optionId
  );
  const selectedOption =
    routedOption && routedOption.steps.length > 0 ? routedOption : null;
  const stepIndex =
    selectedOption &&
    routeLevel &&
    routeLevel.stepIndex < selectedOption.steps.length
      ? routeLevel.stepIndex
      : 0;

  const navigateToRoute = (nextRoute: ChoiceStoryRouteLevel[]) => {
    const routePath = nextRoute
      .map(
        ({ optionId, stepIndex: currentStepIndex }) =>
          `${encodeURIComponent(optionId)}/${currentStepIndex + 1}`
      )
      .join("/");
    const otherParams = new URLSearchParams(location.search);
    otherParams.delete("choice");
    const otherSearch = otherParams.toString();
    const searchParts = [
      routePath ? `choice=${routePath}` : "",
      otherSearch,
    ].filter(Boolean);
    navigate({
      pathname: location.pathname,
      search: searchParts.length > 0 ? `?${searchParts.join("&")}` : "",
      hash: location.hash,
    });
  };

  const updateRouteLevel = (level: ChoiceStoryRouteLevel) => {
    navigateToRoute([...route.slice(0, routeDepth), level]);
  };

  const completeOption = (option: ChoiceStoryOption) => {
    if (!returnToPrompt) {
      onComplete();
      return;
    }

    const allOptionsCompleted = options.every(
      ({ id }) => completedOptionIds.includes(id) || id === option.id
    );
    setCompletedOptionIds((currentIds) =>
      currentIds.includes(option.id) ? currentIds : [...currentIds, option.id]
    );
    if (autoContinue && allOptionsCompleted) {
      onComplete();
      return;
    }

    navigateToRoute(route.slice(0, routeDepth));
  };

  const advanceStep = () => {
    if (!selectedOption) return;

    if (stepIndex >= selectedOption.steps.length - 1) {
      completeOption(selectedOption);
      return;
    }

    updateRouteLevel({
      optionId: selectedOption.id,
      stepIndex: stepIndex + 1,
    });
  };

  const selectOption = (option: ChoiceStoryOption) => {
    if (option.steps.length === 0) {
      completeOption(option);
      return;
    }

    updateRouteLevel({
      optionId: option.id,
      stepIndex: 0,
    });
  };

  if (!selectedOption) {
    return (
      <section
        className={styles.choiceStory}
        aria-label="Choose a story path"
        onClick={(event) => event.stopPropagation()}
      >
        {prompt != null && <div className={styles.prompt}>{prompt}</div>}
        <div className={styles.options} role="group" aria-label="Options">
          {options
            .filter((option) => !completedOptionIds.includes(option.id))
            .map((option) => (
              <button
                key={option.id}
                className={styles.option}
                type="button"
                onClick={() => selectOption(option)}
              >
                {option.label}
              </button>
            ))}
        </div>
        {returnToPrompt &&
          !autoContinue &&
          options.every((option) => completedOptionIds.includes(option.id)) && (
            <Story story={continueText} onClick={onComplete} />
          )}
      </section>
    );
  }

  const currentStep = selectedOption.steps[stepIndex];

  if (currentStep.kind === "riddle") {
    return (
      <section
        className={styles.choiceStory}
        aria-label={`${selectedOption.label} story`}
        onClick={(event) => event.stopPropagation()}
      >
        {currentStep.render(advanceStep)}
      </section>
    );
  }

  if (currentStep.kind === "choice") {
    return (
      <ChoiceStory
        prompt={currentStep.prompt}
        options={currentStep.options}
        onComplete={advanceStep}
        returnToPrompt={currentStep.returnToPrompt}
        continueText={currentStep.continueText}
        routeDepth={routeDepth + 1}
      />
    );
  }

  return (
    <section
      className={`${styles.choiceStory} ${styles.branchStep}`}
      aria-label={`${selectedOption.label} story`}
      onClick={(event) => {
        event.stopPropagation();
        advanceStep();
      }}
    >
      {currentStep.content}
    </section>
  );
};

export default ChoiceStory;
