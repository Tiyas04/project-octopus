export const HW_COLORS = {
  // Light anodized putty chassis
  putty: "#D2CFC7",
  puttyBorder: "rgba(24, 25, 27, 0.16)",
  panelTop: "#ECEAE3",
  panelBottom: "#E1DFD7",
  panelShadowLip: "#B3AFA5",
  well: "#D5D2CA",
  ticket: "#FAF8F2",
  ticketAlt: "#EFECE4",
  paper: "#F4EFE3",
  ink: "#18191B",
  muted: "#5A5851",
  subtle: "#7E7B73",

  // Dark matte graphite chassis
  graphite: "#131417",
  graphitePanel: "#222429",
  graphitePanelLow: "#1B1D21",
  graphiteBorder: "rgba(255, 255, 255, 0.09)",
  graphiteWell: "#0D0E11",
  silk: "#ECEAE3",
  silkMuted: "#9A9890",

  // High-contrast retro LCD
  lcdBg: "#121614",
  lcdBorder: "#0B0C0D",
  lcdText: "#F2FBF7",
  lcdMuted: "#7DA898",
  lcdMint: "#2CE0A0",

  // Signature LED & anodized accents
  orange: "#FF4F17",
  orangeLip: "#9D2906",
  mint: "#2CE0A0",
  amber: "#E9A929",
  cobalt: "#3A7AFE",
  olive: "#4E7A45",
  terracotta: "#B8472A",
  ruby: "#E03E3E",
} as const;

export const HW_RADII = {
  ticket: 6,
  keycap: 7,
  well: 8,
  module: 12,
  pill: 999,
} as const;
