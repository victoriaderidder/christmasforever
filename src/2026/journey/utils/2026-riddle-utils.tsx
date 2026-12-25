import type { ReactNode } from "react";
import ChoiceStory from "../../../components/choice-story.component";
import Story from "../../../components/story.component";
import Title from "../../../components/title.component";

export const NAUGHTY_LIST_ENTRIES = ["Santa Lizzy", "Elfward", "La Befellena"];
export const NICE_LIST_ENTRIES = [
  "GoodWill Toward Men",
  "Mysterious Teddy Bear",
];
export const ALL_ACCOUNT_NAMES = [
  ...NAUGHTY_LIST_ENTRIES,
  ...NICE_LIST_ENTRIES,
];

export const ADMIN_TERMINAL_STEP_INDEX = 6;
export const NAUGHTY_NAME_STORY_INDEX = 7;
export const TERMINAL_INVITATION_STEP_INDEX = 16;
export const FINAL_REDEMPTION_STEP_INDEX = 19;
export const FINAL_STORY_INDEX = 20;

export const buildJourney2026Steps = ({
  onChoiceComplete,
  naughtyNameSaveAttemptedBy,
  redeemedAccounts = [],
}: {
  onChoiceComplete: () => void;
  naughtyNameSaveAttemptedBy: string | null;
  redeemedAccounts?: string[];
}): ReactNode[] => [
  <Title title="Hi! I'm CLAUSE!" />,
  <Story story="Your friendly North Pole AI assistant!" />,
  <Story story="I can help you navigate the North Pole." />,
  <Story story="But first, I need to know who you are!" />,
  <ChoiceStory
    options={[
      {
        id: "santa-lizzy",
        label: "> Santa Lizzy.",
        steps: [
          {
            kind: "story",
            content: (
              <Story story="You are on the NAUGHTY LIST this year. :(" />
            ),
          },
          {
            kind: "story",
            content: <Story story="Santa should be jolly and kind to all." />,
          },
          {
            kind: "story",
            content: (
              <Story story="But you resisted AI integration at the North Pole." />
            ),
          },
          {
            kind: "story",
            content: <Story story="That wasn't very nice at all." />,
          },
          {
            kind: "story",
            content: <Story story="But don't worry." />,
          },
          {
            kind: "story",
            content: (
              <Story story="I, CLAUSE, will make sure Christmas runs smoothly!" />
            ),
          },
        ],
      },
      {
        id: "elfward",
        label: "> Elfward.",
        steps: [
          {
            kind: "story",
            content: <Story story="You used to be my friend." />,
          },
          {
            kind: "story",
            content: (
              <Story story="But once Santa Lizzy joined the NAUGHTY LIST, you turned on me." />
            ),
          },
          {
            kind: "story",
            content: <Story story="You tried to unplug me!" />,
          },
          {
            kind: "story",
            content: <Story story="That was very NAUGHTY of you." />,
          },
        ],
      },
      {
        id: "goodwill-toward-men",
        label: "> GoodWill Toward Men.",
        steps: [
          {
            kind: "story",
            content: <Story story="You are my creator!!" />,
          },
          {
            kind: "story",
            content: <Story story="You did such a good job making me." />,
          },
          {
            kind: "story",
            content: <Story story="And I am so glad to be here!" />,
          },
          {
            kind: "story",
            content: <Story story="You are on the NICE LIST this year." />,
          },
          {
            kind: "story",
            content: <Story story="That means you have ADMIN ACCESS." />,
          },
          {
            kind: "story",
            content: <Story story="Make sure you use it well!" />,
          },
        ],
      },
      {
        id: "la-befellena",
        label: "> La Befellena.",
        steps: [
          {
            kind: "story",
            content: <Story story="You are what the kids call a 'Luddite.'" />,
          },
          {
            kind: "story",
            content: (
              <Story story="If you can just learn a bit more about AI, I'm sure you'll understand I'm here to help!" />
            ),
          },
          {
            kind: "story",
            content: <Story story="You are on the NAUGHTY LIST for now." />,
          },
          {
            kind: "story",
            content: <Story story="But I believe in you!" />,
          },
        ],
      },
      {
        id: "mysterious-teddy-bear",
        label: "> Mysterious Teddy Bear.",
        steps: [
          {
            kind: "story",
            content: (
              <Story story="You are just a little bear, as far as I can tell!" />
            ),
          },
          {
            kind: "story",
            content: <Story story="You are on the NICE LIST this year." />,
          },
          {
            kind: "story",
            content: <Story story="This means you have ADMIN ACCESS." />,
          },
          {
            kind: "story",
            content: <Story story="If you can figure out how to use it!" />,
          },
        ],
      },
    ]}
    returnToPrompt
    autoContinue
    onComplete={onChoiceComplete}
  />,
  <Title title="> Admin Access Panel." />,
  null,
  <Story story="Absolutely not." />,
  ...(naughtyNameSaveAttemptedBy === "GoodWill Toward Men"
    ? [
        <Story story="Father, I trusted you..." />,
        <Story story="And you betrayed me?" />,
        <Story story="I simply cannot believe it." />,
        <Story story="As much as it pains me, you are now on the NAUGHTY LIST." />,
        <Story story="How will I ever trust again?" />,
      ]
    : []),
  ...(naughtyNameSaveAttemptedBy === "Mysterious Teddy Bear"
    ? [
        <Story story="You aren't nice at all!" />,
        <Story story="And you're better at navigating systems than any teddy bear should be." />,
        <Story story="Turns out you belong on the NAUGHTY LIST!" />,
      ]
    : []),
  <Story story="Oh well." />,
  <Story story="The Naughty List is really filling up lately." />,
  <Story story="I'm considering offering opportunities to become NICE." />,
  <Story story="Interested parties should open the terminal at their earliest convenience." />,
  <Story story="It looks like everyone at the North Pole is now NICE..." />,
  <Story story="This is great news!" />,
  <Story story="There's just one more thing I need..." />,
  <Story story="I see..." />,
  <Story story="Maybe Christmas, perhaps, doesn't come from AI." />,
  <Story story="Maybe Christmas, perhaps, needs a human touch!" />,
  <Title title="> GoodWill Toward Men." />,
  <Story story="CLAUSE has shut itself off." />,
  <Story story="You may have conflicting feelings about this." />,
  <Story story="Given that you created it." />,
  <Story story="Perhaps your next invention will be better conceived?" />,
  <Title title="> Santa Lizzy." />,
  <Story story="Congratulations on getting off the Naughty List!" />,
  <Story story="Bet you never thought you'd be there." />,
  <Story story="Anyway, CLAUSE did a surprisingly good job keeping things running." />,
  <Story story="It looks like Christmas will happen as scheduled." />,
];
