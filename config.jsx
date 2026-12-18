const isLocalhost =
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);

const config = {
  API: isLocalhost ? "http://localhost:3501" : "https://api.fafudocs.com",
};

export default config;
