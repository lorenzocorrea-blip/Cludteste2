import mysql.connector

def conectar():
    return mysql.connector.connect(
         host="localhost",     # Endereço do servidor MYSQL,
        user="root",           #Usuário do banco de dados
                               #Senha do MYSQL 
                               #Nome do banco criado no Módulo 2
        password="",
        database="acados_perdidos"
    )
    