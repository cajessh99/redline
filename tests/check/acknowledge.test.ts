import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ACKNOWLEDGE_COPY, AcknowledgeText } from "../../app/check/check-flow.tsx";

// The tick box label is a flex row, so every direct child becomes a column of its own.
test("the acknowledgement is one element, so its sentence wraps as one piece", () => {
  const html = renderToStaticMarkup(createElement(AcknowledgeText, { text: ACKNOWLEDGE_COPY.label }));
  expect(html).toBe(`<span>${ACKNOWLEDGE_COPY.label.replace("redline", '<span class="brand-name">redline</span>').replace("'", "&#x27;")}</span>`);
});
