import { svc, typeChecked } from "@mslmio/eslint-config";

export default [
  { ignores: [".netlify/**", "node_modules/**", "public/**"] },
  ...svc,
  typeChecked(import.meta.dirname),
];
