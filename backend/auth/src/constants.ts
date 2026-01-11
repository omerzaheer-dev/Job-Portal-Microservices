// const _config = {
//   port: process.env.PORT,
//   MONGODB_URI: process.env.MONGODB_URI,
//   DB_NAME: "InstagramClone",
// };
// export const config = Object.freeze(_config);

interface Config {
  port: number;
  MONGODB_URI: string;
  DB_NAME: string;
}

const _config: Config = {
  port: (() => {
    const raw = process.env.PORT;
    const num = Number(raw);
    if (isNaN(num)) {
      throw new Error("Invalid or missing PORT environment variable");
    }
    return num;
  })(),
  MONGODB_URI: (() => {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("Missing MONGODB_URI environment variable");
    }
    return uri;
  })(),
  DB_NAME: "InstagramClone",
};

export const config = Object.freeze(_config);
