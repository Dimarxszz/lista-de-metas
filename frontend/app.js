// TODO ESCRIBIR ESCRIBIR PUNTO Y COMA (;) AL FINAL DE CADA LÍNEA DE CÓDIGO CUANDO SEA NECESARIO

let metasWeb = [];
let rutaActual = "/metas";

const ordenar = document.querySelector(".ordenar-button");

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

        const svgNS = "http://www.w3.org/2000/svg";
        const iconDelete = document.createElementNS(svgNS, "svg");
        iconDelete.setAttribute("class", "icon");
        iconDelete.classList.add("icon-deleteGoal");
        iconDelete.setAttribute("viewBox", "0 0 24 24");
        const pathDelete1 = document.createElementNS(svgNS, "path");
        const pathDelete2 = document.createElementNS(svgNS, "path");
        pathDelete1.setAttribute("d", "m15 9-6 6");
        pathDelete2.setAttribute("d", "m9 9 6 6");
        buttonDelete.replaceChildren(iconDelete);
        iconDelete.replaceChildren(pathDelete1, pathDelete2);
        buttonDelete.title = "Eliminar Meta";
        buttonDelete.setAttribute("aria-label", "Eliminar meta");
        buttonDelete.classList.add("meta-buttonDelete");

        buttonDelete.dataset.id = i.id; //Se escribe el id en el botón

        const iconEdit = document.createElementNS(svgNS, "svg");
        iconEdit.setAttribute("class", "icon");
        iconEdit.classList.add("icon-editGoal");
        iconEdit.setAttribute("viewBox", "0 0 24 24");
        const pathEdit1 = document.createElementNS(svgNS, "path");
        const pathEdit2 = document.createElementNS(svgNS, "path");
        pathEdit1.setAttribute("d", "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z");
        pathEdit2.setAttribute("d", "m15 5 4 4");
        buttonEdit.replaceChildren(iconEdit);
        iconEdit.replaceChildren(pathEdit1, pathEdit2);
        buttonEdit.title = "Editar";
        buttonEdit.setAttribute("aria-label", "Editar meta");
        buttonEdit.classList.add("meta-buttonEdit");

        buttonEdit.dataset.id = i.id;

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

function pintarOrdenar() {
    if (rutaActual === "/metas") {
        ordenar.classList.remove("is-ordenar-activo")
        ordenar.title = "Ordenar Inactivo"
    }
    else {
        ordenar.classList.add("is-ordenar-activo")
        ordenar.title = "Ordenar Activo"

    }

}

function agregarMeta() {

    inputMeta.value = "";
    metaSelect.value = "1";
    buttonMeta.textContent = "Crear";
    dialogoMeta.dataset.modo = "crearMeta";
    dialogoMeta.returnValue = "cancelar";
    inputMeta.placeholder = "Nueva meta...";
    dialogoMeta.showModal();
}

function teclaPresionada(evento) {
    if (evento.key === "Enter")
        dialogoMeta.returnValue = "guardar";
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
    inputMeta.value = meta.nombre;
    metaSelect.value = meta.prioridad;
    buttonMeta.textContent = "Guardar";
    dialogoMeta.dataset.id = id;
    dialogoMeta.dataset.modo = "editarMeta";
    dialogoMeta.returnValue = "cancelar";
    dialogoMeta.showModal();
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

const buttonAdd = document.getElementById("btnNuevaMeta");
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

const buttonMeta = document.getElementById("buttonMeta");

const dialogoMeta = document.getElementById("dialogoMeta");
const inputMeta = document.getElementById("inputMeta");
const metaSelect = document.getElementById("selectMeta");
dialogoMeta.addEventListener("close", () => {
    if (dialogoMeta.dataset.modo === "crearMeta") {
        const texto = inputMeta.value;
        const prioridad = Number(metaSelect.value);
        if (dialogoMeta.returnValue === "guardar") {
            if (texto.trim() !== "") {
                fetch("/metas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nombre: texto, prioridad }) }).then(() => cargarMetas()
                )
            }
        }
    }
    else if (dialogoMeta.dataset.modo === "editarMeta") {
        const texto = inputMeta.value;
        const prioridad = Number(metaSelect.value);
        if (dialogoMeta.returnValue === "guardar") {
            if (texto.trim() !== "") {
                const id = Number(dialogoMeta.dataset.id);
                const meta = metasWeb.find((m) => m.id === id);
                if (!meta) return;
                fetch(`/metas/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nombre: texto, prioridad }) }).then(() => cargarMetas()
                )
            }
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

ordenar.addEventListener("click", () => {
    if (rutaActual === "/metas") {
        rutaActual = "/metas/prioridad";
    }
    else {
        rutaActual = "/metas";
    }
    localStorage.setItem("rutaActual", rutaActual);
    pintarOrdenar();
    cargarMetas();

})
pintarOrdenar()
cargarMetas();