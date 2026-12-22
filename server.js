const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));
app.use('/api/clientes', require('./routes/clientes'));

app.listen(PORT, () => console.log(`http://localhost:${PORT}`));