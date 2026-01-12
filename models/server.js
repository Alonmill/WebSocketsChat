const express = require('express');
const cors = require('cors');
const { dbConecction } = require('../database/config');
const fileUpload = require("express-fileupload");
const http = require("http");
const {Server: SocketServer} = require("socket.io");
const { socketController } = require('../sockets/controller');

class Server {
    constructor() {
        this.app = express();
        this.port = process.env.PORT;
        this.httpServer = http.createServer( this.app );
        this.io = new SocketServer( this.httpServer );
        this.path = {
            auth:       "/api/auth",
            usuarios:   "/api/usuarios",
            categorias: "/api/categorias",
            productos:  "/api/productos",
            buscar:     "/api/buscar",
            uploads:    "/api/uploads",
            chat:       "/api/chat",
        }


        this.conectarDB();
        
        this.middlewares();

        this.routes();

        this.sockets();
    }

    async conectarDB() {
        await dbConecction();
    }

    middlewares() {
        this.app.use( express.json());

        this.app.use( cors())

        this.app.use( express.static("public") )

        this.app.use( fileUpload ({
            useTempFiles: true,
            tempFileDir: '/tmp/',
            createParentPath: true
        }));

    }

    routes() {
       this.app.use(this.path.auth, require("../routes/auth"));
       this.app.use(this.path.uploads, require("../routes/upload"));
       this.app.use(this.path.buscar, require("../routes/buscar"));
       this.app.use(this.path.usuarios, require('../routes/usuarios'));
       this.app.use(this.path.categorias, require("../routes/categorias"));
       this.app.use(this.path.productos, require("../routes/productos")); 
       this.app.use(this.path.chat, require("../routes/chats"));

       this.app.use((req, res) => {
        res.status(404).send("No se encontro este endpoint");
       })
    }

    sockets() {
        this.io.on("connection", socket => socketController(socket, this.io));
    }

    listen() {
        this.httpServer.listen( this.port, () => {
            console.log("Servidor corriendo en el puerto", this.port)
        })
    }
}

module.exports = Server;