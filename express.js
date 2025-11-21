
require("dotenv").config();
const express = require("express");
const app = express();
const PORT = process.env.PORT || 5000;
const path = require("path");
const http = require("http");
const {Server} = require("socket.io");


app.use(express.static(path.join(__dirname, "public")));
app.use(express.json()); // On autorise ici le serveur à lire les données JSON dans le corps des requêtes



app.get("/", (req, res) => {
    res.status(200).sendFile(path.join(__dirname, "public", "index.html"));
});

const server = http.createServer(app);
const io = new Server(server);



//on crée une liste d'users
let users = {};
io.on("connection", (socket) => {
    console.log("Un utilisateur s'est connecté :", socket.id);

    io.emit("alert",)




 /* On crée la variable username ici pour la modifier à l'intérieur de
 l'évent utilisateurNom pour pouvoir la réutiliser dans l'emit event "chat-message" et associer le message à l'username. */
    let username = "anonyme"

    socket.on("utilisateurNom", (userNom) =>{
    username = userNom;
        users[username] = socket.id; /* On stock l'username dans un tableaux d'user*/
        io.emit("users-list", Object.keys(users)); //  envoie la liste de tous les users dans le select des users pour les message privés
    });



    // Ecouter les émissions de type "chat-message" qui proviennent du client
    socket.on("chat-message",  (userMessage) => {


    // renvoyer le chat-message avec le pseudo de l'utilisateur qui l'envoie
         io.emit("chat-message", userMessage, username);







    });



    //Le socket.on est io.emit qui reçoit l'information qu'un utilisateur écrit et qui la renvoie à tous les clients
    socket.on("ecris",(nom,lettreExiste)=>{
        // l'event écris broadcast a tous les autres clients qui écris et si il ecrit encore
        socket.broadcast.emit("ecrire" , nom , lettreExiste);
    });


    socket.on("disconnect", () => {
        io.emit("alert2",)
        console.log(username +"s'est déconnecté");

            delete users[username];
            io.emit("users-list", Object.keys(users)); /* Si un username existe (sinon on delete null) on delete l'username de la liste des users et on re emit
            pour actualiser la liste */


        console.log( username +"s'est déconnecté");
    });

    socket.on("private-message", ({ recipient, message }) => {
        //On reçoit l'utilisateur qu'on doit viser et le message
        // Si l'utilisateur existe (on verifie avec un if) on envoie a son client via io.to(users[recipient])qui est le socket.id
        if (users[recipient]) {
            io.to(users[recipient]).emit("private-message", { quiEnvoie: username, message });
        }
    });


});



server.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
    console.log(`Accedez à l'url http://localhost:${PORT}`);
});

// On démarre le serveur sur le port 5000 ou le port fourni par un fichier d'environnement et on va écouter ce port
app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}.`);
    console.log(`Accédez à l'url http://localhost:${PORT}`);
});