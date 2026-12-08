const app = require("./src/app");
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`MediCore API running on http://localhost:${PORT}`));
