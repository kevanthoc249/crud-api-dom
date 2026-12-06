# Imagen ligera de Nginx para servir la aplicación estática
FROM nginx:alpine

# Copiar los archivos del proyecto a la carpeta pública de Nginx
COPY index.html /usr/share/nginx/html/
COPY css/ /usr/share/nginx/html/css/
COPY js/ /usr/share/nginx/html/js/

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
