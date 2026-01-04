const { request, response } = require("express");
const { Producto } = require("../models");


const obtenerProductos = async(req = request, res = response) => {
    const {limite = 5, desde} = req.query;
    const respuesta = await Promise.all([
        Producto.find().skip( desde - 1).limit( limite)
                       .populate("usuario", "nombre")
                       .populate("categoria", "nombre"),
        Producto.countDocuments({estado: true})
    ])

    const [ productos, total ] = respuesta;

    res.json({
        total,
        productos
    })
    
}

const obtenerProducto = async(req = request, res= response) => {
    const {idPro} = req.params;
    const producto = await Producto.findById( idPro ).populate("usuario", "nombre")
                                                     .populate("categoria", "nombre");

    res.json( producto );

}

const crearProducto = async(req = request, res = response) => {
    const { usuario, estado, ...body } = req.body;

    const productoDB = await Producto.findOne({nombre: body.nombre});

    if ( productoDB) {
        return res.status(400).json({
            msg: `El producto ${productoDB.nombre} ya existe`
        })
    }

    const data = {
        ...body,
        usuario: req.uid,
    }

    const producto = new Producto( data );
    await producto.save();

    res.status(201).json( producto );

}

const actualizarProducto = async(req = request, res = response) => {
    const { idPro } = req.params;
    const { _id ,usuario, estado, ...data } = req.body;

    const producto = await Producto.findByIdAndUpdate(idPro, data)
                                    .populate("usuario", "nombre")
                                    .populate("categoria", "nombre");
    res.json( producto );
}

const eliminarProducto = async(req = request, res = response) => {
    const { idPro } = req.params;
    const producto = await Producto.findByIdAndUpdate(idPro, {estado: false})
                                    .populate("usuario", "nombre")
                                    .populate("categoria", "nombre");

    res.json( producto );
}

module.exports = {
    crearProducto,
    obtenerProductos,
    obtenerProducto,
    actualizarProducto,
    eliminarProducto
}