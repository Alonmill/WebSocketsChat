const { request, response } = require("express");
const jwt = require("jsonwebtoken");
const Usuario = require("../models/usuario");

const validarJWT = async(req = request, res = response, next) => {
    const token = req.header("x-token");

    if (!token) {
        return res.status(401).json({
            msg: "no hay token en la peticion"
        })
    }

    try {
        const { uid } = jwt.verify( token, process.env.SECRETORPRIVATEKEY)

        const usuarioAutenticado = await Usuario.findById({ _id: uid });

        if( !usuarioAutenticado ) {
            return res.status(401).json({
                msg: "usuario no existe en DB"
            })
        }

        if (!usuarioAutenticado.estado) {
            return res.status(401).json({
                msg: "El usuario autenticado esta con estado:false"
            })
        }

        req.usuarioAutenticado = usuarioAutenticado;
        req.uid = uid;

        next()
    } catch (error) {
        console.log(error);
        res.status(401).json({
            msg: "token no valido"
        })
    }
}

module.exports = {
    validarJWT,
}