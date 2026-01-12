
const Conversacion = require("../models/conversacion");
const MensajePrivado = require("../models/mensaje-privado");
const MensajesGlobales = require("../models/chatCompleto");
const { Usuario } = require("../models");

const chatPrivado = async(req, res) => {
    const usuarioAutenticado = req.usuarioAutenticado;
    const miUid = req.uid;
    const otrouid = req.params.uid;

    const conversacion = await Conversacion.findOne({
        participantes: {$all: [miUid, otrouid]}
    });

    if (!conversacion) {
        return res.json({ mensajes: [] });
    }

    const mensajes = await MensajePrivado.find({
        conversacion: conversacion._id
    }).sort({ createdAt: 1}).populate("de", "nombre img");

    res.json({
        mensajes
    });
}


const chatGeneral = async(req, res) => {
    const mensajes = await MensajesGlobales.find().sort({createdAt: 1}).populate("de", "nombre img");

    res.json({ mensajes })
}


const todosLosUsuarios = async(req, res) => {

    const users = await Usuario.find({
        estado: true,
        _id: {$ne: req.uid}
    }).select("nombre img");

    const conversaciones = await Conversacion.find({
        participantes: req.uid
    })

    const mapaUltimos = {};

    await Promise.all(
        conversaciones.map(async (conv) => {
            const ultimo = await MensajePrivado.findOne({
                conversacion: conv._id
            }).sort({ createdAt: -1})

            if (!ultimo) {
                return
            }

            const otroUid = conv.participantes.find( 
                id => id.toString() !== req.uid
            );

            mapaUltimos[otroUid.toString()] = ultimo.mensaje

        })
    )

    const usuarios = users.map(u => ({
        uid: u._id,
        nombre: u.nombre,
        img: u.img,
        ultimoMensaje: mapaUltimos[u._id.toString()] || ""
    }));

    
    res.json( {usuarios} );
}


module.exports = {
    chatPrivado,
    chatGeneral,
    todosLosUsuarios
}