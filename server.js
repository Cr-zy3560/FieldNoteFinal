const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();
const app = express();
const cheerio = require('cheerio');
const path = require('path')
const fs = require('fs');

const { fileURLToPath } = require('url');

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Tell Express to serve your plain html, css, and js files from the frontend folder
app.use(express.static(path.join(__dirname, 'frontend')));

// Serve your main index.html file when someone visits your website home page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});
app.use(cors());

// Store uploaded image in memory (RAM) instead of saving to disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post('/api/analyzecrop', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded or captured.' });
    }

    // Convert buffer to base64 format for the API
    const imagePart = {
      inlineData: {
        data: req.file.buffer.toString('base64'),
        mimeType: req.file.mimetype,
      },
    };

    const prompt =
    `Act as ShambaAI, an East African agronomist. Identify the crop disease from the image, its cause, and local treatment. Return ONLY valid JSON:
    {"isCrop":"","crop":"","disease":"","cause":"","pesticide":"","measure":""}
    If invalid image: {"error":"Upload a clearer plant photo."}`

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [prompt, imagePart],
    });

    res.json({
      status: 'success',
      diagnosis: response.text,
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to analyze image.' });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, '0.0.0.0',() => console.log(`ShambaAI server running on port ${PORT}`));
