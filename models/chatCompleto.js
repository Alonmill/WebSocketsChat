const { Schema, model } = require("mongoose");

const MensajesGlobalesSchema = Schema({
    de: {
        type: Schema.Types.ObjectId,
        ref: "Usuario",
        require: true
    },
    mensaje: {
        type: String,
        require: true
    }
}, {
    timestamps: true
})

module.exports = model("MensajesGlobales", MensajesGlobalesSchema);