// brand(): "redline" is styled as the product name, but not where it means one of the checks.
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { brand } from "../../app/brand.tsx";

const NAME = '<span class="brand-name">redline</span>';
const branded = (text: string) => renderToStaticMarkup(createElement(Fragment, null, brand(text)));

describe("brand", () => {
  it("styles the product name", () => {
    expect(branded("redline couldn't read that file.")).toBe(`${NAME} couldn&#x27;t read that file.`);
    expect(branded("Delete this and redline stops flagging it.")).toContain(NAME);
  });

  it("leaves a redline that means one of the checks plain, at the start of a sentence too", () => {
    expect(branded("A redline with no match still gets a line of its own.")).not.toContain(NAME);
    expect(branded("This redline is still on.")).not.toContain(NAME);
    expect(branded("Switch on at least one redline. redline has nothing to check.")).toBe(
      `Switch on at least one redline. ${NAME} has nothing to check.`,
    );
    expect(branded("Your redlines")).not.toContain(NAME);
  });

  it("styles the product's possessive, but not a check's", () => {
    expect(branded("redline's server passes the text on.")).toBe(`${NAME}&#x27;s server passes the text on.`);
    expect(branded("Each redline's wording is yours.")).not.toContain(NAME);
  });
});
