import type { ReactElement } from 'react';

export function SetupNextStepsStep(): ReactElement {
  return (
    <>
      <h2 className="text-xl font-semibold">Optional next steps</h2>
      <p className="text-base-content/70">
        You can complete these later. They are not required to finish setup.
      </p>
      <article className="rounded-box border border-base-300 p-4">
        <h3 className="font-semibold">Add dietary restrictions</h3>
        <p className="mt-2 text-base-content/70">
          Add the dietary needs of your diners, such as vegetarian or
          gluten-free meals, to help identify suitable meal options.
        </p>
      </article>
      <article className="rounded-box border border-base-300 p-4">
        <h3 className="font-semibold">Configure notification integrations</h3>
        <p className="mt-2 text-base-content/70">
          Choose a notification channel, such as Slack or Discord, for menu
          announcements and ordering reminders.
        </p>
      </article>
    </>
  );
}
