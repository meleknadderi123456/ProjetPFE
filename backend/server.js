const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());



/* =========================
   Routes
========================= */
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/admin");

const agentsRoutes = require("./routes/agents");
const absenceRoutes = require("./routes/absence");
const vehiculesRoutes = require("./routes/vehicules");
const planningRoutes = require("./routes/planningRoutes");
const congeRoutes = require("./routes/congeRoutes");
const ligneRoutes = require("./routes/ligneRoutes");
const pointageRoutes = require("./routes/pointageRoutes");
const referenceRoutes = require("./routes/referenceRoutes");

// ** AJOUT RECLAMATION **
const reclamationRoutes    = require("./routes/reclamation");
const dispatchingRoutes    = require("./routes/dispatchingRoutes");
const chatbotRoutes = require("./routes/chatbotRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

app.use("/api/admin", adminRoutes);
app.use("/api/admin/agents", agentsRoutes);
app.use("/api/admin/absences", absenceRoutes);

// ** endpoint pour reclamation **
app.use("/api/reclamations", reclamationRoutes);
app.use("/api/dispatching", dispatchingRoutes);
app.use("/api/vehicules", vehiculesRoutes);

app.use("/api/planning", planningRoutes);

app.use("/api/conges", congeRoutes);
app.use("/api/ligne", ligneRoutes);
app.use("/api/pointage", pointageRoutes);
app.use("/api", referenceRoutes);
app.use("/api/chatbot", chatbotRoutes);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});