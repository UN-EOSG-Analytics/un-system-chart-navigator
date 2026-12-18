// Next.js client instrumentation. It runs once when the browser bundle starts.
// It only mounts the Sentry user-feedback widget (the "Give Feedback" button),
// so people can report problems from the page, with an optional screenshot.
//
// Feedback only: beforeSend drops all error and message events, so the Sentry
// project "systemchart" receives only user feedback. Feedback events go through
// beforeSendFeedback instead, so the widget still works. Remove beforeSend to
// also capture client errors. The DSN is public, like an analytics ID.
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://1fb4b320d5f7fb954baafcc7433031a0@o4511317219409920.ingest.us.sentry.io/4512612991107072",
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0,
  beforeSend: () => null,
  integrations: [
    Sentry.feedbackIntegration({
      colorScheme: "light",
      showBranding: false,
      // The widget renders in a shadow DOM and cannot read the page's CSS
      // variables, so use the hex value of --color-un-blue.
      themeLight: {
        accentBackground: "#009edb",
        accentForeground: "#ffffff",
        boxShadow: "none",
        borderRadius: "0.5rem",
      },
      triggerLabel: "Give Feedback",
      triggerAriaLabel: "Open feedback form",
      formTitle: "Share feedback",
      submitButtonLabel: "Send",
      messagePlaceholder: "What's not working, confusing, or could be better?",
      // Sentry marks only required fields, so say that these are optional.
      nameLabel: "Name (optional)",
      emailLabel: "Email (optional)",
    }),
  ],
});

// The widget has no option to hide its icon. Add CSS to its shadow root when
// it mounts: no megaphone icon, the same font size for "(optional)", and no
// button below the sm breakpoint, where Sentry hides the label and would leave
// an empty button.
function styleFeedbackButton(host: Element) {
  const shadow = (host as HTMLElement).shadowRoot;
  if (!shadow || shadow.querySelector("style[data-feedback-style]")) return;
  const style = document.createElement("style");
  style.setAttribute("data-feedback-style", "");
  style.textContent =
    ".widget__actor { border-radius: 0.5rem; } " +
    ".widget__actor svg { display: none; } " +
    ".form__label__text--required { font-size: 1em; } " +
    "@media (max-width: 639px) { .widget__actor { display: none; } }";
  shadow.appendChild(style);
}

const feedbackHost = document.getElementById("sentry-feedback");
if (feedbackHost) {
  styleFeedbackButton(feedbackHost);
} else {
  const observer = new MutationObserver(() => {
    const host = document.getElementById("sentry-feedback");
    if (host) {
      observer.disconnect();
      styleFeedbackButton(host);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

// Next.js 15+ calls this for client-side navigation instrumentation.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
