export type DateInputProps = {
  label: string; // read out by screen readers
  value: string; // "YYYY-MM-DD", or "" when not set
  onChange: (v: string) => void;
  placeholder?: string;
  /** Where the picker opens when nothing is set yet. */
  openAt?: Date;
  disabled?: boolean;
};
