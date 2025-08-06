// --- 1. Importar las librerías necesarias ---
// Express es para crear el servidor web y la API
const express = require('express');
// spawn nos permite ejecutar programas externos, en este caso, Stockfish
const { spawn } = require('child_process');
// cors es para permitir que nuestro juego (frontend) se comunique con este servidor
const cors = require('cors');

// --- 2. Configuración inicial ---
const app = express();
// Usamos el puerto 8080, un puerto estándar para aplicaciones web
const PORT = process.env.PORT || 8080;

// Habilitamos JSON para poder recibir el estado del tablero en las solicitudes
app.use(express.json());
// Habilitamos CORS para evitar problemas de comunicación entre el juego y el servidor
app.use(cors());

// --- 3. Definir la API para obtener el movimiento de la IA ---
// Creamos una ruta POST en '/get-move'. El juego enviará la información aquí.
app.post('/get-move', (req, res) => {
    // Obtenemos la notación FEN del tablero que nos envía el juego.
    // FEN es una forma estándar de representar una posición de ajedrez en una sola línea de texto.
    const fen = req.body.fen;

    if (!fen) {
        return res.status(400).send({ error: 'La notación FEN es requerida.' });
    }

    // Iniciamos el programa Stockfish como un proceso separado.
    // Asegúrate de que el nombre del ejecutable ('stockfish') coincida con el archivo que descargaste.
    const stockfish = spawn('./stockfish');

    let bestMove = '';

    // --- 4. Escuchar la respuesta de Stockfish ---
    // Cada vez que Stockfish envía información (como su mejor jugada), este evento se dispara.
    stockfish.stdout.on('data', (data) => {
        const output = data.toString();
        
        // Stockfish envía mucha información. Buscamos la línea que empieza con "bestmove".
        if (output.startsWith('bestmove')) {
            // Extraemos la jugada (ej: "e7e8q") de la línea de texto.
            bestMove = output.split(' ')[1];
            
            // Una vez que tenemos la jugada, cerramos la comunicación con Stockfish.
            stockfish.kill();
        }
    });

    // --- 5. Manejar el cierre del proceso de Stockfish ---
    // Cuando el proceso de Stockfish termina, enviamos la respuesta al juego.
    stockfish.on('close', () => {
        console.log(`Stockfish encontró el movimiento: ${bestMove}`);
        // Enviamos la mejor jugada encontrada de vuelta al navegador del usuario.
        res.send({ bestMove: bestMove });
    });
    
    // Manejo de errores por si Stockfish no se puede iniciar
    stockfish.on('error', (err) => {
        console.error('Error al iniciar Stockfish:', err);
        res.status(500).send({ error: 'No se pudo ejecutar el motor de ajedrez.' });
    });


    // --- 6. Enviar los comandos a Stockfish ---
    // Le decimos a Stockfish que configure la posición del tablero usando la notación FEN.
    stockfish.stdin.write(`position fen ${fen}\n`);
    // Le pedimos que calcule el mejor movimiento con una profundidad de 15.
    // Una mayor profundidad significa una IA más fuerte, pero también más tiempo de cálculo.
    stockfish.stdin.write('go depth 15\n');
});

// --- 7. Iniciar el servidor ---
// El servidor se pone en marcha y empieza a escuchar solicitudes en el puerto definido.
app.listen(PORT, () => {
    console.log(`Servidor de ajedrez escuchando en el puerto ${PORT}`);
});