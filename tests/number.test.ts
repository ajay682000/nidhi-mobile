import assert from "node:assert/strict";
import test from "node:test";
import { fit, onStep, parseNumber, showMoney } from "@/components/ui/number";

test("typed text becomes the right number", () => {
  assert.equal(parseNumber("1,50,000", true), 150000);
  assert.equal(parseNumber("₹ 1,234.5", true), 1234.5);
  assert.equal(parseNumber("8,5", false), 8.5); // keyboards with a decimal comma
  assert.equal(parseNumber("7.", false), 7);
  assert.equal(parseNumber("", true), 0);
  assert.equal(parseNumber("abc", false), 0);
});
test("values stay in range and on the step", () => {
  assert.equal(fit(60, { max: 50 }), 50);
  assert.equal(fit(-3, {}), 0);
  assert.equal(fit(12.6, { whole: true }), 13);
  assert.equal(onStep(7.1000003, 0.05), 7.1);
  assert.equal(onStep(12.499999, 0.5), 12.5);
  assert.equal(onStep(20, 5), 20);
  assert.equal(showMoney(1234567.5), "12,34,567.5");
});
