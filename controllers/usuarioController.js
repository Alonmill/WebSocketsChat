const { response, request } = require('express');

const bcrypt = require("bcryptjs");
const Usuario = require('../models/usuario');

const usuarioGetId = async(req = request, res = response) => { 
    const { id } = req.params;

    const usuario = await Usuario.findById(id);
    if ( !usuario ) {
        return res.status(404).json({
            msg: "No se encontro el usuario"
        })
    }

    res.json( {
        usuario
    })
}

const usuariosGet = async(req = request, res = response) => {
    
    const { limite = 5, desde } = req.query;

    const respuesta = await Promise.all([
        Usuario.countDocuments({ estado: true }),
        Usuario.find({ estado: true})
            .limit(limite)
            .skip(desde)
    ])
    
    const [total, usuarios] = respuesta;

    res.json({
        total,
        usuarios
    })
}

const usuarioPost = async(req = request, res = response) => {
   try {
    const {nombre, correo, password, rol} = req.body;
    const usuarios = new Usuario( {nombre, correo, password, rol} );

    //Encriptar la contraseña
    const hash = await bcrypt.hash( password, 10);
    usuarios.password = hash;

    await usuarios.save();

    res.json({
       usuarios,
    })
   } catch (error) {
     console.log(error.name,error.message);
     
   }
}

const usuarioPut = async(req = request, res = response) => {
    const { idUsu } = req.params;

    const { _id, password, google, correo, ...resto} = req.body;

    if ( password ) {
        //añadimos a mi objeto resto la nueva contra del
        //usuario
        resto.password = await bcrypt.hash( password, 10);
    }

    if ( correo ) {
        resto.correo = correo;
    }

    const usuario = await Usuario.findByIdAndUpdate( idUsu, resto);

    res.json({
        usuario
    })

        
}

const usuarioDelete = async(req = request, res = response) => {
    const {id} = req.params;
    const usuario = await Usuario.findById({ _id: id });

    if (!usuario.estado) {
        return res.json({
        mensaje: "El usuario ya estaba deshabilitado"
        })
    }

    const eliminado = await Usuario.findByIdAndUpdate( id, {estado: false})

    res.json({
        Usuario_eliminado:  eliminado,
        Usuario_autenticado: req.usuarioAutenticado
    })

}

const usuarioPatch = (req = request, res = response) => {
    res.json({
        mensaje: "patch API - controller"
    })
}


module.exports = {
    usuariosGet,
    usuarioDelete,
    usuarioPatch,
    usuarioPost,
    usuarioPut,
    usuarioGetId
};
