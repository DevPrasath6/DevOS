import express from "express";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import jwt from "jsonwebtoken";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '50mb' }));
app.use(cookieParser());

// Connect to MongoDB
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log("Connected to MongoDB"))
    .catch(err => console.error("MongoDB connection error:", err));
} else {
  console.log("MONGODB_URI not provided. Running without database connection.");
}

// Mongoose Model
const PortfolioItemSchema = new mongoose.Schema({
  collectionName: { type: String, required: true, index: true },
  isSingleton: { type: Boolean, default: false },
  data: { type: mongoose.Schema.Types.Mixed, required: true }
}, { timestamps: true });
const PortfolioItem = mongoose.models.PortfolioItem || mongoose.model('PortfolioItem', PortfolioItemSchema);

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Admin Auth
app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;
  if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
    const token = jwt.sign({ admin: true }, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' });
    res.cookie('admin_token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    res.json({ success: true });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

// Middleware to protect admin routes
const authenticateAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const token = req.cookies.admin_token;
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    jwt.verify(token, process.env.JWT_SECRET || 'secret');
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// --- Public API Routes (Read) ---
app.get("/api/data/:collection", async (req, res) => {
  const { collection } = req.params;
  const isSingleton = ['home', 'about', 'contact'].includes(collection);
  
  if (!process.env.MONGODB_URI) {
    return res.json(isSingleton ? {} : []);
  }

  try {
    if (isSingleton) {
      const item = await PortfolioItem.findOne({ collectionName: collection, isSingleton: true } as any);
      res.json(item ? item.data : {});
    } else {
      const items = await PortfolioItem.find({ collectionName: collection, isSingleton: false } as any).sort({ createdAt: 1 });
      res.json(items.map(i => ({ id: i._id.toString(), ...i.data })));
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
});

// --- Admin CRUD Routes ---
app.post("/api/admin/:collection", authenticateAdmin, async (req, res) => {
  const { collection } = req.params;
  const body = req.body;
  const isSingleton = ['home', 'about', 'contact'].includes(collection);

  if (!process.env.MONGODB_URI) return res.status(500).json({ error: "MongoDB not configured" });

  try {
    if (isSingleton) {
      await PortfolioItem.findOneAndUpdate(
        { collectionName: collection, isSingleton: true } as any,
        { data: body },
        { upsert: true, new: true }
      );
    } else {
      await PortfolioItem.create({
        collectionName: collection,
        isSingleton: false,
        data: body
      });
    }
    res.json({ success: true, message: `Saved to ${collection}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
});

app.put("/api/admin/:collection/:id", authenticateAdmin, async (req, res) => {
  const { id } = req.params;
  const body = req.body;
  
  if (!process.env.MONGODB_URI) return res.status(500).json({ error: "MongoDB not configured" });

  try {
    await PortfolioItem.findByIdAndUpdate(id as any, { data: body }, { new: true } as any);
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
});

app.delete("/api/admin/:collection/:id", authenticateAdmin, async (req, res) => {
  const { id } = req.params;
  
  if (!process.env.MONGODB_URI) return res.status(500).json({ error: "MongoDB not configured" });

  try {
    await PortfolioItem.findOneAndDelete({ _id: id } as any);
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
});

app.post("/api/upload", authenticateAdmin, async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) return res.status(400).json({ error: "No image provided" });

    if (process.env.IMGBB_API_KEY) {
      const formData = new URLSearchParams();
      formData.append('image', image);
      
      const imgbbRes = await fetch(`https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`, {
        method: 'POST',
        body: formData
      });
      const imgbbData = await imgbbRes.json();
      
      if (imgbbData.success) {
        return res.json({ success: true, url: imgbbData.data.url });
      } else {
        return res.status(400).json({ error: imgbbData.error?.message || "ImgBB upload failed" });
      }
    } else {
      return res.json({ success: true, url: "https://i.ibb.co/placeholder.png" });
    }
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: "Upload failed" });
  }
});

app.post("/api/ask", async (req, res) => {
  try {
    const { question } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "Gemini API key not configured" });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `You are an AI assistant for a developer named Dev. 
    Dev is a Full Stack Developer specializing in Cloud, AI, and Web Systems.
    His tech stack includes Next.js, React, MongoDB, and AWS.
    He lives in India.
    Answer the following question about Dev concisely and professionally:
    Question: ${question}`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    res.json({ answer: response.text });
  } catch (error) {
    console.error("AI Assistant Error:", error);
    res.status(500).json({ error: "Failed to process request" });
  }
});

// Setup Vite or Static
async function setupFrontend() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
}

if (!process.env.VERCEL) {
  setupFrontend().then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  });
}

export default app;
