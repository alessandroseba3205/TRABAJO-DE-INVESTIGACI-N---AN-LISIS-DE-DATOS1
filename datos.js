// Todo el contenido del resumen (el mismo del PDF). La página lo lee y se arma sola.
const AUTOR = "Juarez Ayala Alessandro Sebastian";
const DOCENTE = "Jhon Edward Requejo Mejia";
const SECCION = "Sección 38016";
const CURSO = "Análisis de Datos";

const CONCLUSION = "Lo que más me sirvió del curso fue darme cuenta de que programar no es tan lejano a la contabilidad como pensaba. " +
  "Con unas pocas líneas en Python pude limpiar una tabla desordenada, sacar totales por producto y convertirlos en un gráfico, " +
  "tareas que normalmente haría a mano. También me quedo con la idea de que los datos hay que ordenarlos bien antes de graficarlos, " +
  "porque eso evita errores, y de que un dashboard sencillo explica en segundos lo que antes tomaba un reporte entero. " +
  "Creo que estas herramientas me van a dar ventaja cuando trabaje con estados financieros, inventarios o auditoría.";

const FUENTES = "Maldonado Zambrano, V. H. (2026). <i>Presentaciones de las sesiones 1 a 16 del curso Análisis de Datos</i>. " +
  "Universidad Tecnológica del Perú. Los conceptos se redactaron con palabras propias a partir de ese material. " +
  "Las figuras las dibuja el propio código de esta página y los datos mostrados son ejemplos ficticios.";

const FIGURAS = {
  fig1: "Figura 1. Izquierda: cómo un dato se transforma en conocimiento. Derecha: la lógica de la función del ejemplo.",
  fig2: "Figura 2. Los cinco tipos de datos que más usamos, con un ejemplo de cada uno.",
  fig3: "Figura 3. La misma tabla antes y después de limpiarla, y el total de ingresos por marca.",
  fig4: "Figura 4. NumPy aplica la operación a todo el arreglo a la vez (pulsa el botón).",
  fig5: "Figura 5. Cuatro gráficos hechos con código: cada uno responde a una pregunta diferente.",
  fig6: "Figura 6. Maqueta de un dashboard de ventas con tarjetas KPI, tres gráficos y un filtro por sucursal.",
  fig7: "Figura 7. Ruta del curso: de escribir código a comunicar resultados."
};

const UNIDADES = [
  {
    id: 1, color: "#3b6cf6", demo: "igv",
    titulo: "Fundamentos de Python en Google Colab",
    intro: "Esta unidad fue la puerta de entrada al curso. Empezamos entendiendo la diferencia entre dato, información y conocimiento: un número suelto no dice mucho, pero al ordenarlo y darle contexto se vuelve algo útil para decidir. Luego trabajamos en Google Colab, un entorno de notebooks que se abre desde el navegador y mezcla código, texto y resultados en un mismo lugar, igual que Jupyter pero sin instalar nada. Con eso escribimos los primeros programas en Python y vimos cómo la computadora sigue instrucciones paso a paso.",
    arriba: ["fig1"], abajo: ["fig2"],
    conceptos: [
      ["Variables y tipos", "Cajas con nombre donde se guarda un valor (int, float, str, bool y listas)."],
      ["Operadores", "Aritméticos (+, *, /), de comparación (==, >) y lógicos (and, or, not)."],
      ["Condicionales", "if / elif / else para que el programa decida, por ejemplo si un gasto supera el presupuesto."],
      ["Bucles", "for recorre una lista y while repite mientras se cumpla una condición."],
      ["Funciones", "Bloques con def y return que se escriben una vez y se reutilizan; son la base de la modularidad."]
    ],
    herramientas: ["Google Colab", "Jupyter", "Python 3", "print", "input", "len"],
    codigo: `def calcular_total(monto, moneda):
    if moneda == "USD":
        monto = monto * 3.75   # tipo de cambio
    igv = monto * 0.18
    return monto + igv

print(calcular_total(1000, "PEN"))`,
    resultado: "imprime 1180.0, es decir, los 1000 soles más el 18 % de IGV. Con una función así, cualquier factura se calcula sin repetir la fórmula."
  },
  {
    id: 2, color: "#12a37f", demo: "pandas",
    titulo: "Manipulación de datos con NumPy y Pandas",
    intro: "En la segunda unidad pasamos de ejercicios sueltos a trabajar con datos de archivos reales. NumPy nos dio los arreglos (ndarray), que permiten operar muchos números a la vez sin escribir bucles. Pandas nos dejó manejar tablas llamadas DataFrame, muy parecidas a una hoja de Excel pero más potentes. Lo más importante fue la limpieza: antes de analizar hay que revisar los valores faltantes y las filas repetidas, porque ensucian cualquier resultado.",
    arriba: ["fig3"], abajo: ["fig4"],
    conceptos: [
      ["Carga y exportación", "pd.read_csv y pd.read_excel traen los datos (incluso desde Google Drive); to_csv los guarda."],
      ["Selección", "loc e iloc para pedir filas y columnas específicas."],
      ["Limpieza", "isnull detecta nulos, fillna los rellena, dropna quita filas incompletas y drop_duplicates elimina repetidos."],
      ["Transformación", "Filtrar filas, crear columnas nuevas (Ingreso = Cantidad × Precio) y agrupar con groupby."],
      ["Fechas", "pd.to_datetime convierte texto en fecha para poder calcular, por ejemplo, días hasta una caducidad."]
    ],
    herramientas: ["NumPy", "Pandas", "pd.read_csv", "pd.read_excel", "to_csv", "Google Drive"],
    codigo: `import pandas as pd
df = pd.read_excel("productos.xlsx")
df["Cantidad"] = df["Cantidad"].fillna(0)
df = df.drop_duplicates()
df["Ingreso"] = df["Cantidad"] * df["Precio"]
print(df.groupby("Marca")["Ingreso"].sum())`,
    resultado: "una tabla con el ingreso total de cada marca (HP 12 500, Dell 2 700, Logitech 720), ya sin nulos ni duplicados."
  },
  {
    id: 3, color: "#e08a1e", demo: "graficos",
    titulo: "Visualización con Matplotlib y Seaborn",
    intro: "Aquí aprendimos que una tabla grande se entiende mejor cuando se dibuja. Matplotlib es la librería base y nos permitió crear gráficos de barras, líneas, pastel y dispersión. Seaborn se construye encima y simplifica los gráficos estadísticos, con colores más agradables por defecto. También vimos que elegir bien el tipo de gráfico importa, porque cada uno cuenta una historia distinta.",
    arriba: ["fig5"], abajo: [],
    conceptos: [
      ["Elegir el gráfico", "Barras para comparar categorías, líneas para tendencias, pastel para partes de un total y boxplot para detectar atípicos."],
      ["Seaborn", "barplot, lineplot, scatterplot, histplot, boxplot y violinplot con muy pocas líneas."],
      ["Personalización", "Títulos, etiquetas, leyendas, colores, cuadrícula y estilos como ggplot o seaborn."],
      ["Exportación", "plt.savefig guarda el gráfico como imagen para pegarlo en un informe."]
    ],
    herramientas: ["Matplotlib", "plt.plot", "plt.bar", "plt.pie", "plt.scatter", "Seaborn", "sns.barplot", "sns.boxplot"],
    codigo: `import matplotlib.pyplot as plt
import seaborn as sns

plt.style.use("ggplot")
sns.barplot(x=productos, y=ventas, palette="pastel")
plt.title("Ventas por producto")
plt.savefig("ventas.png")`,
    resultado: "un gráfico de barras con título y estilo propios, guardado como imagen."
  },
  {
    id: 4, color: "#a24df0", demo: "dashboard",
    titulo: "Dashboards con Google Looker Studio",
    intro: "La última unidad cambió el enfoque: dejamos el código y usamos una herramienta visual para armar tableros. Primero se conecta una fuente de datos, que funciona como puente hacia el archivo original (Google Sheets, Excel, BigQuery, etc.). Después se revisan los campos y se transforman para que sean confiables. Con los datos listos se construye el dashboard: una sola pantalla con indicadores, gráficos y filtros, en lugar de obligar al usuario a leer cientos de filas.",
    arriba: ["fig6"], abajo: [],
    conceptos: [
      ["Fuente de datos", "El vínculo entre Looker Studio y el archivo original; si el archivo cambia, el informe se actualiza."],
      ["Campos y métricas", "Las dimensiones describen (producto, mes) y las métricas se calculan (suma de ventas)."],
      ["Transformación", "Corregir tipos, unificar formatos de fecha y texto, y crear campos calculados."],
      ["Buen diseño", "Pocos indicadores, claros y relevantes, con filtros para explorar."]
    ],
    herramientas: ["Looker Studio", "Google Sheets", "Campos calculados", "KPIs", "Filtros"],
    codigo: `Ingreso_Total = Cantidad * Precio_Unitario`,
    codigoNota: "Campo calculado dentro de la fuente de datos:",
    resultado: "al usar ese campo en una tarjeta o gráfico, el tablero muestra el ingreso total y se actualiza solo al cambiar el filtro de sucursal o de mes.",
    pasos: ["Conectar la fuente de datos (por ejemplo, una hoja de Google Sheets).",
            "Revisar los tipos de campo y crear los campos calculados necesarios.",
            "Agregar tarjetas con los KPIs principales (ventas totales, clientes).",
            "Añadir gráficos por producto, categoría y mes.",
            "Poner filtros para que el usuario explore y compartir el informe."]
  }
];

const RESUMEN_TABLA = [
  ["1", "Fundamentos de Python", "Colab, Jupyter, Python", "Automatizar cálculos como el IGV"],
  ["2", "Manipulación de datos", "NumPy, Pandas", "Limpiar y resumir tablas reales"],
  ["3", "Visualización", "Matplotlib, Seaborn", "Explicar los números con gráficos"],
  ["4", "Dashboards", "Looker Studio", "Presentar indicadores a quien decide"]
];
