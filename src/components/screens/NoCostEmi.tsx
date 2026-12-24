import { useNoCost } from "@/components/emi/useEmi";
import DataTable from "@/components/ui/DataTable";
import { Chips, NumberInput, ResetButton, SliderInput, SliderNumber } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Notice, Result } from "@/components/ui/layout";
import { NOCOST_TENURES } from "@/lib/emi";
import { inr, short } from "@/lib/ppf";

/** The No Cost EMI half of the EMI screen. */
export default function NoCostEmi() {
  const { s, set, res, reset, dirty } = useNoCost();
  const like = `like a loan at about ${res.effRate.toFixed(1)}% a year`;

  return (
    <>
      <Card>
        <Field label="Product price" value={short(s.price)}>
          <NumberInput money label="Product price in rupees" max={1e8} value={s.price} onChange={(price) => set({ price })} />
          <SliderInput say={inr(s.price)} label="Product price" min={1000} max={300000} step={500} value={s.price} onChange={(price) => set({ price })} />
        </Field>
        <Field label="Tenure">
          <NumberInput whole label="Tenure in months" unit="months" min={1} max={60} value={s.months} onChange={(months) => set({ months })} />
          <Chips options={NOCOST_TENURES.map((m) => ({ value: m, label: `${m} mo` }))} value={s.months} onChange={(months) => set({ months })} />
        </Field>
        <Field label="Bank's interest rate" hint="a year">
          <SliderNumber label="Bank's interest rate" numberLabel="Bank's interest rate, percent a year" unit="%" min={10} max={24} numberMax={48} step={0.5} value={s.rate} onChange={(rate) => set({ rate })} />
        </Field>
        <Field label="Processing fee" hint="before GST">
          <NumberInput money label="Processing fee in rupees" max={1e6} value={s.fee} onChange={(fee) => set({ fee })} />
        </Field>
        <Field label="GST" hint="on interest and fee">
          <NumberInput label="GST, percent" unit="%" max={28} value={s.gst} onChange={(gst) => set({ gst })} />
        </Field>
        <Field label="Discount if you pay in full" hint="optional">
          <NumberInput money label="Discount for paying in full, in rupees" max={1e8} value={s.cashDisc} onChange={(cashDisc) => set({ cashDisc })} />
        </Field>
        <ResetButton dirty={dirty} onReset={reset} />
      </Card>

      <Result label="No Cost EMI" value={inr(res.emi)} sub={`a month for ${s.months} ${s.months === 1 ? "month" : "months"}, plus GST on interest`} />
      <Notice>
        {res.vsFull <= 0.5
          ? "Truly no cost. With no GST on interest and no fee, you pay exactly the price."
          : s.cashDisc > 0
            ? `Not quite free. Paying in full costs ${inr(res.payInFull)}. No Cost EMI costs ${inr(res.totalPaid)}, which is ${inr(res.vsFull)} more, ${like}.`
            : `Not quite free. You pay ${inr(res.extra)} over the price: ${inr(res.gstTotal)} GST on the bank's interest and ${inr(res.feeTotal)} processing fee with GST. That's ${like}.`}
      </Notice>
      <Card>
        <Heading>How “no cost” works</Heading>
        <Lines items={[
          { label: "Product price", value: inr(s.price) },
          { label: "Discount from the seller", value: `− ${inr(res.discount)}`, tone: "good" },
          { label: "Amount the bank lends you", value: inr(res.loan), strong: true },
          { label: `Bank's interest at ${s.rate}%`, value: `+ ${inr(res.interest)}` },
          { label: "Your EMIs add up to", value: inr(res.emi * s.months), strong: true },
          { label: `GST on interest (${s.gst}%)`, value: `+ ${inr(res.gstTotal)}`, tone: "bad" },
          { label: "Processing fee incl. GST", value: `+ ${inr(res.feeTotal)}`, tone: "bad" },
          { label: "Total you pay", value: inr(res.totalPaid), strong: true },
          { label: "Hidden cost, over the price", value: inr(res.extra), tone: res.extra > 0 ? "bad" : undefined },
        ]} />
      </Card>
      <Card>
        <Heading>Month by month</Heading>
        <Hint>GST on interest is usually billed with each EMI on your card statement.</Hint>
        <DataTable head={["Month", "EMI", "Principal", "Interest", "GST", "You pay", "Balance"]}
          rows={res.rows.map((r) => ({ key: String(r.n), cells: [String(r.n), inr(r.emi), inr(r.principal), inr(r.interest), inr(r.gst), inr(r.out), inr(r.bal)] }))} />
      </Card>
      <Notes items={[
        ["The interest isn't waived.", "The seller knocks the interest off the price upfront, and the bank still charges it. The two cancel out, so your EMIs add up to the price."],
        ["GST still applies.", "Banks charge 18% GST on the interest part of every EMI. It shows up on your statement, not at checkout."],
        ["Processing fee:", "card issuers often charge a one-time fee (commonly ₹99–₹299) plus GST per EMI order."],
        ["Lost discounts:", "sellers often give a cash or instant discount only when you pay in full. Enter it above to compare fairly."],
        ["Credit limit:", "the whole price is blocked on your card limit and freed up as you pay each EMI."],
        ["Closing early", "can attract a foreclosure fee, and you may lose the upfront discount."],
      ]} small="This is an estimate. Banks differ in how they split interest across months, round GST and charge fees, so your statement can differ by a few rupees." />
    </>
  );
}
