import assert from "node:assert/strict";
import { test } from "node:test";
import en from "../src/locales/en.json";
import hi from "../src/locales/hi.json";
import mr from "../src/locales/mr.json";

const flatten = (value: object, path = ""): [string, string][] =>
  Object.entries(value).flatMap(([key, item]) => (typeof item === "object" ? flatten(item, `${path}${key}.`) : [[path + key, item]]));

for (const [name, dictionary] of Object.entries({ hi, mr })) {
  test(`${name}.json has the same keys and placeholders as en.json, in Devanagari`, () => {
    const english = new Map(flatten(en));
    const translated = new Map(flatten(dictionary));
    assert.deepEqual([...translated.keys()].sort(), [...english.keys()].sort());
    for (const [key, text] of translated) {
      assert.match(text, /[\u0900-\u097F]/, `${key} is not translated`);
      assert.deepEqual(text.match(/{{\w+}}/g), english.get(key)?.match(/{{\w+}}/g) ?? null, key);
    }
  });
}
