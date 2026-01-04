const { request, response, json } = require("express");
const Usuario = require("../models/usuario.js");
const bcrtpt = require("bcryptjs");
const { generarToken } = require("../helpers/generar-jwt.js");
const { verify } = require("../helpers/google-verify.js");

const login = async(req = request, res = response) => {

    const { correo, contraseña } = req.body;

    try {

        //validar si el email existe
        const usuario = await Usuario.findOne({ correo });

        if (!usuario) {
            return res.status(400).json({
                msg: "Correo no valido",
            })
        }

        //si el usuario esta activo
        if ( !usuario.estado ) {
            return res.status(400).json({
                msg: "el usuario no esta habilitado"
            })
        }

        //verificar la contraseña
        const constraseñaValid = await bcrtpt.compare( contraseña, usuario.password );
        if ( !constraseñaValid ) {
            return res.status(400).json({
                msg: "la contraseña es incorrecta, intentelo de nuevo"
            })
        }
        //generar el JWT
        const token = await generarToken( usuario.id );


        res.json({
        usuario,
        token
    })
    } catch (error) {
        console.log(error);
        res.status(500).json({
            msg: "Hable con el administrador"
        })
    }

    
}


const googleSignIn = async( req = request, res = response) => {
    const { id_token } = req.body;

    try {

        const { nombre, correo, imagen } = await verify( id_token );

        let usuario = await Usuario.findOne({ correo });

        if ( !usuario ) {
            const nuevoUsuario = {
                nombre,
                correo,
                password: "Alonso24__",
                img: imagen,
                google: true,
            }

            usuario = new Usuario( nuevoUsuario );
            await usuario.save();
        }


        if( !usuario.estado ) {
            return res.status(401).json({
                msg: "Hable con el administrador",
            })
        }

        const token = await generarToken( usuario.id );


        res.json({
            usuario,
            token
    })
    } catch (error) {
        res.status(400).json({
            msg: "El token no se pudo verificar",
        })
        
    }
}


const renovarToken = async(req = request, res = response) => {
    const { uid, usuarioAutenticado } = req;
    const token = await generarToken( uid );
    
    res.json({
        usuarioAutenticado,
        token
    })
}

module.exports = {
    login,
    googleSignIn,
    renovarToken
}