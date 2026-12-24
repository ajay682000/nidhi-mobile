import assert from "node:assert/strict";
import test from "node:test";
import { fit, onStep, parseNumber, showMoney, thin } from "@/components/ui/number";
import { spoken } from "@/components/ui/spoken";

test("typed text becomes the right number", () => {
  assert.equal(parseNumber("1,50,000", true), 150000);
  assert.equal(parseNumber("₹ 1,234.5", true), 1234.5);
  assert.equal(parseNumber("8,5", false), 8.5); // keyboards with a decimal comma
  assert.equal(parseNumber("7.", false), 7);
  assert.equal(parseNumber("", true), 0);
  assert.equal(parseNumber("abc", false), 0);
  assert.equal(parseNumber("-5.5", false), -5.5);
  assert.equal(parseNumber("−5", false), -5); // some keyboards type a true minus sign
  assert.equal(parseNumber("-", false), 0);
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
test("long lists are thinned, keeping both ends", () => {
  assert.deepEqual(thin(4), { step: 1, indexes: [0, 1, 2, 3] });
  assert.deepEqual(thin(0).indexes, []);
  assert.deepEqual(thin(1).indexes, [0]);
  const long = thin(9164);
  assert.ok(long.indexes.length <= 101);
  assert.equal(long.indexes[0], 0);
  assert.equal(long.indexes[long.indexes.length - 1], 9163);
});
test("amounts are read aloud in full", () => {
  assert.equal(spoken("₹1.50 L"), "₹1.50 lakh");
  assert.equal(spoken("₹2.00 Cr · 72%"), "₹2.00 crore, 72%");
  assert.equal(spoken("− ₹2,703"), "minus ₹2,703");
  assert.equal(spoken("₹3,70,585/mo"), "₹3,70,585 a month");
  assert.equal(spoken("₹1.50 L/yr"), "₹1.50 lakh a year");
  assert.equal(spoken("Loan left"), "Loan left");
});
