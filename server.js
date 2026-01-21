const express = require('express');
const uuid = require('uuid');
const multer = require('multer');
const mongoose = require('mongoose');
const app = express();
const upload = multer();

mongoose.connect('mongodb://localhost/luabin', { useNewUrlParser: true });

const PasteSchema = new mongoose.Schema({ id: String, content: String });
const Paste = mongoose.model('Paste', PasteSchema);

app.use(express.json());

// Upload endpoint
app.post('/upload', upload.single('file'), async (req, res) => {
  const content = req.body.code || (req.file ? req.file.buffer.toString() : '');
  if (!content) return res.status(400).send('No content');

  const id = uuid.v4();
  const paste = new Paste({ id, content });
  await paste.save();

  res.json({ url: `https://your-domain.com/paste/${id}` });
});

// Fetch endpoint (private access via ID)
app.get('/paste/:id', async (req, res) => {
  const paste = await Paste.findOne({ id: req.params.id });
  if (!paste) return res.status(404).send('Not found');
  res.send(paste.content); // Raw Lua code for loadstring
});

app.listen(3000, () => console.log('Server running on port 3000'));
