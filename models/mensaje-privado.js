const {Schema, model} = require("mongoose");

const MensajePrivadoSchema = Schema({
    conversacion: {
    type: Schema.Types.ObjectId,
    ref: "Conversacion",
    required: true
  },
  de: {
    type: Schema.Types.ObjectId,
    ref: "Usuario",
    required: true
  },
  mensaje: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

module.exports = model("MensajePrivado", MensajePrivadoSchema);