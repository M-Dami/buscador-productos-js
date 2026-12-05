# Buscador de Productos con JavaScript y API REST

Aplicación web frontend desarrollada con HTML5, CSS3 y JavaScript (ES6+) que permite buscar productos en tiempo real consumiendo la API pública de **DummyJSON**.

## Enlace en vivo
- **Demo en GitHub Pages:** https://github.io

## Características implementadas
- **Consumo de API REST:** Consulta dinámica al endpoint `https://dummyjson.com` mediante `fetch()` y `async/await`.
- **Paginación eficiente:** Control de resultados mediante parámetros `limit=10` y `skip` con navegación entre páginas (*Anterior* y *Siguiente*).
- **Proyección de datos:** Filtrado estricto de los atributos necesarios (`id`, `title`, `category`, `price`, `stock` e `images`) con imagen de respaldo automática.
- **Historial de búsquedas:** Almacenamiento de los últimos 5 términos buscados sin duplicados para re-ejecutar consultas con un clic.
- **Caché en memoria:** Almacena resultados previos por término y página para evitar peticiones de red repetidas.
- **Validación y seguridad:** Normalización de entradas (`trim` y `toLowerCase`), manejo de errores HTTP y renderizado seguro en el DOM usando `createElement` y `textContent` para prevenir ataques XSS.

## Estructura del proyecto
```text
buscador-productos-js/
├── index.html      # Estructura principal de la interfaz
├── css/
│   └── styles.css  # Estilos responsivos y diseño de tarjetas
├── js/
│   └── app.js      # Lógica de búsqueda, caché, paginación y DOM
└── README.md       # Documentación del proyecto
```

## Tecnologías utilizadas
- HTML5 semántico
- CSS3 (CSS Grid y Flexbox)
- JavaScript Vanilla (ES6+)
- API REST DummyJSON
