const { request, response } = require("express");
const fs = require("fs");
const path = require("path");
const { subirArchivo } = require("../helpers");
const { Usuario, Producto } = require("../models");

const cloudinary = require("cloudinary").v2;
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key:    process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});


const cargarArchivo = async(req = request, res = response) => {
   try {
    const subir_archivo = {
        files: req.files,
        extensionesPermitidas: ["txt", "md"],
        carpeta: "textos"
    }
    
 const nombre = await subirArchivo( subir_archivo );


    res.json({
        nombre,
    })

   } catch (error) {
        console.error( error );
        res.status(400).json({ error });
   }
}

const actualizarImagen = async(req = request, res = response) => {
    const {id,  coleccion} = req.params;

    let modelo;

    //solo maneja los errores en caso no existe el dato
    switch ( coleccion ) {
        case "usuarios":
            modelo = await Usuario.findById( id );
            if (!modelo) {
                return res.status(404).json({
                    msg: "el usuario con ese ID no existe"
                })
            }

        break;
        case "productos":
            modelo = await Producto.findById( id );
            if (!modelo) {
                return res.status(404).json({
                    msg: "el producto con ese ID no existe"
                })
            }

        break;
        default :
            return res.status(500).json({
                msg: "Se me olvido validar esta coleccion"
            })
    }

    //Limpiar imagenes previas
    if ( modelo.img ) {
        const pathImagen = path.join(__dirname, "../uploads/", coleccion, modelo.img);
        if ( fs.existsSync( pathImagen ) ) {
            fs.unlinkSync( pathImagen );
        }
    }

    //si el modelo tiene el dato con ese ID, actualizamos img

    let subirImagen = {
        files: req.files,
        carpeta: coleccion,
    }

    const nombre = await subirArchivo( subirImagen );
    modelo.img = nombre;
    await modelo.save();

    res.json( modelo );
}


const actualizarImagenCloudinary = async( req = request, res = response) => {

    try {
        const { id, coleccion} = req.params;
        const { _id, rol } = req.usuarioAutenticado;
        
        let modelo;
    
        //solo maneja los errores en caso no existe el dato
        switch ( coleccion ) {
            case "usuarios":
                modelo = await Usuario.findById( id );
                if (!modelo) {
                    return res.status(404).json({
                        msg: "el usuario con ese ID no existe"
                    })
                }
    
            break;
            case "productos":
                modelo = await Producto.findById( id );
                if (!modelo) {
                    return res.status(404).json({
                        msg: "el producto con ese ID no existe"
                    })
                }
    
            break;
            default :
                return res.status(500).json({
                    msg: "Se me olvido validar esta coleccion"
                })
        }
        
        if ( rol === "USER_ROL" && modelo._id.toString() !== _id.toString() ){
            return res.status(403).json({
                msg: "No tienes permiso para actualizar la foto de este usuario"
            })
        }

        if (modelo.img) {
            const nombreArr = modelo.img.split("/");
            const nombre = nombreArr.at(-1);
            const public_id  = nombre.slice(0, nombre.lastIndexOf("."));
            cloudinary.uploader.destroy( `${coleccion}/${public_id}` );
        }
    
    
        const {tempFilePath} = req.files.archivo;
        const {secure_url} = await cloudinary.uploader.upload( tempFilePath, {
            folder: coleccion,
        })

    
        modelo.img = secure_url;
        await modelo.save();

        res.json( modelo );
        
    } catch (error) {
        console.log("ERROR ACTUALIZAR LA IMAGEN:", error);
        res.status(500).json({
            msg: "error al actualizar la imagen",
            error: error.message
        })
    }

}


const mostrarImagen = async(req = request, res = response ) => {
    const {id, coleccion} = req.params;
    let modelo;

    switch( coleccion ) {
        case "usuarios":
            modelo = await Usuario.findById( id );
            if (!modelo) {
                return res.status(404).json({
                    msg: "el usuario con ese ID no existe"
                })
            }

        break;
        case "productos":
            modelo = await Producto.findById( id );
            if (!modelo) {
                return res.status(404).json({
                    msg: "el producto con ese ID no existe"
                })
            }

        break;
        default:
             return res.status(500).json({
                msg: "Se me olvido validar esta coleccion"
            })
    }

    if ( modelo.img ) {
        const pathImagen = path.join(__dirname, "../uploads/", coleccion, modelo.img);
        if ( fs.existsSync(pathImagen) ) {
            return res.sendFile( pathImagen );
        }
    }

    const pathNotImagen = path.join(__dirname, "../assets/no-imagen.jpeg");
    res.sendFile(pathNotImagen);
}



module.exports = {
    cargarArchivo,
    actualizarImagenCloudinary,
    mostrarImagen
}