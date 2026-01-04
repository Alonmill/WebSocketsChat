const { request, response } = require("express");



const esAdminRole = (req = request, res = response, next) => {
    if (!req.usuarioAutenticado) {
        return res.status(500).json({
            msg: "se quiere verificar el rol sin validar el token primero"
        })
    }

    const { rol, nombre } = req.usuarioAutenticado;

    if ( rol !== "ADMIN_ROL") {
        return res.status(401).json({
            msg: `el ${nombre} no es administrador - no esta autorizado para hacer esta solicitud`
        })
    }

    next();
}

const tieneRol = ( ...roles) => {
    return (req = request, res = response, next) => {

        if ( !req.usuarioAutenticado ) {
            return res.status(401).json({
                msg: "Se quiere verificar el role sin validar el token primero"
            })
        }

        const { rol } = req.usuarioAutenticado;

        if ( !roles.includes(rol) ) {
            res.status(401).json({
                msg: `el servicio requiere uno de estos roles ${roles}`
            })
        }

        next()
    }
}

module.exports = {
    esAdminRole,
    tieneRol
}