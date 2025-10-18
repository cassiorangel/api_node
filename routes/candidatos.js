const express = require('express');
const router = express.Router();
const mysql = require('../myql').pool;
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({

    destination: function (req, file, cb) {

        cb(null, path.join(__dirname, '../uploads'));
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + file.originalname);
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 500000000 },
});

//Candidatar candidato
router.post('/', upload.single('curriculo'), (req, res, next) => {

   mysql.getConnection((error, conn) => {
        if (error) { return res.status(500).send({ error: error }) }
        conn.query(
            `INSERT INTO candidatos (
                id_vaga, nome, idade, sexo, escolaridade, curriculo, email, telefone) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [   
                    req.body.id_vaga,
                    req.body.nome, 
                    req.body.idade, 
                    req.body.sexo, 
                    req.body.escolaridade,
                    req.file.filename,
                    req.body.email,
                    req.body.telefone                
                ],
            (error, resultado, fields) => {
                conn.release();
                if (error) { return res.status(500).send({ error: error }) }
                return res.status(200).send({ menssagem: "Candidatura realizada com sucesso" })
            }
        )
    });

});


router.get('/', (req, res, next) => {
    mysql.getConnection((error, conn) => {
        if (error) { return res.status(500).send({ error: error }) }
        conn.query(`SELECT vagas.id_vaga,
                           vagas.titulo, 
                           candidatos.id_candidato,                           
                           candidatos.nome,
                           candidatos.idade,
                           candidatos.sexo,
                           candidatos.escolaridade,
                           candidatos.curriculo,
                           candidatos.email,
                           candidatos.telefone                            
                      FROM vagas
                INNER JOIN candidatos
                        ON candidatos.id_vaga = vagas.id_vaga;`,
            (error, resultado, field) => {
                conn.release();
                if (error) { return res.status(500).send({ error: error }) }

                const response = {
                    quantidade: resultado.length,
                    candidatos: resultado.map(cons => {
                        return {
                            id_candidato: cons.id_candidato,
                            id_vaga: cons.id_vaga,
                            titulo: cons.titulo,
                            nome: cons.nome,
                            idade: cons.idade,
                            sexo: cons.sexo,
                            escolaridade: cons.escolaridade,
                            email: cons.email,
                            telefone: cons.telefone,
                            curriculo: `http://localhost:3000/uploads/${cons.curriculo}`
                        }
                    })
                }

                return res.status(200).send({ response: response })
            }
        )
    });
});



//Deletar vaga
router.delete('/:id_candidato', (req, res, next) => {
       mysql.getConnection((error, conn) => {
        if(error) { return res.status(500).send({ error: error }) }
        conn.query(`DELETE FROM candidatos WHERE id_candidato = ?;`,
            [req.params.id_candidato],
            (error, resultado, field) => {
                conn.release();
                if(error) { return res.status(500).send({ error: error }) }
                return res.status(202).send({ response: 'Candidato removida com sucesso' })
            }
        )
    })
});


module.exports = router;