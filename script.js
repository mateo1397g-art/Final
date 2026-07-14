// ============================
// PROTEGER LA PÁGINA
// ============================

if (localStorage.getItem("sesionEcoTech") !== "activa") {
    window.location.href = "login.html";
}

// ==============================
// ANIMACIONES AL HACER SCROLL
// ==============================

const elementos = document.querySelectorAll(".oculto");


function mostrarElemento(){

    elementos.forEach(elemento=>{

        const posicion = elemento.getBoundingClientRect().top;

        const pantalla = window.innerHeight;


        if(posicion < pantalla - 100){

            elemento.classList.add("mostrar");

        }

    });

}


window.addEventListener("scroll", mostrarElemento);

mostrarElemento();



// ==============================
// MODO OSCURO
// ==============================


const botonModo = document.getElementById("modoOscuro");


if(botonModo){


    if(localStorage.getItem("modo") === "oscuro"){

        document.body.classList.add("dark");

        botonModo.textContent="☀️";

    }



    botonModo.addEventListener("click",()=>{


        document.body.classList.toggle("dark");


        if(document.body.classList.contains("dark")){


            botonModo.textContent="☀️";

            localStorage.setItem("modo","oscuro");


        }else{


            botonModo.textContent="🌙";

            localStorage.setItem("modo","claro");


        }


    });


}

// =====================================
//        ECOGARDEN AI
// =====================================


let crecimiento = 0;
let tiempoCrecimiento = 0;
let salud = 50;
let humedad = 50;
let energia = 50;

let puntos = 0;
let nivel = 1;

let plantada = false;

let agua = 100;
let fertilizante = 5;
let bateria = 100;

let tiempo = 60;
let juegoTerminado = false;
let juegoIniciado = false;


// ELEMENTOS

const planta = document.getElementById("planta");

const saludBarra = document.getElementById("salud");
const humedadBarra = document.getElementById("humedad");
const energiaBarra = document.getElementById("energia");

const mensaje = document.getElementById("mensaje");

const puntosTexto = document.getElementById("puntos");
const nivelTexto = document.getElementById("nivel");


// BOTONES

const botonIniciar = document.getElementById("iniciarJuego");

botonIniciar.addEventListener("click", () => {

    juegoIniciado = true;

    botonIniciar.style.display = "none";

    mensaje.textContent = "🌱 ¡El juego ha comenzado! Siembra tu primera semilla.";

});

const botonSembrar = document.getElementById("sembrar");
const botonAgua = document.getElementById("agua");
const botonAbono = document.getElementById("abono");
const botonSolar = document.getElementById("solar");
const botonDron = document.getElementById("dronBoton");




// SEMBRAR

botonSembrar.addEventListener("click",()=>{


    if(!plantada){


        plantada = true;

        crecimiento = 5;

        puntos += 20;


        mensaje.textContent =
        "🌱 Semilla plantada correctamente";


        actualizarJuego();

        document.getElementById("crecimientoTexto").textContent =
        Math.floor(crecimiento) + "%";

        if(humedad==0 || salud==0){
            juegoTerminado=true;
            mensaje.textContent="🥀 La planta murió.";
            alert("Perdiste");
        }


    }

});






// REGAR

botonAgua.addEventListener("click",()=>{

    if(!juegoIniciado) return;

    if(plantada){

        if(agua <= 0){
            mensaje.textContent="🚱 No queda agua.";
            return;
        }

        agua -= 10;

        humedad += 25;

        if(humedad > 100){
            humedad = 100;
        }

        crecimiento += 3;
        puntos += 10;

        mensaje.textContent =
        "💧 Planta regada correctamente";

        planta.classList.add("animar");

        setTimeout(()=>{

            planta.classList.remove("animar");

        },700);

        actualizarJuego();

    }else{

        mensaje.textContent =
        "⚠️ Primero debes sembrar una semilla";

    }

});




// ABONO

botonAbono.addEventListener("click",()=>{


    if(plantada){

        if(fertilizante <= 0){
            mensaje.textContent="🧪 No queda fertilizante.";
            return;
        }
        fertilizante--;


        salud += 20;

        crecimiento += 4;

        puntos += 20;



        if(salud > 100){
            salud = 100;
        }



        mensaje.textContent =
        "🧪 Abono ecológico aplicado";


        actualizarJuego();

    }


});





// ENERGÍA SOLAR

botonSolar.addEventListener("click",()=>{


    if(plantada){


        energia += 20;

        crecimiento += 2;

        puntos += 20;



        if(energia > 100){
            energia = 100;
        }



        mensaje.textContent =
        "☀️ Energía solar generada";


        actualizarJuego();


    }


});





// DRON

botonDron.addEventListener("click",()=>{

    if(bateria < 20){
        mensaje.textContent="🔋 El dron no tiene batería.";
        return;
    }
    bateria -= 20;

    puntos += 25;
    salud += 10;

    if(salud > 100){
      salud = 100;
    }


    mensaje.textContent =
    "🤖 Dron analizó la planta y mejoró su salud";


    actualizarJuego();


});







// ACTUALIZAR DATOS

function actualizarJuego(){


    if(crecimiento > 100){

        crecimiento = 100;

    }



    saludBarra.style.width =
    salud + "%";


    humedadBarra.style.width =
    humedad + "%";


    energiaBarra.style.width =
    energia + "%";



    puntosTexto.textContent =
    puntos;



    if(puntos >= 100){

        nivel = 2;

    }


    if(puntos >= 250){

        nivel = 3;

    }



    nivelTexto.textContent = nivel;
    crecimientoPlanta();
    // Actualizar porcentaje
    const crecimientoTexto = document.getElementById("crecimientoTexto");
    if (crecimientoTexto) {
        crecimientoTexto.textContent = Math.floor(crecimiento) + "%";
    }

    // Verificar victoria
    if (crecimiento >= 100 && !juegoTerminado) {
        juegoTerminado = true;
        clearInterval(contador);
        mensaje.textContent = "🏆 ¡Felicidades! Has salvado el jardín.";
        alert("🎉 ¡FELICIDADES! ¡GANASTE!");
        return;
    }

    



    


}


// CAMBIO DE PLANTA

function crecimientoPlanta(){


    if(crecimiento < 20){


        planta.innerHTML =
        `
        <img src="imagenes/semilla.png"
        style="width:100px">
        `;


    }



    else if(crecimiento < 50){


        planta.innerHTML =
        `
        <img src="imagenes/brote.png" style="width:220px">
        `;


        mensaje.textContent =
        "🌱 Tu planta está creciendo";


    }



    else if(crecimiento < 80){


        planta.innerHTML =
        `
        <img src="imagenes/planta.png" style="width:300px">
        `;


        mensaje.textContent =
        "🌿 Planta saludable";


    }



    else{


        let tamañoArbol = 300 + (crecimiento - 80) * 4;


        planta.innerHTML =
        `
        <img src="imagenes/arbol.png"
        style="width:${tamañoArbol}px">
        `;


        mensaje.textContent =
        "🌳 Tu árbol sigue creciendo y fortaleciendo el planeta";


    }


}

// ============================
// USUARIO Y CERRAR SESIÓN
// ============================

const nombreUsuario = document.getElementById("nombreUsuario");
const cerrarSesion = document.getElementById("cerrarSesion");

if(nombreUsuario){

    nombreUsuario.textContent =
    "👤 " + localStorage.getItem("usuarioEcoTech");

}

if(cerrarSesion){

    cerrarSesion.addEventListener("click",()=>{

        localStorage.removeItem("sesionEcoTech");

        window.location.href="login.html";

    });

}

//================ HEADER AL HACER SCROLL ================

const header = document.querySelector("header");

window.addEventListener("scroll", () => {

    if(window.scrollY > 80){

        header.classList.add("header-scroll");

    }else{

        header.classList.remove("header-scroll");

    }

});

const tiempoTexto = document.getElementById("tiempo");

const contador = setInterval(() => {

    if(!juegoIniciado) return;

    if(juegoTerminado) return;

    tiempo--;

    tiempoTexto.textContent = tiempo;

    if(tiempo <= 0){

        juegoTerminado = true;

        clearInterval(contador);

        mensaje.textContent = "⏰ Se acabó el tiempo. Has perdido.";

        alert("Perdiste 😢");

    }

},1000);

setInterval(()=>{

    if(juegoTerminado) return;

    humedad -= 4;
    energia -= 3;

    if(humedad < 30 || energia < 30){
      salud -= 2;
    }

    if(salud < 0) salud = 0;

    if(humedad < 0) humedad = 0;
    if(energia < 0) energia = 0;

    actualizarJuego();

},3000);

setInterval(() => {

    if(!plantada || juegoTerminado) return;

    tiempoCrecimiento++;

    // Solo crece si la planta está saludable
    if(
        salud >= 0 &&
        humedad >= 0 &&
        energia >= 0
    ){

        crecimiento += 0.5;

        if(crecimiento > 100){
            crecimiento = 100;
        }

        actualizarJuego();

    }

},1000);

if(
    salud <= 0 ||
    humedad <= 0 ||
    energia <= 0
){

    juegoTerminado = true;

    clearInterval(contador);

    mensaje.textContent =
    "🥀 Tu planta murió.";

    alert("Perdiste 😢");

}



