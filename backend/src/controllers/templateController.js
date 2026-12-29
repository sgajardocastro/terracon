const TemplateModel = require('../models/templateModel');

class TemplateController {
  constructor() {
    this.templateModel = new TemplateModel();
  }

  async listarCatalogoTriVista(req, res) {
    try {
      const data = await this.templateModel.listarCatalogoTriVista();
      return res.status(200).json({ ok: true, total: data.length, templates: data });
    } catch (error) {
      console.error('Error in listarCatalogoTriVista:', error);
      return res.status(500).json({ ok: false, error: error.message });
    }
  }

  async obtenerDetalleTriVista(req, res) {
    try {
      const id = parseInt(req.params.id_template, 10);
      if (!id) return res.status(400).json({ ok: false, error: 'id_template inválido' });
      const data = await this.templateModel.obtenerDetalleTriVista(id);
      if (!data) return res.status(404).json({ ok: false, error: 'Template no encontrado' });
      return res.status(200).json({ ok: true, template: data });
    } catch (error) {
      console.error('Error in obtenerDetalleTriVista:', error);
      return res.status(500).json({ ok: false, error: error.message });
    }
  }

  async updateAttributes(req, res) {
    const { id_template } = req.params;
    const {
      name_template_srv,
      codi_template_srv,
      desc_template_srv,
      id_tipo_srv,
      flag_cargo
    } = req.body;

    try {
      const updatedTemplate = await this.templateModel.updateAttributes(id_template, {
        name_template_srv,
        codi_template_srv,
        desc_template_srv,
        id_tipo_srv,
        flag_cargo
      });

      if (!updatedTemplate) {
        return res.status(404).json({ error: 'Template no encontrado' });
      }
      res.json({ message: 'Atributos del template actualizados correctamente', data: updatedTemplate });
    } catch (error) {
      console.error('Error in TemplateController.updateAttributes:', error);
      res.status(500).json({ error: 'Error del servidor al actualizar los atributos del template' });
    }
  }
}

module.exports = new TemplateController();
