const express = require("express");
const router = express.Router();
const realtimeController = require("../controllers/realtimeController");

router.get("/conexion/version", realtimeController.getConexionVersion);
router.get("/conexion/changes", realtimeController.getConexionChanges);
router.post("/conexion/touch", realtimeController.postTouchConexionVersion);

module.exports = router;
