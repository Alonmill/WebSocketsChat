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
        this.mensajes = []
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
       
    }

    conectarUsuario( usuario ) {
        this.usuarios[usuario.id] = usuario;
    }

    desconectarUsuario( id ) {
        delete this.usuarios[id];
    }

    

}

module.exports = ChatMensajes;