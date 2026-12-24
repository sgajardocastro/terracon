const TequEquipoModel = require("../models/tequEquipoModel");
const tequEquipo = new TequEquipoModel();

module.exports = {
    getEquipos: async (req, res) => {
        try {
            const result = await tequEquipo.getEquipos();
            res.status(200).json({ data: result });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    },

    getEquipoById: async (req, res) => {
        try {
            const { id } = req.params;
            const result = await tequEquipo.getEquipoById(id);
            if (!result) {
                return res.status(404).json({ message: "Equipo no encontrado" });
            }
            res.status(200).json({ data: result });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    },

    createEquipo: async (req, res) => {
        try {
            const {
                marca,
                modelo,
                numero_serie,
                tipo_equipo,
                json_data,
                id_usuario_creacion,
                fotos_ids,
                observaciones,
                estado
            } = req.body;

            if (!marca || !modelo || !numero_serie || !tipo_equipo || !id_usuario_creacion) {
                return res.status(400).json({ message: "Faltan campos obligatorios" });
            }

            const result = await tequEquipo.createEquipo({
                marca,
                modelo,
                numero_serie,
                tipo_equipo,
                json_data,
                id_usuario_creacion,
                fotos_ids,
                observaciones,
                estado
            });

            res.status(201).json({ message: "Equipo creado", data: result });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    },

    updateEquipo: async (req, res) => {
        try {
            const { id } = req.params;
            const data = req.body;

            // Prevent updating id or audit fields if not allowed
            delete data.id_equipo;
            delete data.fecha_registro;
            delete data.id_usuario_creacion;

            const result = await tequEquipo.updateEquipo(id, data);

            if (!result) {
                return res.status(404).json({ message: "Equipo no encontrado o sin cambios" });
            }

            res.status(200).json({ message: "Equipo actualizado", data: result });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    },

    deleteEquipo: async (req, res) => {
        try {
            const { id } = req.params;
            const deleted = await tequEquipo.deleteEquipo(id);
            if (!deleted) {
                return res.status(404).json({ message: "Equipo no encontrado" });
            }
            res.status(200).json({ message: "Equipo eliminado" });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }
};
