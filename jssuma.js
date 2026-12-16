(function(){
    "use strict";

    const CLAVE_TEMA = "sumaHerib:tema";
    const CLAVE_AYUDA = "sumaHerib:ayuda";
    const CLAVE_CONFIG = "sumaHerib:configAvanzada";
    const CLAVE_USAR_AVANZADA = "sumaHerib:usarAvanzada";
    const CLAVE_SESIONES = "sumaHerib:sesiones";
    const CLAVE_JUGADOR = "sumaHerib:jugador";
    const CLAVE_JUGADORES = "sumaHerib:jugadores";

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
    let sesionContrarreloj = false;
    let ultimoAvisoReloj = null;
    let filtroEstadisticas = "contrarreloj";
    let nombresConocidos = [];
    let jugadorActual = "";
    let jugadorSesion = "";
    let filtroJugadorManual = false;
    let tablaNumero = 2;
    let tablaIndice = 0;
    let tablaValores = [];
    const TABLA_MAXIMA = 10;

    let configuracionesAvanzadas = {
        suma: {
            operando1: { modo: "fijo", valor: "8" },
            operando2: { modo: "lista", valor: "3, 4, 2" }
        },
        resta: {
            operando1: { modo: "fijo", valor: "9" },
            operando2: { modo: "lista", valor: "1, 2, 5" }
        },
        multiplicacion: {
            operando1: { modo: "aleatorio", valor: "2" },
            operando2: { modo: "lista", valor: "2, 3, 4, 5" }
        },
        division: {
            operando1: { modo: "aleatorio", valor: "12" },
            operando2: { modo: "fijo", valor: "2" }
        }
    };

    function migrarClave(claveAntigua, claveNueva){

        try{
            if(localStorage.getItem(claveNueva) !== null){
                localStorage.removeItem(claveAntigua);
                return;
            }

            const valor = localStorage.getItem(claveAntigua);

            if(valor !== null){
                localStorage.setItem(claveNueva, valor);
                localStorage.removeItem(claveAntigua);
            }
        }catch(e){}
    }

    migrarClave("tema", CLAVE_TEMA);
    migrarClave("ayuda", CLAVE_AYUDA);
    migrarClave("configAvanzada", CLAVE_CONFIG);
    migrarClave("sesiones", CLAVE_SESIONES);

    try{
        usarAvanzada = localStorage.getItem(CLAVE_USAR_AVANZADA) === "true";
    }catch(e){}

    try{
        const guardadoAvanzado = localStorage.getItem(CLAVE_CONFIG);

        if(guardadoAvanzado){
            const datos = JSON.parse(guardadoAvanzado);

            if(datos && typeof datos === "object"){
                configuracionesAvanzadas = {
                    suma: leerConfiguracionOperacion(
                        datos.suma,
                        configuracionesAvanzadas.suma
                    ),
                    resta: leerConfiguracionOperacion(
                        datos.resta,
                        configuracionesAvanzadas.resta
                    ),
                    multiplicacion: leerConfiguracionOperacion(
                        datos.multiplicacion,
                        configuracionesAvanzadas.multiplicacion
                    ),
                    division: leerConfiguracionOperacion(
                        datos.division,
                        configuracionesAvanzadas.division
                    )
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
    const anuncioReloj = document.getElementById("anuncioReloj");
    const titulo = document.getElementById("titulo");
    const tituloGrupo1 = document.getElementById("tituloGrupo1");
    const tituloGrupo2 = document.getElementById("tituloGrupo2");
    const btnOperacion = document.getElementById("btnOperacion");
    const signoOperacion = document.getElementById("signoOperacion");
    const btnMenu = document.getElementById("btnMenu");
    const btnCerrarMenu = document.getElementById("btnCerrarMenu");
    const menuLateral = document.getElementById("menuLateral");
    const fondoMenu = document.getElementById("fondoMenu");
    const btnEstadistica = document.getElementById("btnEstadistica");
    const panelEstadistica = document.getElementById("panelEstadistica");
    const listaEstadisticas = document.getElementById("listaEstadisticas");
    const listaContrarreloj = document.getElementById("listaContrarreloj");
    const seccionContrarreloj = document.getElementById("seccionContrarreloj");
    const seccionNormales = document.getElementById("seccionNormales");
    const btnVerContrarreloj = document.getElementById("btnVerContrarreloj");
    const btnVerNormales = document.getElementById("btnVerNormales");
    const filtroJugador = document.getElementById("filtroJugador");
    const resumenEstadisticas = document.getElementById("resumenEstadisticas");
    const btnBorrarHistorial = document.getElementById("btnBorrarHistorial");
    const btnTema = document.getElementById("btnTema");
    const btnAyuda = document.getElementById("btnAyuda");
    const btnGenerar = document.getElementById("btnGenerar");
    const btnContraReloj = document.getElementById("btnContraReloj");
    const nombreJugador = document.getElementById("nombreJugador");
    const chkAyudaInicio = document.getElementById("chkAyudaInicio");
    const jugadoresConocidos = document.getElementById("jugadoresConocidos");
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
    const fondoOpcionesContar = document.getElementById("fondoOpcionesContar");
    const ventanaOpcionesContar = document.getElementById("ventanaOpcionesContar");
    const btnOpcionesContarSalir = document.getElementById("btnOpcionesContarSalir");
    const botonesOpcionContar = document.querySelectorAll(".btn-opcion-contar");
    const fondoConteo = document.getElementById("fondoConteo");
    const ventanaContar = document.getElementById("ventanaContar");
    const tituloContar = document.getElementById("tituloContar");
    const secuenciaContar = document.getElementById("secuenciaContar");
    const anuncioContar = document.getElementById("anuncioContar");
    const estadoContar = document.getElementById("estadoContar");
    const btnContarSiguiente = document.getElementById("btnContarSiguiente");
    const btnContarSalir = document.getElementById("btnContarSalir");
    const btnTabla = document.getElementById("btnTabla");
    const seleccionTabla = document.getElementById("seleccionTabla");
    const numeroTabla = document.getElementById("numeroTabla");
    const btnMostrarTabla = document.getElementById("btnMostrarTabla");
    const avisoTabla = document.getElementById("avisoTabla");
    const fondoTabla = document.getElementById("fondoTabla");
    const ventanaTabla = document.getElementById("ventanaTabla");
    const tituloTabla = document.getElementById("tituloTabla");
    const resultadoTabla = document.getElementById("resultadoTabla");
    const secuenciaTabla = document.getElementById("secuenciaTabla");
    const anuncioTabla = document.getElementById("anuncioTabla");
    const estadoTabla = document.getElementById("estadoTabla");
    const btnTablaSiguiente = document.getElementById("btnTablaSiguiente");
    const btnTablaSalir = document.getElementById("btnTablaSalir");
    const btnTablaSalirResultado = document.getElementById("btnTablaSalirResultado");

    const VALOR_MINIMO = 0;
    const VALOR_MAXIMO = 100;
    const CANTIDAD_MINIMA = 1;
    const CANTIDAD_MAXIMA = 100;
    const MAX_SESIONES = 30;
    const CONTEO_MAXIMO = 100;
    const DURACION_CONTRARRELOJ = 60000;
    const NOMBRE_MAXIMO = 20;
    const MAX_JUGADORES = 30;
    const VALOR_SIN_NOMBRE = "__sin_nombre__";

    function leerEntero(id){

        const texto = document.getElementById(id).value.trim();

        if(texto === ""){
            return null;
        }

        if(!/^[+-]?\d+$/.test(texto)){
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

    function esOperacionValida(valor){
        return valor === "suma" || valor === "resta" ||
            valor === "multiplicacion" || valor === "division";
    }

    function nombreOperacion(valor){
        const nombres = {
            suma: "Suma",
            resta: "Resta",
            multiplicacion: "Multiplicación",
            division: "División"
        };

        return nombres[valor] || "Suma";
    }

    function simboloOperacion(valor){
        const simbolos = {
            suma: "+",
            resta: "−",
            multiplicacion: "×",
            division: "÷"
        };

        return simbolos[valor] || "+";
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

    function leerConfiguracionOperacion(datos, valoresPorDefecto){
        const base = valoresPorDefecto || {
            operando1: { modo: "aleatorio", valor: "1" },
            operando2: { modo: "aleatorio", valor: "1" }
        };

        return {
            operando1: leerGuardado(
                datos && datos.operando1,
                base.operando1.modo,
                base.operando1.valor
            ),
            operando2: leerGuardado(
                datos && datos.operando2,
                base.operando2.modo,
                base.operando2.valor
            )
        };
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
                CLAVE_CONFIG,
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

        const etiquetas = {
            suma: ["Primer sumando", "Segundo sumando"],
            resta: ["Minuendo", "Sustraendo"],
            multiplicacion: ["Primer factor", "Segundo factor"],
            division: ["Dividendo", "Divisor"]
        };

        const textos = etiquetas[operacion] || etiquetas.suma;

        ponerTexto(tituloOperando1, textos[0]);
        ponerTexto(tituloOperando2, textos[1]);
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

            if(!/^[+-]?\d+$/.test(partes[i])){
                return null;
            }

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

    function esDivisionExacta(dividendo, divisor){
        return divisor !== 0 && dividendo % divisor === 0;
    }

    function hayDivisionExactaEnRango(dividendo, min, max){
        const inicio = Math.max(min, 1);
        const fin = dividendo === 0 ? max : Math.min(max, Math.abs(dividendo));

        for(let divisor = inicio; divisor <= fin; divisor++){
            if(esDivisionExacta(dividendo, divisor)){
                return true;
            }
        }

        return false;
    }

    function hayDivisionExactaEntreRangos(minDividendo, maxDividendo, minDivisor, maxDivisor){
        const inicioDivisor = Math.max(minDivisor, 1);
        const finDivisor = maxDivisor;

        if(inicioDivisor > finDivisor){
            return false;
        }

        for(let divisor = inicioDivisor; divisor <= finDivisor; divisor++){
            const minimoMultiplo = Math.ceil(Math.max(minDividendo, divisor) / divisor) * divisor;

            if(minimoMultiplo <= maxDividendo){
                return true;
            }
        }

        return false;
    }

    function leerConfiguracionAvanzada(cantidad){

        const nombres = {
            suma: ["el primer sumando", "el segundo sumando"],
            resta: ["el minuendo", "el sustraendo"],
            multiplicacion: ["el primer factor", "el segundo factor"],
            division: ["el dividendo", "el divisor"]
        };

        const partes = nombres[operacion] || nombres.suma;

        const operando1 = leerOperando(modo1Select, valor1Input, partes[0]);

        if(operando1.error){
            return operando1;
        }

        const operando2 = leerOperando(modo2Select, valor2Input, partes[1]);

        if(operando2.error){
            return operando2;
        }

        if(operacion === "resta" &&
           operando1.modo !== "aleatorio" &&
           operando2.modo !== "aleatorio"){

            const repeticiones = Number.isInteger(cantidad) && cantidad > 0
                ? cantidad
                : calcularCicloAvanzado(operando1, operando2);

            for(let i = 0; i < repeticiones; i++){

                const minuendo = obtenerValorFijo(
                    operando1.modo, operando1.valores, i
                );
                const sustraendo = obtenerValorFijo(
                    operando2.modo, operando2.valores, i
                );

                if(sustraendo > minuendo){
                    return {
                        error: "El sustraendo no puede ser mayor que el minuendo"
                    };
                }
            }
        }

        if(operacion === "division"){

            if(operando2.modo !== "aleatorio" &&
               operando2.valores.some(function(valor){
                   return valor === 0;
               })){
                return { error: "El divisor no puede ser 0" };
            }

            if(operando1.modo !== "aleatorio" &&
               operando2.modo !== "aleatorio"){

                const repeticiones = Number.isInteger(cantidad) && cantidad > 0
                    ? cantidad
                    : calcularCicloAvanzado(operando1, operando2);

                for(let i = 0; i < repeticiones; i++){

                    const dividendo = obtenerValorFijo(
                        operando1.modo, operando1.valores, i
                    );
                    const divisor = obtenerValorFijo(
                        operando2.modo, operando2.valores, i
                    );

                    if(!esDivisionExacta(dividendo, divisor)){
                        return {
                            error: "La división debe ser exacta (sin decimales)"
                        };
                    }
                }
            }

            if(operando1.modo === "aleatorio" &&
               operando2.modo !== "aleatorio"){

                const rango = leerRango();
                const min = rango ? rango.min : VALOR_MINIMO;
                const max = rango ? rango.max : VALOR_MAXIMO;

                const imposible = operando2.valores.some(function(divisor){

                    const maxMultiplo = Math.floor(max / Math.abs(divisor));
                    const minMultiplo = Math.ceil(min / Math.abs(divisor));

                    return minMultiplo > maxMultiplo;
                });

                if(imposible){
                    return {
                        error: "No hay divisiones exactas con ese rango y ese divisor. Ajusta el rango o la configuración."
                    };
                }
            }

            if(operando1.modo !== "aleatorio" &&
               operando2.modo === "aleatorio"){

                const rango = leerRango();
                const min = rango ? rango.min : VALOR_MINIMO;
                const max = rango ? rango.max : VALOR_MAXIMO;

                const imposible = operando1.valores.some(function(dividendo){
                    return !hayDivisionExactaEnRango(dividendo, min, max);
                });

                if(imposible){
                    return {
                        error: "No hay divisiones exactas para ese dividendo dentro del rango. Ajusta el rango o la configuración."
                    };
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

    function maximoComunDivisor(a, b){

        while(b !== 0){
            const resto = a % b;
            a = b;
            b = resto;
        }

        return a;
    }

    function calcularCicloAvanzado(operando1, operando2){

        const largo1 = operando1.modo === "lista"
            ? operando1.valores.length
            : 1;
        const largo2 = operando2.modo === "lista"
            ? operando2.valores.length
            : 1;

        return (largo1 / maximoComunDivisor(largo1, largo2)) * largo2;
    }

    function generarValoresAvanzada(){

        if(operacion === "suma" || operacion === "multiplicacion"){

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

        if(operacion === "resta"){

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

            return;
        }

        if(modo1 === "aleatorio" && modo2 === "aleatorio"){

            const pares = [];

            for(let divisor = Math.max(rangoActual.min, 1); divisor <= rangoActual.max; divisor++){

                for(let dividendo = rangoActual.min; dividendo <= rangoActual.max; dividendo++){

                    if(esDivisionExacta(dividendo, divisor)){
                        pares.push([dividendo, divisor]);
                    }
                }
            }

            if(pares.length === 0){
                numero1 = 0;
                numero2 = 1;
                return;
            }

            const elegido = pares[aleatorio(0, pares.length - 1)];
            numero1 = elegido[0];
            numero2 = elegido[1];
            return;
        }

        if(modo1 === "aleatorio"){

            numero2 = obtenerValorFijo(modo2, valores2, indice2);

            if(modo2 === "lista"){
                indice2++;
            }

            if(numero2 === 0){
                numero1 = 0;
                numero2 = 1;
                return;
            }

            const maxMultiplo = Math.floor(rangoActual.max / Math.abs(numero2));
            const minMultiplo = Math.ceil(rangoActual.min / Math.abs(numero2));

            if(minMultiplo > maxMultiplo){
                numero1 = numero2 * aleatorio(rangoActual.min, rangoActual.max);
                return;
            }

            numero1 = numero2 * aleatorio(minMultiplo, maxMultiplo);
            return;
        }

        numero1 = obtenerValorFijo(modo1, valores1, indice1);

        if(modo1 === "lista"){
            indice1++;
        }

        if(modo2 === "aleatorio"){

            const divisores = [];

            for(let candidato = Math.max(rangoActual.min, 1); candidato <= rangoActual.max; candidato++){
                if(esDivisionExacta(numero1, candidato)){
                    divisores.push(candidato);
                }
            }

            if(divisores.length === 0){
                const pares = [];

                for(let divisor = Math.max(rangoActual.min, 1); divisor <= rangoActual.max; divisor++){
                    for(let dividendo = rangoActual.min; dividendo <= rangoActual.max; dividendo++){
                        if(esDivisionExacta(dividendo, divisor)){
                            pares.push([dividendo, divisor]);
                        }
                    }
                }

                if(pares.length === 0){
                    numero1 = 0;
                    numero2 = 1;
                }else{
                    const elegido = pares[aleatorio(0, pares.length - 1)];
                    numero1 = elegido[0];
                    numero2 = elegido[1];
                }
            }else{
                numero2 = divisores[aleatorio(0, divisores.length - 1)];
            }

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

        const focoDentro =
            menuLateral.contains(document.activeElement) ||
            panelEstadistica.contains(document.activeElement);

        document.documentElement.setAttribute(
            "data-menu",
            visible ? "visible" : "oculta"
        );

        btnMenu.setAttribute("aria-expanded", visible ? "true" : "false");
        btnMenu.setAttribute("aria-label", visible ? "Cerrar menú" : "Abrir menú");

        if(visible){
            menuLateral.inert = false;
            btnCerrarMenu.focus();
            return;
        }

        menuLateral.inert = true;

        if(opcionesContarVisibles()){
            aplicarOpcionesContar(false);
        }

        if(estadisticaVisible()){
            aplicarEstadistica(false);
        }

        if(focoDentro){
            btnMenu.focus();
        }
    }

    function opcionesContarVisibles(){

        return document.documentElement.getAttribute("data-opciones-contar") === "visible";
    }

    function aplicarOpcionesContar(visible){

        document.documentElement.setAttribute(
            "data-opciones-contar",
            visible ? "visible" : "oculta"
        );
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
        const termino = ultimo + pasoConteo > CONTEO_MAXIMO;

        ponerTexto(
            estadoContar,
            termino
                ? "¡Llegaste a " + ultimo + "! Pulsa Salir para terminar."
                : "Pulsa espacio para continuar hasta " + CONTEO_MAXIMO + "."
        );

        ponerTexto(
            anuncioContar,
            termino
                ? "Último número: " + ultimo + ". Pulsa Salir para terminar."
                : "Último número: " + ultimo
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
            ponerTexto(
                anuncioContar,
                "Ya llegaste a " + ultimo + ". No se pasa de " + CONTEO_MAXIMO + "."
            );
            return;
        }

        valoresConteo.push(siguiente);
        renderizarConteo();
    }

    function tablaAbierta(){

        return document.documentElement.getAttribute("data-tabla-modal") === "visible";
    }

    function tomarFocoModalTabla(){

        if(resultadoTabla.hidden){
            numeroTabla.focus();
        }else{
            ventanaTabla.focus();
        }
    }

    function aplicarTabla(visible){

        document.documentElement.setAttribute(
            "data-tabla-modal",
            visible ? "visible" : "oculta"
        );
    }

    function renderizarTabla(){

        while(secuenciaTabla.firstChild){
            secuenciaTabla.removeChild(secuenciaTabla.firstChild);
        }

        for(let i = 0; i < TABLA_MAXIMA; i++){

            const linea = document.createElement("div");
            linea.className = "linea-tabla" + (i < tablaIndice ? "" : " pendiente");

            linea.appendChild(document.createTextNode(
                tablaNumero + " × " + (i + 1) + (i < tablaIndice
                    ? " = " + tablaValores[i]
                    : " = ?")
            ));

            secuenciaTabla.appendChild(linea);
        }

        const termino = tablaIndice >= TABLA_MAXIMA;

        ponerTexto(
            estadoTabla,
            termino
                ? "Tabla completa. Pulsa Salir para terminar."
                : "Pulsa espacio para mostrar el siguiente resultado."
        );

        ponerTexto(
            anuncioTabla,
            termino
                ? "Tabla completada."
                : "Resultado " + tablaIndice + " de " + TABLA_MAXIMA + "."
        );
    }

    function abrirTabla(){

        seleccionTabla.hidden = false;
        resultadoTabla.hidden = true;
        avisoTabla.textContent = "";
        avisoTabla.className = "aviso-tabla";
        numeroTabla.value = "2";

        ponerTexto(tituloTabla, "Tabla de multiplicar");

        aplicarMenu(false);
        aplicarTabla(true);

        tomarFocoModalTabla();
    }

    function mostrarTabla(){

        const texto = numeroTabla.value.trim();

        if(!/^\d+$/.test(texto)){
            ponerTexto(avisoTabla, "Escribe un numero entero entre 1 y 12.");
            avisoTabla.className = "aviso-tabla incorrecto";
            numeroTabla.focus();
            return;
        }

        const numero = Number(texto);

        if(numero < 1 || numero > 12){
            ponerTexto(avisoTabla, "Escribe un numero entre 1 y 12.");
            avisoTabla.className = "aviso-tabla incorrecto";
            numeroTabla.focus();
            return;
        }

        tablaNumero = numero;
        tablaIndice = 0;
        tablaValores = [];

        for(let i = 1; i <= TABLA_MAXIMA; i++){
            tablaValores.push(tablaNumero * i);
        }

        seleccionTabla.hidden = true;
        resultadoTabla.hidden = false;

        ponerTexto(tituloTabla, "Tabla del " + tablaNumero);
        renderizarTabla();

        tomarFocoModalTabla();
    }

    function cerrarTabla(){

        aplicarTabla(false);
        btnMenu.focus();
    }

    function avanzarTabla(){

        if(!tablaAbierta() || resultadoTabla.hidden || tablaIndice >= TABLA_MAXIMA){
            return;
        }

        tablaIndice++;
        renderizarTabla();
    }

    function estadisticaVisible(){

        return document.documentElement.getAttribute("data-estadistica") === "visible";
    }

    function aplicarFiltroEstadisticas(filtro){

        filtroEstadisticas = filtro === "normales" ? "normales" : "contrarreloj";

        const verContrarreloj = filtroEstadisticas === "contrarreloj";

        seccionContrarreloj.hidden = !verContrarreloj;
        seccionNormales.hidden = verContrarreloj;

        btnVerContrarreloj.setAttribute(
            "aria-pressed",
            verContrarreloj ? "true" : "false"
        );
        btnVerNormales.setAttribute(
            "aria-pressed",
            verContrarreloj ? "false" : "true"
        );

        renderizarEstadisticas();
    }

    function aplicarEstadistica(visible){

        document.documentElement.setAttribute(
            "data-estadistica",
            visible ? "visible" : "oculta"
        );

        btnEstadistica.setAttribute("aria-expanded", visible ? "true" : "false");

        if(visible){
            guardarJugadorActual();
            renderizarEstadisticas();
            panelEstadistica.focus();
        }else if(panelEstadistica.contains(document.activeElement)){
            btnEstadistica.focus();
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
        aplicarTabla(false);

        if(enfocar){
            btnGenerar.focus();
        }
    }

    function mostrarSesion(){

        document.documentElement.setAttribute("data-vista", "sesion");

        aplicarMenu(false);
        aplicarEstadistica(false);
        aplicarOpcionesContar(false);
        aplicarTabla(false);
    }

    function actualizarEtiquetaSesion(){

        ponerTexto(
            etiquetaSesion,
            nombreOperacion(operacion) +
            (sesionContrarreloj ? " · Contra reloj" : "")
        );
    }

    function prepararSesionUI(){

        bloqueEjercicio.hidden = false;
        btnComprobar.hidden = sesionContrarreloj;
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
        sesionContrarreloj = false;

        mensaje.textContent = "";
        mensaje.className = "";
        progreso.textContent = "";

        mostrarInicio(enfocar);
    }

    function normalizarNombre(texto){

        if(typeof texto !== "string"){
            return "";
        }

        return texto.trim().replace(/\s+/g, " ").slice(0, NOMBRE_MAXIMO);
    }

    function claveNombre(nombre){

        const limpio = normalizarNombre(nombre).toLowerCase();

        if(typeof limpio.normalize !== "function"){
            return limpio;
        }

        return limpio
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }

    function leerJugadorGuardado(){

        try{
            return normalizarNombre(
                localStorage.getItem(CLAVE_JUGADOR) || ""
            );
        }catch(e){
            return "";
        }
    }

    function leerNombresGuardados(){

        try{
            const datos = JSON.parse(
                localStorage.getItem(CLAVE_JUGADORES) || "[]"
            );

            if(!Array.isArray(datos)){
                return [];
            }

            const vistos = {};
            const nombres = [];

            datos.forEach(function(nombre){

                const limpio = normalizarNombre(nombre);
                const clave = claveNombre(limpio);

                if(!limpio || vistos[clave]){
                    return;
                }

                vistos[clave] = true;
                nombres.push(limpio);
            });

            return nombres;
        }catch(e){
            return [];
        }
    }

    function guardarNombresConocidos(){

        try{
            localStorage.setItem(
                CLAVE_JUGADORES,
                JSON.stringify(nombresConocidos)
            );
        }catch(e){}
    }

    function registrarNombre(nombre){

        const limpio = normalizarNombre(nombre);

        if(!limpio){
            return;
        }

        const clave = claveNombre(limpio);
        const existe = nombresConocidos.some(function(conocido){
            return claveNombre(conocido) === clave;
        });

        if(!existe){

            nombresConocidos.push(limpio);

            nombresConocidos.sort(function(a, b){
                return a.localeCompare(b, "es");
            });

            if(nombresConocidos.length > MAX_JUGADORES){
                nombresConocidos = nombresConocidos.slice(-MAX_JUGADORES);
            }

            guardarNombresConocidos();
        }
    }

    function actualizarDatalist(){

        jugadoresConocidos.innerHTML = "";

        nombresConocidos.forEach(function(nombre){

            const opcion = document.createElement("option");
            opcion.value = nombre;
            jugadoresConocidos.appendChild(opcion);
        });
    }

    function nombresDisponibles(){

        const vistos = {};
        const lista = [];

        function agregar(nombre){

            const limpio = normalizarNombre(nombre);
            const clave = claveNombre(limpio);

            if(!limpio || vistos[clave]){
                return;
            }

            vistos[clave] = true;
            lista.push(limpio);
        }

        nombresConocidos.forEach(agregar);
        agregar(jugadorActual);

        sesiones.forEach(function(sesion){
            agregar(sesion.jugador);
        });

        lista.sort(function(a, b){
            return a.localeCompare(b, "es");
        });

        return lista;
    }

    function actualizarFiltroJugadores(preferirJugadorActual){

        const seleccionPrevia = filtroJugador.value;
        const disponibles = nombresDisponibles();
        const haySinNombre = sesiones.some(function(sesion){
            return normalizarNombre(sesion.jugador) === "";
        });

        filtroJugador.innerHTML = "";

        const todos = document.createElement("option");
        todos.value = "";
        todos.textContent = "Todos";
        filtroJugador.appendChild(todos);

        disponibles.forEach(function(nombre){

            const opcion = document.createElement("option");
            opcion.value = nombre;
            opcion.textContent = nombre;
            filtroJugador.appendChild(opcion);
        });

        if(haySinNombre){

            const sinNombre = document.createElement("option");
            sinNombre.value = VALOR_SIN_NOMBRE;
            sinNombre.textContent = "Sin nombre";
            filtroJugador.appendChild(sinNombre);
        }

        function buscar(nombre){

            const clave = claveNombre(nombre);

            return disponibles.filter(function(disponible){
                return claveNombre(disponible) === clave;
            })[0] || "";
        }

        let seleccion = "";

        if((preferirJugadorActual || !filtroJugadorManual) && jugadorActual){
            seleccion = buscar(jugadorActual);
        }else if(seleccionPrevia === VALOR_SIN_NOMBRE && haySinNombre){
            seleccion = VALOR_SIN_NOMBRE;
        }else if(seleccionPrevia !== ""){
            seleccion = buscar(seleccionPrevia);
        }

        filtroJugador.value = seleccion;
    }

    function guardarJugadorActual(){

        const limpio = normalizarNombre(nombreJugador.value);

        nombreJugador.value = limpio;
        jugadorActual = limpio;

        try{
            if(limpio){
                localStorage.setItem(CLAVE_JUGADOR, limpio);
            }else{
                localStorage.removeItem(CLAVE_JUGADOR);
            }
        }catch(e){}

        registrarNombre(limpio);
        actualizarDatalist();
        actualizarFiltroJugadores(false);
    }

    function sesionCoincideJugador(sesion, filtro){

        if(filtro === ""){
            return true;
        }

        const nombre = normalizarNombre(sesion.jugador);

        if(filtro === VALOR_SIN_NOMBRE){
            return nombre === "";
        }

        return claveNombre(nombre) === claveNombre(filtro);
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

                if(!sesion || typeof sesion !== "object"){
                    return false;
                }

                if(!Number.isInteger(sesion.ejercicios) || sesion.ejercicios < 0){
                    return false;
                }

                if(!esOperacionValida(sesion.operacion)){
                    return false;
                }

                if(sesion.modo !== undefined && sesion.modo !== "contrarreloj"){
                    return false;
                }

                if(sesion.jugador !== undefined &&
                   typeof sesion.jugador !== "string"){
                    return false;
                }

                if(sesion.aciertos !== undefined &&
                   (!Number.isInteger(sesion.aciertos) || sesion.aciertos < 0)){
                    return false;
                }

                if(sesion.milisegundos !== undefined &&
                   sesion.milisegundos !== null &&
                   (!Number.isInteger(sesion.milisegundos) || sesion.milisegundos < 0)){
                    return false;
                }

                if(sesion.tiempo !== undefined &&
                   sesion.tiempo !== null &&
                   typeof sesion.tiempo !== "string"){
                    return false;
                }

                return true;

            }).slice(0, MAX_SESIONES);
        }catch(e){
            return [];
        }
    }

    function guardarSesion(milisegundos){

        const sesion = {
            ejercicios: sesionContrarreloj ? ejerciciosResueltos : totalEjercicios,
            aciertos: aciertos,
            operacion: operacion,
            milisegundos: milisegundos
        };

        if(sesionContrarreloj){
            sesion.modo = "contrarreloj";
        }

        if(jugadorSesion){
            sesion.jugador = jugadorSesion;
        }

        sesiones.unshift(sesion);

        sesiones = sesiones.slice(0, MAX_SESIONES);

        try{
            localStorage.setItem(CLAVE_SESIONES, JSON.stringify(sesiones));
        }catch(e){}

        registrarNombre(jugadorSesion);
        actualizarDatalist();
        actualizarFiltroJugadores(false);
        renderizarEstadisticas();
    }

    function crearItemEstadistica(sesion){

        const total = sesion.ejercicios;
        const esContrarreloj = sesion.modo === "contrarreloj";
        const aciertosSesion = Number.isInteger(sesion.aciertos)
            ? sesion.aciertos
            : null;
        const milisegundos = Number.isInteger(sesion.milisegundos)
            ? sesion.milisegundos
            : null;

        const tiempoTexto = milisegundos !== null
            ? formatearTiempo(milisegundos)
            : (sesion.tiempo ? sesion.tiempo : "Sin medir");

        const promedioTexto = (milisegundos !== null && total > 0)
            ? formatearPromedio(milisegundos / total)
            : null;

        const simbolo = simboloOperacion(sesion.operacion);
        let texto = " · " + total + " ejer.";

        const nombre = normalizarNombre(sesion.jugador);

        if(!esContrarreloj && aciertosSesion !== null){

            const porcentaje = total === 0
                ? 0
                : Math.min(100, Math.round((aciertosSesion / total) * 100));

            texto += " · " + porcentaje + "%";
        }

        if(nombre){
            texto += " · " + nombre;
        }

        const item = document.createElement("li");
        const simboloElemento = document.createElement("span");
        simboloElemento.className = "simbolo-estadistica";
        simboloElemento.textContent = simbolo;
        item.appendChild(simboloElemento);
        item.appendChild(document.createTextNode(texto));

        if(promedioTexto){
            item.appendChild(document.createTextNode(" · "));
            const promedio = document.createElement("span");
            promedio.className = "tiempo-promedio";
            promedio.textContent = promedioTexto;
            promedio.title = "Tiempo promedio por operación";
            item.appendChild(promedio);
        }

        if(!esContrarreloj){
            item.appendChild(document.createTextNode(" · " + tiempoTexto));
        }

        return item;
    }

    function renderizarListaEstadisticas(lista, sesionesLista, textoVacio){

        lista.innerHTML = "";

        if(sesionesLista.length === 0){

            const vacio = document.createElement("li");
            vacio.className = "menu-vacio";
            vacio.textContent = textoVacio;
            lista.appendChild(vacio);
            return;
        }

        sesionesLista.forEach(function(sesion){
            lista.appendChild(crearItemEstadistica(sesion));
        });
    }

    function renderizarResumen(lista, ocultarAciertos){

        if(lista.length === 0){
            resumenEstadisticas.textContent = "";
            return;
        }

        let ejerciciosTotal = 0;
        let aciertosTotal = 0;
        let ejerciciosConAciertos = 0;

        lista.forEach(function(sesion){

            ejerciciosTotal += sesion.ejercicios;

            if(Number.isInteger(sesion.aciertos)){
                aciertosTotal += sesion.aciertos;
                ejerciciosConAciertos += sesion.ejercicios;
            }
        });

        let texto =
            lista.length + (lista.length === 1 ? " sesión" : " sesiones") +
            " · " + ejerciciosTotal + " ejer.";

        if(!ocultarAciertos && ejerciciosConAciertos > 0){

            const porcentaje = Math.min(
                100,
                Math.round((aciertosTotal / ejerciciosConAciertos) * 100)
            );

            texto += " · " + porcentaje + "%";
        }

        resumenEstadisticas.textContent = texto;
    }

    function renderizarEstadisticas(){

        btnBorrarHistorial.disabled = sesiones.length === 0;

        const filtro = filtroJugador.value;

        const sesionesFiltradas = sesiones.filter(function(sesion){
            return sesionCoincideJugador(sesion, filtro);
        });

        const sesionesContrarreloj = sesionesFiltradas.filter(function(sesion){
            return sesion.modo === "contrarreloj";
        });

        const sesionesNormales = sesionesFiltradas.filter(function(sesion){
            return sesion.modo !== "contrarreloj";
        });

        renderizarListaEstadisticas(
            listaContrarreloj,
            sesionesContrarreloj,
            "Sin sesiones contra reloj."
        );

        renderizarListaEstadisticas(
            listaEstadisticas,
            sesionesNormales,
            "Sin sesiones normales."
        );

        renderizarResumen(
            filtroEstadisticas === "contrarreloj"
                ? sesionesContrarreloj
                : sesionesNormales,
            filtroEstadisticas === "contrarreloj"
        );
    }

    function calcularResultado(a, b){

        if(operacion === "suma"){
            return a + b;
        }

        if(operacion === "resta"){
            return a - b;
        }

        if(operacion === "multiplicacion"){
            return a * b;
        }

        return b === 0 ? 0 : a / b;
    }

    function ponerTexto(elemento, texto){

        if(elemento){
            elemento.textContent = texto;
        }
    }

    function obtenerEnfocables(contenedor){

        const nodos = contenedor.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );

        return Array.prototype.filter.call(nodos, function(nodo){

            return !nodo.disabled && nodo.offsetWidth > 0 && nodo.offsetHeight > 0;
        });
    }

    function siguienteOperacion(valor){

        const orden = ["suma", "resta", "multiplicacion", "division"];
        const indice = orden.indexOf(valor);
        const siguiente = indice === -1 ? 0 : (indice + 1) % orden.length;

        return orden[siguiente];
    }

    function actualizarOperacion(nuevaOperacion){

        operacion = esOperacionValida(nuevaOperacion) ? nuevaOperacion : "suma";

        const titulos = {
            suma: "➕ Aprender a Sumar",
            resta: "➖ Aprender a Restar",
            multiplicacion: "✖️ Aprender a Multiplicar",
            division: "➗ Aprender a Dividir"
        };

        const etiquetasGrupo2 = {
            suma: "Segundo número",
            resta: "Número que se resta",
            multiplicacion: "Segundo número",
            division: "Número que divide"
        };

        ponerTexto(operador, simboloOperacion(operacion));
        ponerTexto(signoOperacion, simboloOperacion(operacion));
        ponerTexto(titulo, titulos[operacion] || titulos.suma);
        ponerTexto(tituloGrupo1, "Primer número");
        ponerTexto(tituloGrupo2, etiquetasGrupo2[operacion] || "Segundo número");

        if(btnOperacion){

            const siguiente = siguienteOperacion(operacion);

            btnOperacion.textContent = nombreOperacion(operacion);
            btnOperacion.title = "Cambiar a " + nombreOperacion(siguiente).toLowerCase();
            btnOperacion.setAttribute("aria-label", btnOperacion.title);
        }

        actualizarEtiquetaSesion();
        cargarCamposAvanzada();
    }

    function mostrarProgreso(){

        const porcentaje = ejerciciosResueltos === 0
            ? 0
            : Math.round((aciertos / ejerciciosResueltos) * 100);

        if(sesionContrarreloj){

            progreso.textContent =
                "Aciertos: " + aciertos +
                " · Operaciones: " + ejerciciosResueltos +
                " (" + porcentaje + "%)";
            return;
        }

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

    function formatearPromedio(milisegundos){

        return (milisegundos / 1000).toFixed(1) + " s";
    }

    function actualizarCronometro(){

        if(!cronometroActivo){
            ponerTexto(cronometro, formatearTiempo(0));
            return;
        }

        const transcurrido = performance.now() - tiempoInicio;

        if(sesionContrarreloj){

            const restante = Math.max(0, DURACION_CONTRARRELOJ - transcurrido);
            const segundosRestantes = Math.ceil(restante / 1000);

            ponerTexto(
                cronometro,
                formatearTiempo(segundosRestantes * 1000)
            );

            if(segundosRestantes !== ultimoAvisoReloj &&
               (segundosRestantes === 30 || segundosRestantes === 10 ||
                (segundosRestantes <= 5 && segundosRestantes > 0))){

                ultimoAvisoReloj = segundosRestantes;
                ponerTexto(
                    anuncioReloj,
                    segundosRestantes === 1
                        ? "Queda 1 segundo"
                        : "Quedan " + segundosRestantes + " segundos"
                );
            }

            if(restante <= 0){
                finalizarSesion();
            }

            return;
        }

        ponerTexto(cronometro, formatearTiempo(transcurrido));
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
        ultimoAvisoReloj = null;
        ponerTexto(anuncioReloj, "");
        actualizarCronometro();
    }

    function iniciarCronometro(){

        detenerCronometro();
        tiempoInicio = performance.now();
        cronometroActivo = true;
        ultimoAvisoReloj = null;
        ponerTexto(anuncioReloj, "");
        actualizarCronometro();
        cronometroIntervalo = setInterval(
            actualizarCronometro,
            sesionContrarreloj ? 250 : 1000
        );
    }

    function generarEjercicio(){

        if(usarAvanzada){

            generarValoresAvanzada();

        }else{

            if(operacion === "division"){

                const pares = [];

                for(let divisor = Math.max(rangoActual.min, 1); divisor <= rangoActual.max; divisor++){

                    for(let dividendo = rangoActual.min; dividendo <= rangoActual.max; dividendo++){

                        if(esDivisionExacta(dividendo, divisor)){
                            pares.push([dividendo, divisor]);
                        }
                    }
                }

                if(pares.length === 0){
                    numero1 = 0;
                    numero2 = 1;
                }else{
                    const elegido = pares[aleatorio(0, pares.length - 1)];
                    numero1 = elegido[0];
                    numero2 = elegido[1];
                }

            }else{

                numero1 = aleatorio(rangoActual.min, rangoActual.max);
                numero2 = aleatorio(rangoActual.min, rangoActual.max);

                if(operacion === "resta" && numero1 < numero2){
                    [numero1, numero2] = [numero2, numero1];
                }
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

        if(!cronometroActivo){
            return;
        }

        if(temporizador !== null){
            clearTimeout(temporizador);
            temporizador = null;
        }

        const transcurrido = performance.now() - tiempoInicio;
        const milisegundosFinales = sesionContrarreloj
            ? DURACION_CONTRARRELOJ
            : transcurrido;
        const tiempoFinal = formatearTiempo(milisegundosFinales);

        detenerCronometro();
        cronometroActivo = false;
        cronometro.hidden = true;

        guardarSesion(Math.round(milisegundosFinales));

        const base = sesionContrarreloj
            ? ejerciciosResueltos
            : totalEjercicios;
        const porcentaje = base === 0
            ? 0
            : Math.round((aciertos / base) * 100);

        const promedio = ejerciciosResueltos > 0
            ? formatearPromedio(milisegundosFinales / ejerciciosResueltos)
            : null;

        progreso.textContent = sesionContrarreloj
            ? "Aciertos: " + aciertos + " · Operaciones: " + base +
              " (" + porcentaje + "%)"
            : aciertos + " de " + base +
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
                document.createTextNode(" · Tiempo total: " + tiempoFinal)
            );
        }

        if(sesionContrarreloj){

            mensaje.textContent = porcentaje >= 60
                ? "⏰ ¡Tiempo! ¡Buen trabajo!"
                : "⏰ ¡Tiempo! Sigue practicando";

        }else{

            mensaje.textContent = porcentaje >= 60
                ? "✅ ¡Buen trabajo!"
                : "Sigue practicando";
        }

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

        if(!cronometroActivo){
            return;
        }

        if(!sesionContrarreloj && ejerciciosResueltos >= totalEjercicios){
            finalizarSesion();
            return;
        }

        bloqueado = false;
        generarEjercicio();
    }

    function comenzarSesion(esContraReloj){

        const contrarreloj = esContraReloj === true;

        avisoInicio.textContent = "";
        avisoInicio.className = "aviso-inicio";
        avisoAvanzada.textContent = "";
        avisoAvanzada.className = "";

        if(temporizador !== null){
            clearTimeout(temporizador);
            temporizador = null;
        }

        guardarJugadorActual();
        jugadorSesion = jugadorActual;

        let cantidad = null;

        if(!contrarreloj){

            const cantidadEscrita = leerEntero("cantidad");
            cantidad = leerCantidad();

            if(cantidad === null){
                mostrarAvisoInicio("Escribe una cantidad válida");
                return;
            }

            if(cantidadEscrita !== cantidad){
                mostrarAvisoInicio(
                    "La cantidad debe estar entre " + CANTIDAD_MINIMA + " y " +
                    CANTIDAD_MAXIMA + ". Se ajustó a " + cantidad + "."
                );
                return;
            }
        }

        const rango = leerRango();

        if(rango === null){
            mostrarAvisoInicio("Escribe números válidos");
            return;
        }

        if(rango.fueraDeRango){
            mostrarAvisoInicio(
                "El rango debe estar entre " + VALOR_MINIMO + " y " +
                VALOR_MAXIMO + ". Se ajustó a " + rango.min + "–" + rango.max +
                ". Vuelve a pulsar " +
                (contrarreloj ? "Contra reloj" : "Nueva sesión") + "."
            );
            return;
        }

        if(usarAvanzada){

            const configuracion = leerConfiguracionAvanzada(
                contrarreloj ? null : cantidad
            );

            if(configuracion.error){
                aplicarConfig(true);
                avisoAvanzada.textContent = configuracion.error;
                avisoAvanzada.className = "incorrecto";
                avisoInicio.textContent = "";
                avisoInicio.className = "aviso-inicio";
                return;
            }

            guardarCamposAvanzada();

            modo1 = configuracion.operando1.modo;
            valores1 = configuracion.operando1.valores;
            modo2 = configuracion.operando2.modo;
            valores2 = configuracion.operando2.valores;

            if(operacion === "division" && (modo1 === "aleatorio" || modo2 === "aleatorio")){

                let hayDivisiones = true;

                if(modo1 === "aleatorio" && modo2 === "aleatorio"){
                    hayDivisiones = hayDivisionExactaEntreRangos(
                        rango.min, rango.max, rango.min, rango.max
                    );
                }else if(modo1 === "aleatorio"){
                    hayDivisiones = valores2.some(function(divisor){
                        return divisor !== 0;
                    });
                }else if(modo2 === "aleatorio"){
                    hayDivisiones = valores1.every(function(dividendo){
                        return hayDivisionExactaEnRango(
                            dividendo, rango.min, rango.max
                        );
                    });
                }

                if(!hayDivisiones){
                    aplicarConfig(true);
                    avisoAvanzada.textContent =
                        "No hay divisiones exactas con ese rango. Ajusta el rango o la configuración.";
                    avisoAvanzada.className = "incorrecto";
                    avisoInicio.textContent = "";
                    avisoInicio.className = "aviso-inicio";
                    return;
                }
            }
        }else if(operacion === "division"){

            if(!hayDivisionExactaEntreRangos(rango.min, rango.max, rango.min, rango.max)){
                mostrarAvisoInicio(
                    "No hay divisiones exactas en ese rango. Ajusta mínimo/máximo (ej. incluye un divisor distinto de 0)."
                );
                return;
            }
        }

        rangoActual = rango;
        indice1 = 0;
        indice2 = 0;
        sesionContrarreloj = contrarreloj;
        totalEjercicios = contrarreloj ? 0 : cantidad;
        ejerciciosResueltos = 0;
        aciertos = 0;
        bloqueado = false;

        aplicarConfig(false);
        mostrarSesion();
        prepararSesionUI();
        iniciarCronometro();
        generarEjercicio();
        mostrarProgreso();
    }

    function comprobar(){

        if(bloqueado){
            return;
        }

        if(!cronometroActivo){
            return;
        }

        if(sesionContrarreloj &&
           performance.now() - tiempoInicio >= DURACION_CONTRARRELOJ){

            finalizarSesion();
            return;
        }

        if(!sesionContrarreloj &&
           (totalEjercicios === 0 || ejerciciosResueltos >= totalEjercicios)){
            return;
        }

        const texto = respuesta.value.trim();

        if(texto === ""){
            mensaje.textContent = "Escribe una respuesta";
            mensaje.className = "incorrecto";
            return;
        }

        if(!/^[+-]?\d+$/.test(texto)){
            mensaje.textContent = "Escribe un número entero";
            mensaje.className = "incorrecto";
            return;
        }

        const valor = Number(texto);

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

        if(sesionContrarreloj && valor === resultado){
            avanzarSesion();
            return;
        }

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
            localStorage.setItem(CLAVE_TEMA, tema);
        }catch(e){}
    }

    function ayudaVisible(){

        return document.documentElement.getAttribute("data-ayuda") === "visible";
    }

    function actualizarBotonAyuda(visible){

        btnAyuda.textContent = visible
            ? "Ocultar ayuda visual"
            : "Mostrar ayuda visual";

        chkAyudaInicio.checked = visible;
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
            localStorage.setItem(CLAVE_AYUDA, visible ? "visible" : "oculta");
        }catch(e){}
    }

    function guardarUsarAvanzada(){

        try{
            localStorage.setItem(
                CLAVE_USAR_AVANZADA,
                usarAvanzada ? "true" : "false"
            );
        }catch(e){}
    }

    btnGenerar.addEventListener("click", function(){
        comenzarSesion(false);
    });

    btnContraReloj.addEventListener("click", function(){
        comenzarSesion(true);
    });

    btnComprobar.addEventListener("click", comprobar);

    btnAbortar.addEventListener("click", function(){

        if(!window.confirm("¿Abortar la sesión? No se guardará el progreso.")){
            return;
        }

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

    btnVerContrarreloj.addEventListener("click", function(){
        aplicarFiltroEstadisticas("contrarreloj");
    });

    btnVerNormales.addEventListener("click", function(){
        aplicarFiltroEstadisticas("normales");
    });

    filtroJugador.addEventListener("change", function(){
        filtroJugadorManual = true;
        renderizarEstadisticas();
    });

    nombreJugador.addEventListener("change", function(){
        guardarJugadorActual();
        renderizarEstadisticas();
    });

    btnBorrarHistorial.addEventListener("click", function(){

        if(sesiones.length === 0){
            return;
        }

        if(!window.confirm("¿Borrar todo el historial de sesiones?")){
            return;
        }

        sesiones = [];

        try{
            localStorage.removeItem(CLAVE_SESIONES);
            localStorage.removeItem("sesiones");
        }catch(e){}

        actualizarFiltroJugadores(false);
        renderizarEstadisticas();

        if(menuVisible()){
            btnCerrarMenu.focus();
        }else if(estadisticaVisible()){
            panelEstadistica.focus();
        }
    });

    btnContar.addEventListener("click", function(){
        aplicarOpcionesContar(true);
        ventanaOpcionesContar.focus();
    });

    fondoOpcionesContar.addEventListener("click", function(){
        aplicarOpcionesContar(false);
    });

    btnOpcionesContarSalir.addEventListener("click", function(){
        aplicarOpcionesContar(false);
        btnMenu.focus();
    });

    botonesOpcionContar.forEach(function(boton){
        boton.addEventListener("click", function(){
            abrirConteo(Number(boton.getAttribute("data-paso")));
        });
    });

    fondoConteo.addEventListener("click", cerrarConteo);
    btnContarSalir.addEventListener("click", cerrarConteo);
    btnContarSiguiente.addEventListener("click", avanzarConteo);

    btnTabla.addEventListener("click", abrirTabla);

    btnMostrarTabla.addEventListener("click", mostrarTabla);

    numeroTabla.addEventListener("keydown", function(e){

        if(e.key === "Enter"){
            e.preventDefault();
            mostrarTabla();
        }
    });

    fondoTabla.addEventListener("click", cerrarTabla);
    btnTablaSalir.addEventListener("click", cerrarTabla);
    btnTablaSalirResultado.addEventListener("click", cerrarTabla);
    btnTablaSiguiente.addEventListener("click", avanzarTabla);

    document.addEventListener("keydown", function(e){

        if(tablaAbierta()){

            if(!resultadoTabla.hidden && numeroTabla !== document.activeElement &&
               (e.key === " " || e.code === "Space" || e.key === "Spacebar") &&
               !e.target.closest("button")){
                e.preventDefault();
                avanzarTabla();
                return;
            }

            if(e.key === "Escape"){
                e.preventDefault();
                cerrarTabla();
                return;
            }

            if(e.key === "Tab"){
                const enfocables = obtenerEnfocables(ventanaTabla);

                if(enfocables.length === 0){
                    return;
                }

                const primero = enfocables[0];
                const ultimo = enfocables[enfocables.length - 1];

                if(e.shiftKey){
                    if(document.activeElement === primero || !ventanaTabla.contains(document.activeElement)){
                        e.preventDefault();
                        ultimo.focus();
                    }
                }else if(document.activeElement === ultimo || !ventanaTabla.contains(document.activeElement)){
                    e.preventDefault();
                    primero.focus();
                }

                return;
            }


            return;
        }

        if(opcionesContarVisibles()){

            if(e.key === "Escape"){
                e.preventDefault();
                aplicarOpcionesContar(false);
                btnMenu.focus();
                return;
            }

            if(e.key === "Tab"){
                const botones = Array.prototype.slice.call(
                    ventanaOpcionesContar.querySelectorAll("button")
                );
                const indice = botones.indexOf(document.activeElement);

                if(e.shiftKey && indice <= 0){
                    e.preventDefault();
                    botones[botones.length - 1].focus();
                }else if(!e.shiftKey && indice === botones.length - 1){
                    e.preventDefault();
                    botones[0].focus();
                }

                return;
            }

            return;
        }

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

        if(menuVisible() &&
           e.key === "Tab" &&
           menuLateral.contains(document.activeElement)){

            const enfocables = obtenerEnfocables(menuLateral);

            if(enfocables.length === 0){
                return;
            }

            const primero = enfocables[0];
            const ultimo = enfocables[enfocables.length - 1];

            if(e.shiftKey && document.activeElement === primero){
                e.preventDefault();
                ultimo.focus();
            }else if(!e.shiftKey && document.activeElement === ultimo){
                e.preventDefault();
                primero.focus();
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

    respuesta.addEventListener("keydown", function(e){

        if(e.key === "Enter"){
            e.preventDefault();
            comprobar();
        }
    });

    respuesta.addEventListener("input", function(){

        if(!sesionContrarreloj || bloqueado || !cronometroActivo){
            return;
        }

        const texto = respuesta.value.trim();

        if(!/^\d+$/.test(texto)){
            return;
        }

        if(Number(texto) === calcularResultado(numero1, numero2)){
            comprobar();
        }
    });

    if(btnOperacion){

        btnOperacion.addEventListener("click", function(){

            guardarCamposAvanzada();
            actualizarOperacion(siguienteOperacion(operacion));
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

    chkAyudaInicio.addEventListener("change", function(){

        aplicarAyuda(chkAyudaInicio.checked);
        guardarAyuda(chkAyudaInicio.checked);
    });

    btnConfigAvanzada.addEventListener("click", function(){

        aplicarConfig(!configVisible());
    });

    chkAvanzada.addEventListener("change", function(){

        usarAvanzada = chkAvanzada.checked;
        guardarUsarAvanzada();
        avisoInicio.textContent = "";
        avisoInicio.className = "aviso-inicio";
        avisoAvanzada.textContent = "";
        avisoAvanzada.className = "";
    });

    aplicarAvanzada.addEventListener("click", function(){

        const cantidad = leerCantidad();
        const configuracion = leerConfiguracionAvanzada(cantidad);

        if(configuracion.error){
            avisoAvanzada.textContent = configuracion.error;
            avisoAvanzada.className = "incorrecto";
            return;
        }

        usarAvanzada = true;
        chkAvanzada.checked = true;
        guardarUsarAvanzada();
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

    jugadorActual = leerJugadorGuardado();
    nombresConocidos = leerNombresGuardados();

    if(jugadorActual){
        registrarNombre(jugadorActual);
    }

    nombreJugador.value = jugadorActual;
    actualizarDatalist();
    actualizarFiltroJugadores(true);
    aplicarFiltroEstadisticas(filtroEstadisticas);
    aplicarMenu(false);
    aplicarEstadistica(false);
    aplicarOpcionesContar(false);
    aplicarConteo(false);
    aplicarTabla(false);

    actualizarOperacion("suma");
    btnTema.textContent = esTemaOscuro() ? "Modo claro" : "Modo oscuro";
    actualizarBotonAyuda(ayudaVisible());
    aplicarConfig(false);
    chkAvanzada.checked = usarAvanzada;
    mostrarInicio(false);

})();
