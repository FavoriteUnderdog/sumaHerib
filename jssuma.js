(function(){
    "use strict";

    let numero1;
    let numero2;
    let operacion = "suma";

    let totalEjercicios = 0;
    let ejerciciosResueltos = 0;
    let aciertos = 0;
    let bloqueado = false;
    let rangoActual = null;
    let temporizador = null;
    let cronometroIntervalo = null;
    let tiempoInicio = 0;
    let cronometroActivo = false;
    let usarAvanzada = false;
    let modo1 = "aleatorio";
    let modo2 = "aleatorio";
    let valores1 = [];
    let valores2 = [];
    let indice1 = 0;
    let indice2 = 0;
    let sesiones = [];
    let pasoConteo = 2;
    let valoresConteo = [];

    let configuracionesAvanzadas = {
        suma: {
            operando1: { modo: "fijo", valor: "8" },
            operando2: { modo: "lista", valor: "3, 4, 2" }
        },
        resta: {
            operando1: { modo: "fijo", valor: "9" },
            operando2: { modo: "lista", valor: "1, 2, 5" }
        }
    };

    try{
        const guardadoAvanzado = localStorage.getItem("configAvanzada");

        if(guardadoAvanzado){
            const datos = JSON.parse(guardadoAvanzado);

            if(datos && datos.suma && datos.resta){
                configuracionesAvanzadas = {
                    suma: {
                        operando1: leerGuardado(datos.suma.operando1, "fijo", "8"),
                        operando2: leerGuardado(datos.suma.operando2, "lista", "3, 4, 2")
                    },
                    resta: {
                        operando1: leerGuardado(datos.resta.operando1, "fijo", "9"),
                        operando2: leerGuardado(datos.resta.operando2, "lista", "1, 2, 5")
                    }
                };
            }
        }
    }catch(e){}

    const n1 = document.getElementById("n1");
    const n2 = document.getElementById("n2");
    const operador = document.getElementById("operador");
    const respuesta = document.getElementById("respuesta");
    const mensaje = document.getElementById("mensaje");
    const progreso = document.getElementById("progreso");
    const cronometro = document.getElementById("cronometro");
    const titulo = document.getElementById("titulo");
    const tituloGrupo1 = document.getElementById("tituloGrupo1");
    const tituloGrupo2 = document.getElementById("tituloGrupo2");
    const btnOperacion = document.getElementById("btnOperacion");
    const btnMenu = document.getElementById("btnMenu");
    const btnCerrarMenu = document.getElementById("btnCerrarMenu");
    const fondoMenu = document.getElementById("fondoMenu");
    const btnEstadistica = document.getElementById("btnEstadistica");
    const panelEstadistica = document.getElementById("panelEstadistica");
    const listaEstadisticas = document.getElementById("listaEstadisticas");
    const btnTema = document.getElementById("btnTema");
    const btnAyuda = document.getElementById("btnAyuda");
    const btnGenerar = document.getElementById("btnGenerar");
    const btnComprobar = document.getElementById("btnComprobar");
    const bloqueEjercicio = document.getElementById("bloqueEjercicio");
    const etiquetaSesion = document.getElementById("etiquetaSesion");
    const btnAbortar = document.getElementById("btnAbortar");
    const btnVolver = document.getElementById("btnVolver");
    const avisoInicio = document.getElementById("avisoInicio");
    const ayudaVisual = document.getElementById("ayudaVisual");
    const btnConfigAvanzada = document.getElementById("btnConfigAvanzada");
    const chkAvanzada = document.getElementById("chkAvanzada");
    const tituloOperando1 = document.getElementById("tituloOperando1");
    const tituloOperando2 = document.getElementById("tituloOperando2");
    const modo1Select = document.getElementById("modo1");
    const modo2Select = document.getElementById("modo2");
    const valor1Input = document.getElementById("valor1");
    const valor2Input = document.getElementById("valor2");
    const etiquetaValor1 = document.getElementById("etiquetaValor1");
    const etiquetaValor2 = document.getElementById("etiquetaValor2");
    const aplicarAvanzada = document.getElementById("aplicarAvanzada");
    const avisoAvanzada = document.getElementById("avisoAvanzada");
    const btnContar = document.getElementById("btnContar");
    const opcionesContar = document.getElementById("opcionesContar");
    const botonesOpcionContar = document.querySelectorAll(".btn-opcion-contar");
    const fondoConteo = document.getElementById("fondoConteo");
    const ventanaContar = document.getElementById("ventanaContar");
    const tituloContar = document.getElementById("tituloContar");
    const secuenciaContar = document.getElementById("secuenciaContar");
    const estadoContar = document.getElementById("estadoContar");
    const btnContarSiguiente = document.getElementById("btnContarSiguiente");
    const btnContarSalir = document.getElementById("btnContarSalir");

    const VALOR_MINIMO = 0;
    const VALOR_MAXIMO = 20;
    const CANTIDAD_MINIMA = 1;
    const CANTIDAD_MAXIMA = 100;
    const MAX_SESIONES = 5;
    const CLAVE_SESIONES = "sesiones";
    const CONTEO_MAXIMO = 100;

    function leerEntero(id){

        const texto = document.getElementById(id).value.trim();

        if(texto === ""){
            return null;
        }

        const valor = Number(texto);

        if(!Number.isInteger(valor)){
            return null;
        }

        return valor;
    }

    function aleatorio(min, max){
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function crearPuntos(contenedor, cantidad, claseColor, descripcion){

        contenedor.innerHTML = "";

        const sufijo = cantidad === 1 ? "" : "s";
        const color = claseColor === "azul" ? "azul" : "rojo";

        contenedor.setAttribute("role", "img");
        contenedor.setAttribute(
            "aria-label",
            descripcion + ": " + cantidad + " punto" + sufijo + " " + color + sufijo
        );

        for(let i = 0; i < cantidad; i++){

            const punto = document.createElement("div");
            punto.classList.add("punto");
            punto.classList.add(claseColor);
            punto.setAttribute("aria-hidden", "true");

            contenedor.appendChild(punto);
        }
    }

    function leerRango(){

        let min = leerEntero("minimo");
        let max = leerEntero("maximo");

        if(min === null || max === null){
            return null;
        }

        const fueraDeRango =
            min < VALOR_MINIMO || min > VALOR_MAXIMO ||
            max < VALOR_MINIMO || max > VALOR_MAXIMO;

        min = Math.min(Math.max(min, VALOR_MINIMO), VALOR_MAXIMO);
        max = Math.min(Math.max(max, VALOR_MINIMO), VALOR_MAXIMO);

        if(min > max){
            [min, max] = [max, min];
        }

        document.getElementById("minimo").value = min;
        document.getElementById("maximo").value = max;

        return { min: min, max: max, fueraDeRango: fueraDeRango };
    }

    function leerCantidad(){

        const valor = leerEntero("cantidad");

        if(valor === null){
            return null;
        }

        const cantidad = Math.min(
            Math.max(valor, CANTIDAD_MINIMA),
            CANTIDAD_MAXIMA
        );

        document.getElementById("cantidad").value = cantidad;

        return cantidad;
    }

    function leerGuardado(datos, modoPorDefecto, valorPorDefecto){

        if(!datos){
            return { modo: modoPorDefecto, valor: valorPorDefecto };
        }

        const modo = datos.modo === "aleatorio" || datos.modo === "fijo" ||
            datos.modo === "lista" ? datos.modo : modoPorDefecto;

        const valor = datos.valor != null
            ? String(datos.valor) : valorPorDefecto;

        return { modo: modo, valor: valor };
    }

    function guardarCamposAvanzada(){

        configuracionesAvanzadas[operacion] = {
            operando1: {
                modo: modo1Select.value,
                valor: valor1Input.value
            },
            operando2: {
                modo: modo2Select.value,
                valor: valor2Input.value
            }
        };

        try{
            localStorage.setItem(
                "configAvanzada",
                JSON.stringify(configuracionesAvanzadas)
            );
        }catch(e){}
    }

    function actualizarCampoValor(modo, input, etiqueta){

        input.classList.toggle("oculto", modo === "aleatorio");
        input.disabled = modo === "aleatorio";

        if(modo === "aleatorio"){
            ponerTexto(etiqueta, "Aleatorio (usa el rango básico)");
            return;
        }

        ponerTexto(etiqueta, modo === "fijo"
            ? "Número fijo:"
            : "Números (separados por comas):");

        input.placeholder = modo === "fijo" ? "8" : "3, 4, 2";
    }

    function cargarCamposAvanzada(){

        const configuracion = configuracionesAvanzadas[operacion];

        modo1Select.value = configuracion.operando1.modo;
        valor1Input.value = configuracion.operando1.valor;
        modo2Select.value = configuracion.operando2.modo;
        valor2Input.value = configuracion.operando2.valor;

        ponerTexto(tituloOperando1, operacion === "suma"
            ? "Primer sumando" : "Minuendo");
        ponerTexto(tituloOperando2, operacion === "suma"
            ? "Segundo sumando" : "Sustraendo");
        ponerTexto(aplicarAvanzada, "Aplicar configuración avanzada");

        actualizarCampoValor(
            modo1Select.value, valor1Input, etiquetaValor1
        );
        actualizarCampoValor(
            modo2Select.value, valor2Input, etiquetaValor2
        );
    }

    function parsearLista(texto){

        const partes = texto.split(/[\s,;]+/).filter(function(parte){
            return parte !== "";
        });

        const numeros = [];

        for(let i = 0; i < partes.length; i++){

            const valor = Number(partes[i]);

            if(!Number.isInteger(valor)){
                return null;
            }

            numeros.push(valor);
        }

        return numeros;
    }

    function leerOperando(select, input, nombre){

        const modo = select.value;

        if(modo === "aleatorio"){
            return { modo: modo, valores: [] };
        }

        const valores = parsearLista(input.value);

        if(valores === null || valores.length === 0){
            return { error: "Escribe un número válido para " + nombre };
        }

        for(let i = 0; i < valores.length; i++){

            if(valores[i] < VALOR_MINIMO || valores[i] > VALOR_MAXIMO){
                return {
                    error: "Los números de " + nombre + " deben estar entre " +
                        VALOR_MINIMO + " y " + VALOR_MAXIMO
                };
            }
        }

        if(modo === "fijo" && valores.length !== 1){
            return { error: nombre + " fijo debe ser un solo número" };
        }

        return { modo: modo, valores: valores };
    }

    function leerConfiguracionAvanzada(){

        const nombre1 = operacion === "suma"
            ? "el primer sumando" : "el minuendo";
        const nombre2 = operacion === "suma"
            ? "el segundo sumando" : "el sustraendo";

        const operando1 = leerOperando(modo1Select, valor1Input, nombre1);

        if(operando1.error){
            return operando1;
        }

        const operando2 = leerOperando(modo2Select, valor2Input, nombre2);

        if(operando2.error){
            return operando2;
        }

        if(operacion === "resta" &&
           operando1.modo !== "aleatorio" &&
           operando2.modo !== "aleatorio"){

            for(let i = 0; i < operando1.valores.length; i++){
                for(let j = 0; j < operando2.valores.length; j++){

                    if(operando2.valores[j] > operando1.valores[i]){
                        return {
                            error: "El sustraendo no puede ser mayor que el minuendo"
                        };
                    }
                }
            }
        }

        return { operando1: operando1, operando2: operando2 };
    }

    function obtenerValorFijo(modo, valores, indice){

        return modo === "fijo"
            ? valores[0]
            : valores[indice % valores.length];
    }

    function generarValoresAvanzada(){

        if(operacion === "suma"){

            numero1 = modo1 === "aleatorio"
                ? aleatorio(rangoActual.min, rangoActual.max)
                : obtenerValorFijo(modo1, valores1, indice1);

            if(modo1 === "lista"){
                indice1++;
            }

            numero2 = modo2 === "aleatorio"
                ? aleatorio(rangoActual.min, rangoActual.max)
                : obtenerValorFijo(modo2, valores2, indice2);

            if(modo2 === "lista"){
                indice2++;
            }

            return;
        }

        if(modo1 === "aleatorio" && modo2 === "aleatorio"){

            numero1 = aleatorio(rangoActual.min, rangoActual.max);
            numero2 = aleatorio(rangoActual.min, rangoActual.max);

            if(numero1 < numero2){
                [numero1, numero2] = [numero2, numero1];
            }

            return;
        }

        if(modo1 === "aleatorio"){

            numero2 = obtenerValorFijo(modo2, valores2, indice2);

            if(modo2 === "lista"){
                indice2++;
            }

            const min = Math.max(rangoActual.min, numero2);
            const max = Math.max(rangoActual.max, numero2);

            numero1 = aleatorio(min, max);
            return;
        }

        numero1 = obtenerValorFijo(modo1, valores1, indice1);

        if(modo1 === "lista"){
            indice1++;
        }

        if(modo2 === "aleatorio"){

            const maxSustraendo = Math.min(rangoActual.max, numero1);
            const minSustraendo = Math.min(rangoActual.min, maxSustraendo);

            numero2 = aleatorio(minSustraendo, maxSustraendo);
            return;
        }

        numero2 = obtenerValorFijo(modo2, valores2, indice2);

        if(modo2 === "lista"){
            indice2++;
        }
    }

    function configVisible(){

        return document.documentElement.getAttribute("data-config") === "visible";
    }

    function aplicarConfig(visible){

        document.documentElement.setAttribute(
            "data-config",
            visible ? "visible" : "oculta"
        );

        btnConfigAvanzada.textContent = visible
            ? "Ocultar configuración avanzada"
            : "Configuración avanzada";

        btnConfigAvanzada.setAttribute(
            "aria-expanded",
            visible ? "true" : "false"
        );
    }

    function menuVisible(){

        return document.documentElement.getAttribute("data-menu") === "visible";
    }

    function aplicarMenu(visible){

        document.documentElement.setAttribute(
            "data-menu",
            visible ? "visible" : "oculta"
        );

        btnMenu.setAttribute("aria-expanded", visible ? "true" : "false");
        btnMenu.setAttribute("aria-label", visible ? "Cerrar menú" : "Abrir menú");

        if(visible){
            btnCerrarMenu.focus();
        }else if(estadisticaVisible()){
            aplicarEstadistica(false);
        }
    }

    function opcionesContarVisibles(){

        return document.documentElement.getAttribute("data-contar") === "visible";
    }

    function aplicarOpcionesContar(visible){

        document.documentElement.setAttribute(
            "data-contar",
            visible ? "visible" : "oculta"
        );

        btnContar.setAttribute("aria-expanded", visible ? "true" : "false");
    }

    function conteoAbierto(){

        return document.documentElement.getAttribute("data-conteo") === "visible";
    }

    function aplicarConteo(visible){

        document.documentElement.setAttribute(
            "data-conteo",
            visible ? "visible" : "oculta"
        );
    }

    function renderizarConteo(){

        secuenciaContar.textContent = valoresConteo.join(" - ");

        const ultimo = valoresConteo[valoresConteo.length - 1];

        ponerTexto(
            estadoContar,
            ultimo + pasoConteo > CONTEO_MAXIMO
                ? "¡Llegaste a " + ultimo + "! Pulsa Salir para terminar."
                : "Pulsa espacio para continuar hasta " + CONTEO_MAXIMO + "."
        );
    }

    function abrirConteo(paso){

        pasoConteo = paso;
        valoresConteo = [paso];

        ponerTexto(tituloContar, "Contar de " + paso + " en " + paso);
        renderizarConteo();

        aplicarMenu(false);
        aplicarOpcionesContar(false);
        aplicarConteo(true);

        ventanaContar.focus();
    }

    function cerrarConteo(){

        aplicarConteo(false);
        btnMenu.focus();
    }

    function avanzarConteo(){

        if(!conteoAbierto()){
            return;
        }

        const ultimo = valoresConteo[valoresConteo.length - 1];
        const siguiente = ultimo + pasoConteo;

        if(siguiente > CONTEO_MAXIMO){
            ponerTexto(
                estadoContar,
                "¡Ya llegaste a " + ultimo + "! No se pasa de " + CONTEO_MAXIMO + "."
            );
            return;
        }

        valoresConteo.push(siguiente);
        renderizarConteo();
    }

    function estadisticaVisible(){

        return document.documentElement.getAttribute("data-estadistica") === "visible";
    }

    function posicionarEstadistica(){

        const rect = btnEstadistica.getBoundingClientRect();
        const separacion = 8;
        const margen = 10;
        const ancho = panelEstadistica.offsetWidth;
        const alto = panelEstadistica.offsetHeight;

        let top = rect.bottom + separacion;

        if(top + alto > window.innerHeight - margen){
            top = Math.max(margen, rect.top - alto - separacion);
        }

        let left = Math.min(rect.left, window.innerWidth - ancho - margen);
        left = Math.max(margen, left);

        panelEstadistica.style.top = top + "px";
        panelEstadistica.style.left = left + "px";
    }

    function aplicarEstadistica(visible){

        document.documentElement.setAttribute(
            "data-estadistica",
            visible ? "visible" : "oculta"
        );

        btnEstadistica.setAttribute("aria-expanded", visible ? "true" : "false");

        if(visible){
            posicionarEstadistica();
        }
    }

    function mostrarAvisoInicio(texto){

        avisoInicio.textContent = texto;
        avisoInicio.className = "aviso-inicio incorrecto";
    }

    function mostrarInicio(enfocar){

        document.documentElement.setAttribute("data-vista", "inicio");

        aplicarMenu(false);
        aplicarEstadistica(false);
        aplicarOpcionesContar(false);

        if(enfocar){
            btnGenerar.focus();
        }
    }

    function mostrarSesion(){

        document.documentElement.setAttribute("data-vista", "sesion");

        aplicarMenu(false);
        aplicarEstadistica(false);
        aplicarOpcionesContar(false);
    }

    function actualizarEtiquetaSesion(){

        ponerTexto(etiquetaSesion, operacion === "suma" ? "Suma" : "Resta");
    }

    function prepararSesionUI(){

        bloqueEjercicio.hidden = false;
        btnComprobar.hidden = false;
        btnAyuda.hidden = false;
        ayudaVisual.hidden = false;
        cronometro.hidden = false;
        btnAbortar.hidden = false;
        btnVolver.hidden = true;

        mensaje.textContent = "";
        mensaje.className = "";
        progreso.textContent = "";

        actualizarEtiquetaSesion();
        reiniciarCronometro();
    }

    function volverAlInicio(enfocar){

        if(temporizador !== null){
            clearTimeout(temporizador);
            temporizador = null;
        }

        detenerCronometro();
        reiniciarCronometro();

        bloqueado = false;
        totalEjercicios = 0;
        ejerciciosResueltos = 0;
        aciertos = 0;

        mensaje.textContent = "";
        mensaje.className = "";
        progreso.textContent = "";

        mostrarInicio(enfocar);
    }

    function leerSesionesGuardadas(){

        try{
            const guardado = localStorage.getItem(CLAVE_SESIONES);

            if(!guardado){
                return [];
            }

            const datos = JSON.parse(guardado);

            if(!Array.isArray(datos)){
                return [];
            }

            return datos.filter(function(sesion){

                return sesion &&
                    Number.isInteger(sesion.ejercicios) &&
                    (sesion.operacion === "suma" || sesion.operacion === "resta") &&
                    (sesion.tiempo === null || typeof sesion.tiempo === "string");

            }).slice(0, MAX_SESIONES);
        }catch(e){
            return [];
        }
    }

    function guardarSesion(tiempo){

        sesiones.unshift({
            ejercicios: totalEjercicios,
            operacion: operacion,
            tiempo: tiempo
        });

        sesiones = sesiones.slice(0, MAX_SESIONES);

        try{
            localStorage.setItem(CLAVE_SESIONES, JSON.stringify(sesiones));
        }catch(e){}

        renderizarEstadisticas();
    }

    function renderizarEstadisticas(){

        listaEstadisticas.innerHTML = "";

        if(sesiones.length === 0){

            const vacio = document.createElement("li");
            vacio.className = "menu-vacio";
            vacio.textContent = "Aún no hay sesiones terminadas.";
            listaEstadisticas.appendChild(vacio);
            return;
        }

        sesiones.forEach(function(sesion){

            const item = document.createElement("li");
            item.textContent =
                (sesion.operacion === "suma" ? "Suma" : "Resta") +
                " · " + sesion.ejercicios + " ejercicios" +
                " · " + (sesion.tiempo
                    ? sesion.tiempo
                    : "Sin medir");

            listaEstadisticas.appendChild(item);
        });
    }

    function calcularResultado(a, b){
        return operacion === "suma" ? a + b : a - b;
    }

    function ponerTexto(elemento, texto){

        if(elemento){
            elemento.textContent = texto;
        }
    }

    function actualizarOperacion(nuevaOperacion){

        operacion = nuevaOperacion;

        ponerTexto(operador, operacion === "suma" ? "+" : "−");
        ponerTexto(titulo, operacion === "suma"
            ? "➕ Aprender a Sumar"
            : "➖ Aprender a Restar");
        ponerTexto(tituloGrupo1, "Primer número");
        ponerTexto(tituloGrupo2, operacion === "suma"
            ? "Segundo número"
            : "Número que se resta");

        if(btnOperacion){

            btnOperacion.textContent = operacion === "suma" ? "Suma" : "Resta";
            btnOperacion.title = "Cambiar a " + (operacion === "suma" ? "resta" : "suma");
            btnOperacion.setAttribute("aria-label", btnOperacion.title);
        }

        actualizarEtiquetaSesion();
        cargarCamposAvanzada();
    }

    function mostrarProgreso(){

        const porcentaje = ejerciciosResueltos === 0
            ? 0
            : Math.round((aciertos / ejerciciosResueltos) * 100);

        progreso.textContent =
            "Resueltos: " + ejerciciosResueltos + " / " + totalEjercicios +
            " · Aciertos: " + aciertos + " (" + porcentaje + "%)";
    }

    function formatearTiempo(milisegundos){

        const totalSegundos = Math.floor(milisegundos / 1000);
        const minutos = Math.floor(totalSegundos / 60);
        const segundos = totalSegundos % 60;

        return minutos + ":" + String(segundos).padStart(2, "0");
    }

    function actualizarCronometro(){

        const transcurrido = cronometroActivo
            ? Date.now() - tiempoInicio
            : 0;

        ponerTexto(
            cronometro,
            formatearTiempo(transcurrido)
        );
    }

    function detenerCronometro(){

        if(cronometroIntervalo !== null){
            clearInterval(cronometroIntervalo);
            cronometroIntervalo = null;
        }
    }

    function reiniciarCronometro(){

        detenerCronometro();
        cronometroActivo = false;
        tiempoInicio = 0;
        cronometro.className = "";
        actualizarCronometro();
    }

    function iniciarCronometro(){

        detenerCronometro();
        tiempoInicio = Date.now();
        cronometroActivo = true;
        cronometro.className = "";
        actualizarCronometro();
        cronometroIntervalo = setInterval(actualizarCronometro, 1000);
    }

    function generarEjercicio(){

        if(usarAvanzada){

            generarValoresAvanzada();

        }else{

            numero1 = aleatorio(rangoActual.min, rangoActual.max);
            numero2 = aleatorio(rangoActual.min, rangoActual.max);

            if(operacion === "resta" && numero1 < numero2){
                [numero1, numero2] = [numero2, numero1];
            }
        }

        n1.textContent = numero1;
        n2.textContent = numero2;

        crearPuntos(
            document.getElementById("grupo1"),
            numero1,
            "azul",
            tituloGrupo1.textContent
        );

        crearPuntos(
            document.getElementById("grupo2"),
            numero2,
            "rojo",
            tituloGrupo2.textContent
        );

        respuesta.value = "";
        mensaje.textContent = "";
        mensaje.className = "";

        respuesta.focus();
    }

    function finalizarSesion(){

        const milisegundosFinales = cronometroActivo
            ? Date.now() - tiempoInicio
            : 0;

        const tiempoFinal = cronometroActivo
            ? formatearTiempo(milisegundosFinales)
            : null;

        detenerCronometro();
        cronometroActivo = false;

        if(tiempoFinal === null){
            actualizarCronometro();
        }

        cronometro.hidden = true;

        guardarSesion(tiempoFinal);

        const porcentaje = totalEjercicios === 0
            ? 0
            : Math.round((aciertos / totalEjercicios) * 100);

        const promedio = tiempoFinal !== null && ejerciciosResueltos > 0
            ? formatearTiempo(
                Math.round(milisegundosFinales / ejerciciosResueltos)
            )
            : null;

        progreso.textContent =
            aciertos + " de " + totalEjercicios +
            " (" + porcentaje + "%)";

        if(promedio){

            progreso.appendChild(
                document.createTextNode(" · Promedio por operación: ")
            );

            const valorPromedio = document.createElement("span");
            valorPromedio.className = "tiempo-promedio";
            valorPromedio.textContent = promedio;
            progreso.appendChild(valorPromedio);
        }

        if(tiempoFinal){
            progreso.appendChild(
                document.createTextNode(" · " + tiempoFinal)
            );
        }

        mensaje.textContent = porcentaje >= 60
            ? "✅ ¡Buen trabajo!"
            : "Sigue practicando";

        mensaje.className = porcentaje >= 60
            ? "correcto"
            : "incorrecto";

        respuesta.value = "";

        bloqueEjercicio.hidden = true;
        btnComprobar.hidden = true;
        btnAyuda.hidden = true;
        ayudaVisual.hidden = true;
        btnAbortar.hidden = true;
        btnVolver.hidden = false;

        btnVolver.focus();
    }

    function avanzarSesion(){

        temporizador = null;

        if(ejerciciosResueltos >= totalEjercicios){
            finalizarSesion();
            return;
        }

        bloqueado = false;
        generarEjercicio();
    }

    function comenzarSesion(){

        avisoInicio.textContent = "";
        avisoInicio.className = "aviso-inicio";
        avisoAvanzada.textContent = "";
        avisoAvanzada.className = "";

        if(temporizador !== null){
            clearTimeout(temporizador);
            temporizador = null;
        }

        const cantidad = leerCantidad();

        if(cantidad === null){
            mostrarAvisoInicio("Escribe una cantidad válida");
            return;
        }

        const rango = leerRango();

        if(rango === null){
            mostrarAvisoInicio("Escribe números válidos");
            return;
        }

        if(usarAvanzada){

            guardarCamposAvanzada();

            const configuracion = leerConfiguracionAvanzada();

            if(configuracion.error){
                avisoAvanzada.textContent = configuracion.error;
                avisoAvanzada.className = "incorrecto";
                mostrarAvisoInicio(configuracion.error);
                return;
            }

            modo1 = configuracion.operando1.modo;
            valores1 = configuracion.operando1.valores;
            modo2 = configuracion.operando2.modo;
            valores2 = configuracion.operando2.valores;
        }

        rangoActual = rango;
        indice1 = 0;
        indice2 = 0;
        totalEjercicios = cantidad;
        ejerciciosResueltos = 0;
        aciertos = 0;
        bloqueado = false;

        aplicarConfig(false);
        mostrarSesion();
        prepararSesionUI();
        iniciarCronometro();
        generarEjercicio();
        mostrarProgreso();

        if(rango.fueraDeRango){

            mensaje.textContent =
                "Los números deben estar entre " +
                VALOR_MINIMO + " y " + VALOR_MAXIMO;

            mensaje.className = "incorrecto";
        }
    }

    function comprobar(){

        if(bloqueado){
            return;
        }

        if(totalEjercicios === 0 || ejerciciosResueltos >= totalEjercicios){
            return;
        }

        const texto = respuesta.value.trim();
        const valor = Number(texto);

        if(texto === "" || !Number.isInteger(valor)){

            mensaje.textContent = "Escribe una respuesta";
            mensaje.className = "incorrecto";

            return;
        }

        bloqueado = true;
        ejerciciosResueltos++;

        const resultado = calcularResultado(numero1, numero2);

        if(valor === resultado){

            aciertos++;
            mensaje.textContent = "✅ ¡Correcto!";
            mensaje.className = "correcto";

        }else{

            mensaje.textContent = "❌ La respuesta era " + resultado;

            mensaje.className = "incorrecto";
        }

        mostrarProgreso();

        temporizador = setTimeout(avanzarSesion, 1200);
    }

    function esTemaOscuro(){

        return document.documentElement.getAttribute("data-theme") === "dark";
    }

    function aplicarTema(tema){

        document.documentElement.setAttribute("data-theme", tema);

        btnTema.textContent =
            tema === "dark" ? "Modo claro" : "Modo oscuro";

        try{
            localStorage.setItem("tema", tema);
        }catch(e){}
    }

    function ayudaVisible(){

        return document.documentElement.getAttribute("data-ayuda") === "visible";
    }

    function actualizarBotonAyuda(visible){

        btnAyuda.textContent = visible
            ? "Ocultar ayuda visual"
            : "Mostrar ayuda visual";
    }

    function aplicarAyuda(visible){

        document.documentElement.setAttribute(
            "data-ayuda",
            visible ? "visible" : "oculta"
        );

        actualizarBotonAyuda(visible);
    }

    function guardarAyuda(visible){

        try{
            localStorage.setItem("ayuda", visible ? "visible" : "oculta");
        }catch(e){}
    }

    btnGenerar.addEventListener("click", function(){
        comenzarSesion();
    });

    btnComprobar.addEventListener("click", comprobar);

    btnAbortar.addEventListener("click", function(){
        volverAlInicio(true);
    });

    btnVolver.addEventListener("click", function(){
        volverAlInicio(true);
    });

    btnMenu.addEventListener("click", function(){
        aplicarMenu(!menuVisible());
    });

    btnCerrarMenu.addEventListener("click", function(){
        aplicarMenu(false);
        btnMenu.focus();
    });

    fondoMenu.addEventListener("click", function(){
        aplicarMenu(false);
        btnMenu.focus();
    });

    btnEstadistica.addEventListener("click", function(){
        aplicarEstadistica(!estadisticaVisible());
    });

    btnContar.addEventListener("click", function(){
        aplicarOpcionesContar(!opcionesContarVisibles());
    });

    botonesOpcionContar.forEach(function(boton){
        boton.addEventListener("click", function(){
            abrirConteo(Number(boton.getAttribute("data-paso")));
        });
    });

    fondoConteo.addEventListener("click", cerrarConteo);
    btnContarSalir.addEventListener("click", cerrarConteo);
    btnContarSiguiente.addEventListener("click", avanzarConteo);

    document.addEventListener("keydown", function(e){

        if(conteoAbierto()){

            if(e.key === "Escape"){
                e.preventDefault();
                cerrarConteo();
                return;
            }

            if(e.key === "Tab"){
                const botones = [btnContarSiguiente, btnContarSalir];
                const indice = botones.indexOf(document.activeElement);

                if(e.shiftKey){
                    if(indice <= 0){
                        e.preventDefault();
                        btnContarSalir.focus();
                    }
                }else if(indice === -1 || indice === botones.length - 1){
                    e.preventDefault();
                    btnContarSiguiente.focus();
                }

                return;
            }

            if(e.key === " " || e.code === "Space" || e.key === "Spacebar"){
                const enBoton = e.target && e.target.closest && e.target.closest("button");

                if(enBoton){
                    return;
                }

                e.preventDefault();
                avanzarConteo();
            }

            return;
        }

        if(e.key === "Escape" && estadisticaVisible()){
            aplicarEstadistica(false);
            btnEstadistica.focus();
            return;
        }

        if(e.key === "Escape" && menuVisible()){
            aplicarMenu(false);
            btnMenu.focus();
        }
    });

    document.addEventListener("click", function(e){

        if(!estadisticaVisible()){
            return;
        }

        if(panelEstadistica.contains(e.target) ||
           btnEstadistica.contains(e.target)){
            return;
        }

        aplicarEstadistica(false);
    });

    window.addEventListener("resize", function(){

        if(estadisticaVisible()){
            posicionarEstadistica();
        }
    });

    respuesta.addEventListener("keydown", function(e){

        if(e.key === "Enter"){
            e.preventDefault();
            comprobar();
        }
    });

    if(btnOperacion){

        btnOperacion.addEventListener("click", function(){

            guardarCamposAvanzada();
            actualizarOperacion(operacion === "suma" ? "resta" : "suma");
            aplicarMenu(false);
        });
    }

    btnTema.addEventListener("click", function(){

        aplicarTema(esTemaOscuro() ? "light" : "dark");
    });

    btnAyuda.addEventListener("click", function(){

        aplicarAyuda(!ayudaVisible());
        guardarAyuda(ayudaVisible());
    });

    btnConfigAvanzada.addEventListener("click", function(){

        aplicarConfig(!configVisible());
    });

    chkAvanzada.addEventListener("change", function(){

        usarAvanzada = chkAvanzada.checked;
        avisoInicio.textContent = "";
        avisoInicio.className = "aviso-inicio";
        avisoAvanzada.textContent = "";
        avisoAvanzada.className = "";
    });

    aplicarAvanzada.addEventListener("click", function(){

        usarAvanzada = true;
        chkAvanzada.checked = true;
        guardarCamposAvanzada();
        avisoInicio.textContent = "";
        avisoInicio.className = "aviso-inicio";
        avisoAvanzada.textContent = "";
        avisoAvanzada.className = "";
    });

    modo1Select.addEventListener("change", function(){

        guardarCamposAvanzada();
        actualizarCampoValor(
            modo1Select.value, valor1Input, etiquetaValor1
        );
    });

    modo2Select.addEventListener("change", function(){

        guardarCamposAvanzada();
        actualizarCampoValor(
            modo2Select.value, valor2Input, etiquetaValor2
        );
    });

    valor1Input.addEventListener("change", function(){

        guardarCamposAvanzada();
    });

    valor2Input.addEventListener("change", function(){

        guardarCamposAvanzada();
    });

    sesiones = leerSesionesGuardadas();
    renderizarEstadisticas();
    aplicarMenu(false);
    aplicarEstadistica(false);
    aplicarOpcionesContar(false);
    aplicarConteo(false);

    actualizarOperacion("suma");
    btnTema.textContent = esTemaOscuro() ? "Modo claro" : "Modo oscuro";
    actualizarBotonAyuda(ayudaVisible());
    aplicarConfig(false);
    chkAvanzada.checked = usarAvanzada;
    mostrarInicio(false);

})();
