export type ZoneId = "700" | "701" | "702" | "703" | "704" | "705" | "706" | "707" | "708";

export type Zone = {
  id: ZoneId;
  name: string;
  kind: "internal" | "commercial";
};
