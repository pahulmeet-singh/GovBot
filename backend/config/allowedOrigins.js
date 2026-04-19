const allowedOrigins = [
  "http://localhost:5173",
  ...(process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
];

const isAllowedOrigin = (origin) => !origin || allowedOrigins.includes(origin);

const getResponseOrigin = (origin) => (
  origin && allowedOrigins.includes(origin) ? origin : allowedOrigins[0]
);

export { allowedOrigins, isAllowedOrigin, getResponseOrigin };
