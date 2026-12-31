import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import QRCode from 'qrcode';
import { google } from 'googleapis';
import { Readable } from 'stream';
import pkg from 'whatsapp-web.js';
const { Client, LocalAuth, MessageMedia } = pkg;

const app = express();
app.use(express.json({ limit: '25mb' }));
app.use(express.static('public'));

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });

// Google Drive Client
const auth = new google.auth.JWT(
  process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
  null,
  (process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
  ['https://www.googleapis.com/auth/drive.file', 'https://www.googleapis.com/auth/drive']
);
const drive = google.drive({ version: 'v3', auth });
const DRIVE_FOLDER_ID = process.env.GOOGLE_DRIVE_FOLDER_ID;

// WhatsApp Personal Session
let waStatus = 'initializing';
let qrDataUrl = null;
let waUser = null;
let cachedChats = null;
let chatsLoading = false;
let sendProgress = { running: false, total: 0, sent: 0, failed: 0, logs: [] };

const client = new Client({
  authStrategy: new LocalAuth({ dataPath: './wa-session' }),
  puppeteer: { headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] }
});

client.on('qr', async (qr) => {
  waStatus = 'qr';
  qrDataUrl = await QRCode.toDataURL(qr);
});

client.on('ready', () => {
  waStatus = 'ready';
  qrDataUrl = null;
  waUser = client.info?.pushname || client.info?.wid?.user || 'Connected';
});

client.on('disconnected', () => {
  waStatus = 'disconnected';
  waUser = null;
});

client.initialize();

app.get('/api/status', (req, res) => {
  res.json({ status: waStatus, qr: qrDataUrl, user: waUser });
});

app.post('/api/logout', async (req, res) => {
  try {
    await client.logout();
    waStatus = 'disconnected';
    waUser = null;
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/chats', async (req, res) => {
  if (waStatus !== 'ready') return res.status(400).json({ error: 'WhatsApp not connected' });
  if (cachedChats) return res.json({ chats: cachedChats });
  if (!chatsLoading) {
    chatsLoading = true;
    client.getChats().then((chats) => {
      cachedChats = chats.map((c) => ({
        id: c.id._serialized,
        name: c.name || c.id.user,
        isGroup: c.isGroup
      }));
      chatsLoading = false;
    }).catch(() => { chatsLoading = false; });
  }
  return res.json({ loading: true, chats: [] });
});

app.get('/api/messages/:chatId', async (req, res) => {
  if (waStatus !== 'ready') return res.status(400).json({ error: 'WhatsApp not connected' });
  try {
    const chat = await client.getChatById(req.params.chatId);
    const msgs = await chat.fetchMessages({ limit: 30 });
    const out = await Promise.all(msgs.map(async (m) => {
      let media = null;
      if (m.hasMedia && m.type === 'image') {
        try {
          const dl = await m.downloadMedia();
          if (dl?.data) media = `data:${dl.mimetype};base64,${dl.data}`;
        } catch (_) {}
      }
      return {
        fromMe: m.fromMe,
        body: m.body || (m.hasMedia && !media ? '[Media]' : ''),
        media,
        timestamp: m.timestamp
      };
    }));
    res.json({ messages: out });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/upload', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image provided' });
  const preview = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
  try {
    const stream = Readable.from(req.file.buffer);
    const fileRes = await drive.files.create({
      requestBody: {
        name: `invite-${Date.now()}-${req.file.originalname}`,
        parents: [DRIVE_FOLDER_ID]
      },
      media: {
        mimeType: req.file.mimetype,
        body: stream
      },
      fields: 'id, name, webViewLink'
    });
    return res.json({
      ok: true,
      fileId: fileRes.data.id,
      name: fileRes.data.name,
      mimeType: req.file.mimetype,
      preview
    });
  } catch (err) {
    return res.json({
      ok: true,
      fileId: null,
      name: req.file.originalname,
      mimeType: req.file.mimetype,
      preview
    });
  }
});

app.get('/api/progress', (req, res) => {
  res.json(sendProgress);
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

app.post('/api/send-one', async (req, res) => {
  if (waStatus !== 'ready') return res.status(400).json({ error: 'WhatsApp not connected' });
  let { chatId, text } = req.body;
  if (!chatId || !text) return res.status(400).json({ error: 'chatId and text required' });
  if (!chatId.includes('@')) {
    const digits = chatId.replace(/\D/g, '');
    const normalized = digits.startsWith('0') ? `92${digits.slice(1)}` : digits;
    chatId = `${normalized}@c.us`;
  }
  try {
    await client.sendMessage(chatId, text);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/send', async (req, res) => {
  if (waStatus !== 'ready') return res.status(400).json({ error: 'WhatsApp not connected' });
  if (sendProgress.running) return res.status(400).json({ error: 'Already sending' });

  const { cards = [], recipients = [] } = req.body;
  if (!cards.length || !recipients.length) {
    return res.status(400).json({ error: 'Cards and recipients are required' });
  }

  sendProgress = { running: true, total: recipients.length, sent: 0, failed: 0, logs: [] };
  res.json({ ok: true, message: 'Sending started' });

  // Pre-fetch image buffers from Google Drive once
  const mediaCards = [];
  for (const card of cards) {
    if (card.fileId) {
      const driveRes = await drive.files.get(
        { fileId: card.fileId, alt: 'media' },
        { responseType: 'arraybuffer' }
      );
      const b64 = Buffer.from(driveRes.data).toString('base64');
      mediaCards.push({
        media: new MessageMedia(card.mimeType || 'image/jpeg', b64, card.name || 'invitation.jpg'),
        caption: card.caption || ''
      });
    } else if (card.preview && card.preview.includes('base64,')) {
      const b64 = card.preview.split('base64,')[1];
      mediaCards.push({
        media: new MessageMedia(card.mimeType || 'image/jpeg', b64, card.name || 'invitation.jpg'),
        caption: card.caption || ''
      });
    } else if (card.caption) {
      mediaCards.push({ media: null, caption: card.caption });
    }
  }

  for (const rawTarget of recipients) {
    let chatId = rawTarget.trim();
    if (!chatId.includes('@')) {
      const digits = chatId.replace(/\D/g, '');
      const normalized = digits.startsWith('0') ? `92${digits.slice(1)}` : digits;
      chatId = `${normalized}@c.us`;
    }
    try {
      for (const mc of mediaCards) {
        if (mc.media) {
          await client.sendMessage(chatId, mc.media, { caption: mc.caption });
        } else {
          await client.sendMessage(chatId, mc.caption);
        }
        await sleep(1500);
      }
      sendProgress.sent += 1;
      sendProgress.logs.unshift({ target: rawTarget, status: 'Sent' });
    } catch (err) {
      sendProgress.failed += 1;
      sendProgress.logs.unshift({ target: rawTarget, status: `Failed: ${err.message}` });
    }
    const delayMs = 6000 + Math.floor(Math.random() * 4000);
    await sleep(delayMs);
  }
  sendProgress.running = false;
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Wedding WA Sender running on http://localhost:${PORT}`));
