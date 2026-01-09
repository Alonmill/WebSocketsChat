const path = require("path");
const fs = require("node:fs/promises");
const fsLeer = require("fs")

class Mensaje {
    constructor(uid, nombre, mensaje, img) {
        this.uid = uid;
        this.nombre = nombre;
        this.mensaje = mensaje;
        this.img = img;
    }
}


class ChatMensajes {
    constructor() {
        const data = fsLeer.readFileSync("./database/data.json", "utf-8");
        this.mensajes = JSON.parse(data);
        this.usuarios = {};
    }

    get ultimos10() {
       return this.mensajes;
    }

    get usuarioArr() {
        return Object.values(this.usuarios);
    }

    async enviarMensaje( uid, nombre, mensaje, img ) {
        this.mensajes.unshift(
            new Mensaje( uid, nombre, mensaje, img)
        )
        this.guardarDB()
    }

    conectarUsuario( usuario ) {
        this.usuarios[usuario.id] = usuario;
    }

    desconectarUsuario( id ) {
        delete this.usuarios[id];
    }

    async guardarDB() {
        const pathDB = path.join(__dirname, "../database/data.json");
        if ( this.mensajes.length > 10) {
            this.mensajes.pop();
        }
        await fs.writeFile(pathDB, JSON.stringify(this.mensajes, null, 2));
    }

}

module.exports = ChatMensajes;