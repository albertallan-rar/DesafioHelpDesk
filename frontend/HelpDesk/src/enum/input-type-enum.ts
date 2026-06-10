export const INPUT_TYPES = {
  text: "text",
  password: "password",
  email: "email",
  number: "number",
  tel: "tel",
  url: "url",
  search: "search",
  date: "date",
  datetime: "datetime",
  month: "month",
  week: "week",
  time: "time",
  dropdown: "dropdown",
  boolean: "boolean",
  textarea: "textarea",
} as const;

export type InputType = (typeof INPUT_TYPES)[keyof typeof INPUT_TYPES];
