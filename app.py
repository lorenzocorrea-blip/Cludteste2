
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from conexao import conectar
import os

app = Flask(__name__)
CORS(app)

# Caminho da pasta onde está o app.py
PASTA_PROJETO = os.path.dirname(os.path.abspath(__file__))


# [FRONTEND] Abrir página principal
@app.route("/")
def pagina_inicial():
    return send_from_directory(PASTA_PROJETO, "index.html")


# [FRONTEND] Carregar JavaScript
@app.route("/script.js")
def javascript():
    return send_from_directory(PASTA_PROJETO, "script.js")

# [C] CREATE - Cadastrar novo item
@app.route("/itens", methods=["POST"])
def cadastrar_item():
    dados = request.get_json()

    titulo = dados.get("titulo")
    descricao = dados.get("descricao")
    local_encontrado = dados.get("local_encontrado")
    data_encontro = dados.get("data_encontro")

    if not titulo or not local_encontrado or not data_encontro:
        return jsonify({"erro": "Preencha os campos obrigatórios."}), 400

    conn = conectar()
    cursor = conn.cursor()

    sql = """
        INSERT INTO itens
        (titulo, descricao, local_encontrado, data_encontro)
        VALUES (%s, %s, %s, %s)
    """

    cursor.execute(sql, (
        titulo,
        descricao,
        local_encontrado,
        data_encontro
    ))

    conn.commit()
    novo_id = cursor.lastrowid

    cursor.close()
    conn.close()

    return jsonify({
        "mensagem": "Item cadastrado com sucesso!",
        "id": novo_id
    }), 201


# [R] READ - Listar todos os itens cadastrados
@app.route("/itens", methods=["GET"])
def listar_itens():
    conn = conectar()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT * FROM itens ORDER BY id DESC")
    lista = cursor.fetchall()

    cursor.close()
    conn.close()

    return jsonify(lista), 200


# [U] UPDATE - Registrar devolução
@app.route("/itens/<int:id>/devolver", methods=["PUT"])
def devolver_item(id):
    dados = request.get_json()
    retirado_por = dados.get("retirado_por")

    if not retirado_por:
        return jsonify({
            "erro": "Informe o nome de quem retirou o item."
        }), 400

    conn = conectar()
    cursor = conn.cursor()

    sql = """
        UPDATE itens
        SET status = 'Devolvido', retirado_por = %s
        WHERE id = %s
    """

    cursor.execute(sql, (retirado_por, id))
    conn.commit()

    linhas_afetadas = cursor.rowcount

    cursor.close()
    conn.close()

    if linhas_afetadas == 0:
        return jsonify({"erro": "Item não encontrado."}), 404

    return jsonify({
        "mensagem": "Devolução registrada com sucesso!"
    }), 200


# [D] DELETE - Excluir item
@app.route("/itens/<int:id>", methods=["DELETE"])
def deletar_item(id):
    conn = conectar()
    cursor = conn.cursor()

    sql = "DELETE FROM itens WHERE id = %s"
    cursor.execute(sql, (id,))
    conn.commit()

    linhas_afetadas = cursor.rowcount

    cursor.close()
    conn.close()

    if linhas_afetadas == 0:
        return jsonify({"erro": "Item não encontrado."}), 404

    return jsonify({
        "mensagem": "Item removido do sistema."
    }), 200


if __name__ == "__main__":
    app.run(debug=True, port=5000)









