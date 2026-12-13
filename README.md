# Machagos

Proyecto frontend de Machagos construido con Angular.

## Editar el menú

Los datos públicos del menú se administran desde archivos del código:

- Productos: `src/app/data/products.ts`
- Categorías: `src/app/data/categories.ts`
- Toppings y extras: `src/app/data/toppings.ts`
- Opciones de personalización: `src/app/data/customization-options.ts`
- Datos del negocio y WhatsApp: `src/app/config/business.config.ts`

Para cambiar un precio, abre `src/app/data/products.ts` y modifica `price`.

```ts
price: 70
```

Para agregar un producto, copia un objeto del arreglo `products`, cambia el `id` por uno único y actualiza nombre, descripción, categoría, precio, imagen y opciones.

Para eliminar un producto, borra el objeto completo del arreglo `products`.

Para desactivar un producto temporalmente, cambia:

```ts
available: true
```

por:

```ts
available: false
```

Para marcar un producto como destacado, cambia `featured`. Para permitir personalización, cambia `customizable`.

Para cambiar un topping, edita `src/app/data/toppings.ts`. El personalizador, el carrito y WhatsApp usan esos mismos precios.

Para cambiar el número de WhatsApp, horario, dirección o Instagram, edita `src/app/config/business.config.ts`.

Para agregar una imagen, coloca el archivo en una carpeta de assets existente, por ejemplo `img/` o `machagos/`, y cambia el campo `image` del producto.

## Ejecutar

```bash
npm install
npm start
```

La aplicación queda disponible en `http://127.0.0.1:4200/`.

## Compilar

```bash
npm run build
```

- Build command: `npm run build`
- Publish directory: `dist/machagos-angular/browser`
- Rutas SPA redirigidas a `index.html`
