const {Schema, model} = require("mongoose");

const ConversacionSchema = Schema({
    participantes: [
        {
            type: Schema.Types.ObjectId,
            ref: "Usuario",
            required: true
        }
    ]
},{
    timestamps: true
});

module.exports = model("Conversacion", ConversacionSchema);