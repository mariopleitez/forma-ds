# Forma Design System

Guías de diseño y componentes de React y TypeScript para crear mejores sistemas comerciales. Forma reúne patrones para tareas cotidianas como revisar ventas, cobrar facturas y actualizar los datos de un cliente.

[**Demo en vivo**](https://mariopleitez.github.io/forma-ds/) · [VeloxDev](https://veloxdev.com) · [Referencia técnica en inglés](REFERENCE.md) · [Licencia MIT](LICENSE)

## Pautas de diseño

### 1. Empieza por la decisión que debe tomar la persona

En un panel de cobranza, muestra primero cuánto dinero está pendiente, qué facturas vencieron y a quién contactar. Indica la moneda, el período y la fecha de actualización. Haz que cada cifra lleve a los registros que la explican.

### 2. Usa el mismo lenguaje en todo el sistema

Si una factura aparece como **Vencida** en el panel, conserva ese término en los filtros, el detalle y la exportación. Acompaña el color con texto y utiliza las [variables de diseño](src/system/tokens.css) para mantener la jerarquía visual en los temas claro y oscuro.

### 3. Facilita la comparación de registros

En una [tabla de facturas](src/system/table/DataTable.tsx), alinea los importes a la derecha y permite ordenar por vencimiento. En móvil, mantén visibles el cliente, el saldo, la fecha y la acción principal. Conserva los filtros al cambiar de vista y muestra cuántos registros afectará una acción masiva.

### 4. Ayuda a corregir errores sin perder trabajo

Usa etiquetas visibles en los [formularios](src/system/ui.tsx). Si una fecha es inválida, explica junto al campo cómo corregirla. Durante el guardado, evita envíos duplicados. Si falla, conserva los datos y ofrece un nuevo intento.

### 5. Explica el resultado de cada operación

Usa verbos concretos en los botones. Para acciones difíciles de revertir, muestra el registro y el efecto antes de pedir confirmación. Mantén el resultado visible y accesible para quienes usan teclado o lector de pantalla.

| Situación | Ejemplo de mensaje | Acción |
| --- | --- | --- |
| La búsqueda no devuelve resultados | Ninguna factura coincide con estos filtros. | Limpiar filtros |
| Hay un pago por confirmar | Se registrará un pago de USD 250,00 en la factura F-1042. | Confirmar pago |
| El pago se registró | Factura F-1042 pagada. Saldo pendiente de USD 0,00. | Ver comprobante |
| Se perdió la conexión al enviar el pago | No pudimos confirmar si se registró el pago. | Consultar estado |

## Cómo explorar Forma

Con Node.js y npm instalados, ejecuta lo siguiente desde la raíz del proyecto.

```sh
npm ci
npm run dev
```

Abre la dirección que muestra Vite. Usa **⌘ K** o **Ctrl K** para buscar componentes y **?** para consultar los atajos. Ejecuta `npm run build` para generar el sitio y una copia sin conexión en `dist/Forma.html`.

La [referencia técnica](REFERENCE.md) incluye ejemplos de integración, tablas, formularios y animaciones. Las demostraciones usan datos de ejemplo.

## Lista de revisión antes de publicar

- [ ] Se puede completar la tarea principal en móvil y escritorio usando solo el teclado.
- [ ] El foco es visible y los estados se entienden sin depender del color.
- [ ] Las cifras del panel coinciden con los registros filtrados para el mismo período.
- [ ] La interfaz distingue entre datos en proceso de carga, una lista vacía y un error de conexión.
- [ ] Las acciones masivas indican su alcance, incluso cuando hay filas seleccionadas en otras páginas.

## Licencia

Puedes usar, modificar y distribuir Forma gratis, incluso en proyectos comerciales. Incluye el aviso de derechos de autor y el texto de la [licencia MIT](LICENSE) en las copias o partes sustanciales que distribuyas.
