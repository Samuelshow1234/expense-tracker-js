import oracledb from "oracledb";
import dotenv from "dotenv";

dotenv.config();

// Always return objects instead of arrays
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

// Initialize Oracle Thick Client
try {
    oracledb.initOracleClient({ libDir: "C:\\oracle\\instantclient_23_9" });
    console.log("✅ Oracle Thick Mode enabled");
} catch (err) {
    console.error("❌ Error initializing Oracle Client:", err);
}

// Get DB connection
export async function getConnection() {
    console.log("🔍 DB Connection Details:");
    console.log({
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD ? process.env.DB_PASSWORD.replace(/./g, "*") : "undefined",
        connectString: process.env.DB_CONNECT,
    });

    try {
        const connection = await oracledb.getConnection({
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            connectString: process.env.DB_CONNECT,
        });

        console.log("✅ Successfully connected to Oracle Database!");
        return connection;
    } catch (err) {
        console.error("❌ Database connection failed:", err);
        throw err;
    }
}
