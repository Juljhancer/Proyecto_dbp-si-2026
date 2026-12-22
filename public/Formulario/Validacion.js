var formulario = document.getElementById("Formulario");
var campos = document.querySelectorAll(".label");
var nombre = campos[0];
var edad = campos[1];
var dias = campos[2];
var entrenador = document.getElementById("Entrenador");
var checks = document.querySelectorAll("input[type='checkbox']");
var lista = document.getElementById("lista");
var mensaje = document.getElementById("mensaje");
var idEditando = null;

formulario.addEventListener("submit", function (event) {
    event.preventDefault();
    if (nombre.value.trim().length < 3) {
        alert("El nombre debe tener al menos 3 caracteres");
        return;
    }
    if (edad.value < 18 || edad.value > 65) {
        alert("La edad debe estar entre 18 y 65 años");
        return;
    }
    if (dias.value < 1 || dias.value > 7) {
        alert("Los dias de entreno deben estar entre 1 y 7");
        return;
    }
    if (!Array.from(checks).some(x => x.checked)) {
        alert("Debe seleccionar al menos un grupo de musculos");
        return;
    }
    if (entrenador.value == "0") {
        alert("Debe seleccionar un entrenador");
        return;
    }
    guardar();
});

async function pedir(url, opciones) {
    const res = await fetch(url, opciones);
    const datos = await res.json();
    if (!res.ok) throw new Error(datos.error);
    return datos;
}

function mostrarError(e) {
    mensaje.textContent = e instanceof TypeError ? "No hay conexión con el servidor" : e.message;
}

function boton(texto, accion) {
    const b = document.createElement("button");
    b.textContent = texto;
    b.onclick = accion;
    return b;
}

async function listar() {
    try {
        const clientes = await pedir("/api/clientes");
        lista.innerHTML = "";
        clientes.forEach(function (c) {
            const li = document.createElement("li");
            li.textContent = c.id + ". " + c.nombre + " (" + c.edad + " años) ";
            li.append(boton("Editar", () => editar(c)), boton("Eliminar", () => eliminar(c.id)));
            lista.append(li);
        });
    } catch (e) { mostrarError(e); }
}

function editar(c) {
    formulario.reset();
    idEditando = c.id;
    nombre.value = c.nombre;
    edad.value = c.edad;
    dias.value = c.dias;
    entrenador.value = c.entrenador;
    checks.forEach(x => x.checked = c.musculos.includes(x.value));
}

async function guardar() {
    const cliente = {
        nombre: nombre.value.trim(),
        edad: Number(edad.value),
        dias: Number(dias.value),
        musculos: Array.from(checks).filter(x => x.checked).map(x => x.value),
        entrenador: Number(entrenador.value)
    };
    try {
        await pedir(idEditando ? "/api/clientes/" + idEditando : "/api/clientes", {
            method: idEditando ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(cliente)
        });
        formulario.reset();
        mensaje.textContent = "Cliente guardado";
        listar();
    } catch (e) { mostrarError(e); }
}

async function eliminar(id) {
    try {
        await pedir("/api/clientes/" + id, { method: "DELETE" });
        mensaje.textContent = "Cliente eliminado";
        listar();
    } catch (e) { mostrarError(e); }
}

formulario.addEventListener("reset", () => idEditando = null);
listar();