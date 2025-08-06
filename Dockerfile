# --- Paso 1: Usar una imagen base de Node.js ---
# Empezamos con una "caja" pre-hecha que ya tiene Node.js instalado.
FROM node:18-slim

# --- Paso 2: Instalar herramientas y descargar Stockfish ---
# Actualizamos la lista de paquetes e instalamos 'curl' y 'unzip', que necesitaremos.
RUN apt-get update && apt-get install -y curl unzip

# Establecemos el directorio de trabajo dentro de nuestra "caja".
WORKDIR /usr/src/app

# Descargamos la versión de Stockfish para Linux (ya que el contenedor es Linux).
RUN curl -o stockfish.zip -L https://stockfishchess.org/files/stockfish-16.1-linux-x64-avx2.zip

# Descomprimimos el archivo.
RUN unzip stockfish.zip

# Movemos el programa Stockfish al directorio principal y le damos permisos de ejecución.
# El nombre de la carpeta interna puede variar, pero esta estructura es común.
RUN mv ./stockfish-16.1-linux-x64-avx2/stockfish ./stockfish && chmod +x ./stockfish

# --- Paso 3: Copiar los archivos de nuestro proyecto ---
# Copiamos el package.json y package-lock.json.
COPY package*.json ./

# Instalamos las dependencias (express y cors).
RUN npm install

# Copiamos nuestro server.js.
COPY server.js .

# --- Paso 4: Exponer el puerto y arrancar el servidor ---
EXPOSE 8080
CMD [ "node", "server.js" ]
