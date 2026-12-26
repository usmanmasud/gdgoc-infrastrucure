import { InfraData } from "../data.js";

const required = (value, name) => {
  if (!value) throw new Error(`InfraTrack is missing ${name}.`);
  return value;
};

export const D = required(InfraData, "program data");
export const Store = required(window.InfraStore, "data store");
export const Media = required(window.InfraMedia, "media helpers");
export const P = required(window.InfraConfig?.PROGRAM, "program configuration");
export const view = required(
  document.querySelector("#view"),
  "main view element",
);
