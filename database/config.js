const mongoose = require("mongoose");

const dbConecction = async() => {

    const con = mongoose.connection;

    con.on("connected", () => {
        console.log("conexion exitosa a MongoDB")
    })

    con.on("error", (err) => {
        console.log("Error de MongoDB", err)
    })

    con.on("disconnected", () => {
        console.log("MongoDB desconectado")
    })

    try {
        await mongoose.connect(process.env.MONGODB_CONEC);

    } catch (error) {
        console.log(error.message);
        throw new Error("error a la hora de iniciar la base de datos")
    }
}

module.exports = {
    dbConecction,
}