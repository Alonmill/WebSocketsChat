const { response, request } = require("express");
const { Categoria, Usuario } = require("../models");


const obtenerCategorias = async(req = request, res = response) => {
    const {limite = 5, desde} = req.query;
    const { rol } = req.usuarioAutenticado;
    const filtro = {estado: true};

    if ( rol === "ADMIN_ROLE") {
        delete filtro.estado;
    }
    const respuesta = await Promise.all([
         Categoria.find().limit( limite ).skip( desde - 1 ).populate("usuario", "nombre"),
         Categoria.countDocuments( { estado: true} ),
    ])

    const [categorias, total] = respuesta;
   
    res.json( {
        total,
        categorias
    });
}

const obtenerCategoria = async(req = request, res= response) => {
    const { idCat } = req.params;
    const categoria = await Categoria.findById( idCat);

    res.json( categoria )
}


const crearCategoria = async(req = request, res = response) => {
    const nombre = req.body.nombre.toUpperCase();

    const categoriaDB = await Categoria.findOne({ nombre });

    if ( categoriaDB ) {
        return res.status(400).json({
            msg: `La categoria ${categoriaDB.nombre} ya existe`
        })
    }

    //si la categoria no existe en la bd la guardaremos en la bd

    const data = {
        nombre,
        usuario: req.uid  // req.usuarioAutenticado._id
    }

    const categoria = new Categoria( data );
    await categoria.save();

    res.status(201).json( categoria )
}

const actualizarCategoria = async(req = request, res = response ) => {
    const { idCat } = req.params
    const { _id, usuario, ...resto} = req.body;

    const categoria = await Categoria.findByIdAndUpdate( idCat, resto );

    res.json( categoria )

}

const eliminarCategoria = async(req = request, res = response) => {
    const { idCat } = req.params;

     const categoria = await Categoria.findByIdAndUpdate(idCat, {estado: false})

     res.json( categoria )
}

module.exports = {
    crearCategoria,
    obtenerCategorias,
    obtenerCategoria,
    actualizarCategoria,
    eliminarCategoria
}