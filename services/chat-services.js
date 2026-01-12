const Conversacion = require("../models/conversacion")
const MensajePrivado = require("../models/mensaje-privado")
const MensajesGlobales = require("../models/chatCompleto");



const ObtenerOCrearConversacionPrivado = async(uid1, uid2) => {
    let conversacion = await Conversacion.findOne({
        participantes: {$all: [uid1, uid2]}
    })

    if ( !conversacion ) {
        conversacion = await Conversacion.create({
            participantes: [uid1, uid2]
        })
    }

    return conversacion
}

const guardarMensajePrivado = async(conversacionId, de, mensaje) => {
    return await MensajePrivado.create({
        conversacion: conversacionId,
        de,
        mensaje
    })
};


const guardarMensajeCompleto = async(usuarioId, mensaje) => {
    return await MensajesGlobales.create({
        de: usuarioId,
        mensaje
    })
}

module.exports = {
    ObtenerOCrearConversacionPrivado,
    guardarMensajePrivado,
    guardarMensajeCompleto,
}