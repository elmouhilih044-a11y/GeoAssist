import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 3000;

const start = async () => {
  if (
    !process.env.MONGO_URI ||
    !process.env.JWT_SECRET ||
    !process.env.JWT_EXPIRES_IN
  ) {
    throw new Error("Variables d'environnement manquantes");
  }

  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

start().catch((error) => {
  console.error(error.message);
  process.exit(1);
});