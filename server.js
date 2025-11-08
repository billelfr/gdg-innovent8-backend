import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import { google } from "googleapis";

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ===== GOOGLE SHEETS SETUP =====
const auth = new google.auth.GoogleAuth({
  keyFile: "credentials.json", //
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

const sheets = google.sheets({ version: "v4", auth });
const SHEET_ID = process.env.SHEET_ID;

// ===== API ROUTE =====
app.post("/register", async (req, res) => {
  const { name, email, phone, motivation } = req.body;

  if (!name || !email || !phone || !motivation) {
    return res.status(400).json({ error: "All fields are required." });
  }

  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: "Feuille 1!A1:E1", 
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [[name, email, phone, motivation, new Date().toLocaleString()]],
      },
    });

    res.status(200).json({ message: "Registration saved successfully!" });
  } catch (error) {
    console.error("Error saving to Google Sheets:", error);
    res.status(500).json({ error: "Failed to save registration." });
  }
});

// ===== START SERVER =====
const PORT = 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
