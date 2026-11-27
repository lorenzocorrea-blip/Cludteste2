
// Endereço da API Python (Flask)
const API_URL = "/itens";

// Ao carregar a página
document.addEventListener("DOMContentLoaded", () => {
    carregarItens();

    document.getElementById("form-cadastro")
        .addEventListener("submit", cadastrarItem);
});


// ======================================================
// [R] READ - Listar todos os itens
// ======================================================

async function carregarItens() {
    try {
        const resposta = await fetch(API_URL);

        if (!resposta.ok) {
            throw new Error("Erro ao buscar itens.");
        }

        const itens = await resposta.json();

        const tabela = document.getElementById("tabela-itens");
        tabela.innerHTML = "";

        itens.forEach(item => {
            // Compatibilidade com ID maiúsculo ou minúsculo
            const id = item.id ?? item.ID;

            const status = (item.status || "").toLowerCase();

            const botaoAcao = status === "disponivel"
                ? `<button onclick="devolverItem(${id})">Devolver</button>`
                : `<span>Retirado por: <b>${item.retirado_por || "-"}</b></span>`;

            const tr = document.createElement("tr");

            tr.innerHTML = `
                <td>${id}</td>
                <td>${item.titulo}</td>
                <td>${item.descricao || "-"}</td>
                <td>${item.local_encontrado}</td>
                <td>${item.data_encontro}</td>
                <td>${item.status}</td>
                <td>
                    ${botaoAcao}
                    <button
                        onclick="deletarItem(${id})"
                        style="background:#b91c1c;">
                        Excluir
                    </button>
                </td>
            `;

            tabela.appendChild(tr);
        });

    } catch (erro) {
        console.error("Erro ao carregar itens:", erro);
    }
}


// ======================================================
// [C] CREATE - Cadastrar novo item
// ======================================================

async function cadastrarItem(evento) {
    evento.preventDefault();

    const novoItem = {
        titulo: document.getElementById("titulo").value,
        descricao: document.getElementById("descricao").value,
        local_encontrado: document.getElementById("local_encontrado").value,
        data_encontro: document.getElementById("data_encontro").value
    };

    try {
        const resposta = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(novoItem)
        });

        if (resposta.ok) {
            alert("Item cadastrado com sucesso!");

            document.getElementById("form-cadastro").reset();

            await carregarItens();

        } else {
            const erro = await resposta.json();
            alert("Erro ao cadastrar: " + erro.erro);
        }

    } catch (erro) {
        console.error("Erro ao cadastrar:", erro);
        alert("Não foi possível conectar com a API.");
    }
}


// ======================================================
// [U] UPDATE - Registrar devolução
// ======================================================

async function devolverItem(id) {
    const nomePessoa = prompt(
        "Digite o nome de quem está retirando o item:"
    );

    if (!nomePessoa) return;

    try {
        const resposta = await fetch(`${API_URL}/${id}/devolver`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                retirado_por: nomePessoa
            })
        });

        if (resposta.ok) {
            alert("Devolução registrada!");
            await carregarItens();
        } else {
            alert("Erro ao registrar a devolução.");
        }

    } catch (erro) {
        console.error("Erro na devolução:", erro);
    }
}


// ======================================================
// [D] DELETE - Excluir item
// ======================================================

async function deletarItem(id) {
    if (!confirm("Tem certeza que deseja excluir este registro?")) {
        return;
    }

    try {
        const resposta = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (resposta.ok) {
            alert("Item excluído com sucesso!");
            await carregarItens();
        } else {
            alert("Erro ao excluir item.");
        }

    } catch (erro) {
        console.error("Erro ao excluir:", erro);
    }
}
