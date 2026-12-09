// TODO ESCRIBIR ESCRIBIR PUNTO Y COMA (;) AL FINAL DE CADA LÍNEA DE CÓDIGO CUANDO SEA NECESARIO

let metasWeb = [];
let rutaActual = "/metas";

const filtro = document.querySelector(".filtro-button");

const ruta = localStorage.getItem("rutaActual");
if (ruta !== null) {
    rutaActual = ruta;
}

function revisarMetas() {
    const miCajaCounter = document.querySelector(".contador");
    const miCajaListas = document.getElementById("lista");

    const counterTodo = document.createElement("p");
    const counterCheck = document.createElement("p");
    const counterPending = document.createElement("p");
    const counterCheckArray = metasWeb.filter((meta) => meta.completada);
    const counterPendingArray = metasWeb.filter((meta) => !meta.completada);

    miCajaListas.replaceChildren();
    miCajaCounter.replaceChildren();

    counterTodo.textContent = `Total de metas: ${metasWeb.length}`;
    counterCheck.textContent = `Metas Completadas: ${counterCheckArray.length}`;
    counterPending.textContent = `Metas Pendientes: ${counterPendingArray.length}`;

    miCajaCounter.appendChild(counterTodo);
    miCajaCounter.appendChild(counterCheck);
    miCajaCounter.appendChild(counterPending);

    metasWeb.forEach((i) => {
        const li = document.createElement("li");
        const buttonDelete = document.createElement("button");
        const buttonEdit = document.createElement("button");
        const buttons = document.createElement("div");
        const text = document.createElement("span");

        buttons.classList.add("meta-buttons");

        text.classList.add("meta-textGoal");

        buttonDelete.textContent = "x";
        buttonDelete.classList.add("meta-buttonDelete");
        buttonDelete.dataset.id = i.id; //Se escribe el id en el botón
        buttonDelete.title = "Eliminar";
        buttonDelete.setAttribute("aria-label", "Eliminar meta");

        buttonEdit.textContent = "\u270F";
        buttonEdit.classList.add("meta-buttonEdit");
        buttonEdit.dataset.id = i.id;
        buttonEdit.title = "Editar";
        buttonEdit.setAttribute("aria-label", "Editar meta");

        text.textContent = i.nombre;
        li.classList.add("meta");
        li.setAttribute("tabindex", "0");
        li.dataset.id = i.id;

        li.appendChild(text);
        buttons.appendChild(buttonEdit);
        buttons.appendChild(buttonDelete);
        li.appendChild(buttons);

        li.classList.add(`meta-prioridad-${i.prioridad}`);
        if (i.completada) {
            li.classList.add("is-completada");
        }
        miCajaListas.appendChild(li);
    })
}

function cargarMetas(ruta = rutaActual) {
    fetch(ruta)
        .then(r => r.json()) //Método de la promesa (.then()): Cuando llegue, llama esta función con el resultado
        .then(datos => {
            metasWeb = datos;
            revisarMetas();
        });
}

function pintarFiltro() {
    if (rutaActual === "/metas") {
        filtro.textContent = "Inactivo";
    }
    else {
        filtro.textContent = "Activo";
    }
}

function agregarMeta() {

    const select = document.getElementById("selectPrioridad");
    const prioridad = Number(select.value);

    const input = document.getElementById("inputMeta");
    const texto = input.value;
    if (texto.trim() === "") return;

    fetch("/metas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nombre: texto, prioridad }) }).then(() => cargarMetas())

    input.value = "";
    select.value = "1";
}

function teclaPresionada(evento) {
    if (evento.key === "Enter") agregarMeta();
}

function vaciarMetas() {
    if (metasWeb.length === 0) {
        textDialogEmpty.textContent = "No hay ninguna meta";
        dialogoVacio.showModal();
    }
    else {
        dialogoEliminar.dataset.modo = "borrarTodasMetas";
        dialogoEliminar.returnValue = "cancelar";
        textDialogEliminar.textContent = "¿Quieres borrar todas las metas?";
        dialogoEliminar.showModal();
    }
}

function borrarMeta(id) {
    const meta = metasWeb.find((m) => m.id === id);
    if (!meta) return;
    dialogoEliminar.dataset.id = id;
    dialogoEliminar.dataset.modo = "borrarMeta";
    dialogoEliminar.returnValue = "cancelar";
    textDialogEliminar.textContent = `¿Quieres borrar la meta "${meta.nombre}"?`;
    dialogoEliminar.showModal();
}

function alternarCompletada(id) {
    const meta = metasWeb.find((m) => m.id === id);
    if (!meta) return;
    fetch(`/metas/${id}`, { method: "PATCH" }).then(() => cargarMetas())
}

function editarMeta(id) {
    const meta = metasWeb.find((m) => m.id === id);

    if (!meta) return; //Cortafuegos por si no hay meta
    inputEditarMeta.value = meta.nombre;
    dialogoEditarMetaSelect.value = meta.prioridad
    dialogoEditar.dataset.id = id;
    dialogoEditar.returnValue = "cancelar";
    dialogoEditar.showModal();
}

function borrarCompletadas() {
    const metas = metasWeb.filter((m) => m.completada);
    if (metas.length === 0) {
        textDialogEmpty.textContent = "No hay metas completadas";
        dialogoVacio.showModal();
    }
    else {
        dialogoEliminar.dataset.modo = "borrarCompletadas";
        dialogoEliminar.returnValue = "cancelar";
        textDialogEliminar.textContent = `¿Quieres borrar las ${metas.length} metas completadas?`;
        dialogoEliminar.showModal();
    }
}

const buttonAdd = document.getElementById("btnAdd");
buttonAdd.addEventListener("click", agregarMeta);

const buttonDeleteAll = document.getElementById("btnDeleteAll");
buttonDeleteAll.addEventListener("click", vaciarMetas);

const buttonBorrarCompletadas = document.getElementById("btnBorrarCompletadas");
buttonBorrarCompletadas.addEventListener("click", borrarCompletadas);

const pressEnter = document.getElementById("inputMeta");
pressEnter.addEventListener("keydown", teclaPresionada);

const miCaja = document.getElementById("lista");
miCaja.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" || evento.key === " ") {
        const li = evento.target.closest("li");
        if (li) {
            evento.preventDefault();
            alternarCompletada(Number(li.dataset.id));
        }
    }
});

miCaja.addEventListener("click", (evento) => {
    const botonBorrar = evento.target.closest(".meta-buttonDelete");
    const botonEditar = evento.target.closest(".meta-buttonEdit");
    const li = evento.target.closest("li");
    if (botonBorrar) {
        const id = Number(botonBorrar.dataset.id);
        borrarMeta(id);
        return;
    }
    if (botonEditar) {
        const id = Number(botonEditar.dataset.id);
        editarMeta(id);
        return;
    }
    if (li) {
        alternarCompletada(Number(li.dataset.id));
    }
    else return;
})

const dialogoVacio = document.getElementById("dialogoVacio");
const textDialogEmpty = document.getElementById("textoDialogoVacio");

const dialogoEditar = document.getElementById("dialogoEditarMeta");
const inputEditarMeta = document.getElementById("inputEditarMeta");
const dialogoEditarMetaSelect = document.querySelector(".dialogoEditarMeta-select");
dialogoEditar.addEventListener("close", () => {
    const textoDialog = inputEditarMeta.value;
    const opcionSelect = dialogoEditarMetaSelect.value;
    if (dialogoEditar.returnValue === "guardar") {
        if (textoDialog.trim() !== "") {
            const id = Number(dialogoEditar.dataset.id);
            const meta = metasWeb.find((m) => m.id === id);
            if (!meta) return;
            meta.nombre = textoDialog;
            meta.prioridad = opcionSelect;
            fetch(`/metas/${id}`, { method: "PUT", body: JSON.stringify({ nombre: textoDialog, prioridad: opcionSelect }) }).then(() => cargarMetas())
        }
    }
})

const dialogoEliminar = document.getElementById("dialogoEliminar");
const textDialogEliminar = document.getElementById("textoDialogoEliminar");
dialogoEliminar.addEventListener("close", () => {
    if (dialogoEliminar.returnValue === "borrar") {
        if (dialogoEliminar.dataset.modo === "borrarMeta") {
            const id = Number(dialogoEliminar.dataset.id); //Se lee el id del diálogo y se guarda en id
            fetch(`/metas/${id}`, { method: "DELETE" }).then(() => cargarMetas())
        }
        else if (dialogoEliminar.dataset.modo === "borrarCompletadas") {
            fetch("/metas/completadas", { method: "DELETE" }).then(() => cargarMetas());
        }
        else if (dialogoEliminar.dataset.modo === "borrarTodasMetas") {
            fetch("/metas/todas", { method: "DELETE" }).then(() => cargarMetas())
        }
    }
})

filtro.addEventListener("click", () => {
    if (rutaActual === "/metas") {
        rutaActual = "/metas/prioridad";
    }
    else {
        rutaActual = "/metas";
    }
    localStorage.setItem("rutaActual", rutaActual);
    pintarFiltro();
    cargarMetas();

})
pintarFiltro()
cargarMetas();