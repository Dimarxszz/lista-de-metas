// TODO ESCRIBIR ESCRIBIR PUNTO Y COMA (;) AL FINAL DE CADA LÍNEA DE CÓDIGO CUANDO SEA NECESARIO

let metasWeb = [];

const guardadas = localStorage.getItem("metas");
if (guardadas !== null) {
    metasWeb = JSON.parse(guardadas);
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
        buttonDelete.dataset.id = i.id;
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

function agregarMeta() {

    const select = document.getElementById("selectPrioridad");
    const prioridad = Number(select.value);

    const input = document.getElementById("inputMeta");
    const texto = input.value;
    if (texto.trim() === "") return;

    const nuevaMeta = {
        id: crypto.randomUUID(),
        nombre: texto,
        prioridad,
        completada: false
    } //Se deja prioridad que significa "clave prioridad, valor la variable prioridad"

    metasWeb.push(nuevaMeta);
    input.value = "";
    select.value = "1";

    localStorage.setItem("metas", JSON.stringify(metasWeb));
    revisarMetas();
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
    meta.completada = !meta.completada;
    localStorage.setItem("metas", JSON.stringify(metasWeb));
    revisarMetas();
}

function editarMeta(id) {
    const meta = metasWeb.find((m) => m.id === id);

    if (!meta) return; //Cortafuegos por si no hay meta
    inputEditarMeta.value = meta.nombre;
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
            alternarCompletada(li.dataset.id);
        }
    }
});

miCaja.addEventListener("click", (evento) => {
    const botonBorrar = evento.target.closest(".meta-buttonDelete");
    const botonEditar = evento.target.closest(".meta-buttonEdit");
    const li = evento.target.closest("li");
    if (botonBorrar) {
        const id = botonBorrar.dataset.id;
        borrarMeta(id);
        return;
    }
    if (botonEditar) {
        const id = botonEditar.dataset.id;
        editarMeta(id);
        return;
    }
    if (li) {
        alternarCompletada(li.dataset.id);
    }
    else return;
})

const dialogoVacio = document.getElementById("dialogoVacio");
const textDialogEmpty = document.getElementById("textoDialogoVacio");

const dialogoEditar = document.getElementById("dialogoEditarMeta");
const inputEditarMeta = document.getElementById("inputEditarMeta");
dialogoEditar.addEventListener("close", () => {
    const textoDialog = inputEditarMeta.value;
    if (dialogoEditar.returnValue === "guardar") {
        if (textoDialog.trim() !== "") {
            const id = dialogoEditar.dataset.id;
            const meta = metasWeb.find((m) => m.id === id);
            if (!meta) return;
            meta.nombre = textoDialog;
            localStorage.setItem("metas", JSON.stringify(metasWeb));
            revisarMetas();
        }
    }
})

const dialogoEliminar = document.getElementById("dialogoEliminar");
const textDialogEliminar = document.getElementById("textoDialogoEliminar");
dialogoEliminar.addEventListener("close", () => {
    if (dialogoEliminar.returnValue === "borrar") {
        if (dialogoEliminar.dataset.modo === "borrarMeta") {
            const id = dialogoEliminar.dataset.id;
            metasWeb = metasWeb.filter((meta) => meta.id !== id);
            localStorage.setItem("metas", JSON.stringify(metasWeb));
        }
        else if (dialogoEliminar.dataset.modo === "borrarCompletadas") {
            metasWeb = metasWeb.filter((meta) => meta.completada !== true);
            localStorage.setItem("metas", JSON.stringify(metasWeb));
        }
        else if (dialogoEliminar.dataset.modo === "borrarTodasMetas") {
            metasWeb = [];
            localStorage.removeItem("metas");
        }
        revisarMetas();
    }
})

revisarMetas();