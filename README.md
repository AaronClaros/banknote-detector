# 💵 Detector Billetes Demonetizados Bolivia

Una Aplicación Web Progresiva (PWA) diseñada para detectar y verificar billetes bolivianos demonetizados utilizando reconocimiento óptico de caracteres (OCR) y escaneo por cámara.

![Estado](https://img.shields.io/badge/versión-1.0.0-blue)
![Licencia](https://img.shields.io/badge/licencia-MIT-green)
![Idioma](https://img.shields.io/badge/idioma-Español-blue)

## 🎯 Descripción del Proyecto

Esta aplicación ayuda a los ciudadanos bolivianos a verificar si los billetes están demonetizados escaneando el número de serie utilizando la cámara de su dispositivo o ingresándolo manualmente. La aplicación funciona completamente sin conexión después de la carga inicial, lo que la hace accesible para cualquiera con un smartphone.

**Denominaciones Soportadas:**
- 🔵 **Bs 10** (Azul) - 12 rangos demonetizados
- 🟠 **Bs 20** (Naranja) - 16 rangos demonetizados  
- 🟣 **Bs 50** (Morado) - 10 rangos demonetizados

## ℹ️ Fuente de datos de nominaciones desmonetizadas: 

**www.bcb.gob.bo**: 
[28feb26 CP 9 BCB levanta inhabilitación Serie B](https://www.bcb.gob.bo/webdocs/files_noticias/28feb26%20CP%209%20BCB%20levanta%20inhabilitaci%C3%B3n%20Serie%20B.PDF)

## ✨ Características

### 📷 Escaneo por Cámara
- Flujo de video en tiempo real desde la cámara del dispositivo
- OCR automático usando Tesseract.js para reconocimiento de número de serie
- Preprocesamiento automático de imagen para mejorar la precisión
- Soporte para cámaras frontal y trasera
- Alternancia de linterna/flash para condiciones de poca luz
- Guías de esquina para alineación adecuada

### ⌨️ Modo de Entrada Manual
- Entrada manual para denominación y número de serie
- Útil cuando el acceso a la cámara no está disponible
- Validación de formulario y manejo de errores

### 📡 Aplicación Web Progresiva (PWA)
- **Funciona sin conexión** - Funcionalidad completa sin conexión a internet
- **Instalable** - Se puede instalar en la pantalla de inicio como una aplicación nativa
- **Rápida** - Los activos en caché se cargan instantáneamente
- **Confiable** - El Service Worker garantiza un rendimiento consistente

### 🎨 Interfaz de Usuario
- Diseño de tema oscuro limpio e intuitivo
- Soporte en idioma español
- Diseño responsivo para todos los dispositivos móviles
- Retroalimentación en tiempo real e indicadores de estado
- Modal de ayuda con instrucciones de instalación

### 🔄 Características Adicionales
- Detección automática de actualizaciones
- Indicador de modo sin conexión
- Lógica de reintento para procesamiento OCR
- Sistema de registro de depuración
- Controles de cámara (cambiar entre frontal/trasera)

## 🚀 Inicio Rápido

### Usando la Aplicación Web

1. **Acceso en Línea**: Visita la URL de la aplicación en tu navegador
2. **Instalación sin Conexión**: Sigue el message en pantalla o toca "Instalar" para instalar como una aplicación

### Usando la Aplicación

#### Modo Escaneo (Cámara)
1. Permite el acceso a la cámara cuando se le solicite
2. (Opcional) Selecciona la denominación del billete (Bs 10, 20 o 50)
3. Coloca el número de serie en el marco
4. Toca el botón "Escanear"
5. Ver el resultado - DEMONETIZADO (rojo) o VÁLIDO (verde)

#### Modo Manual (Teclado)
1. Toca el botón de alternancia de modo (⌨️) en la parte superior
2. Selecciona la denominación en el desplegable
3. Ingresa el número de serie (9 dígitos + letra opcional)
4. Toca "Verificar" para verificar

## 🛠️ Pila Tecnológica

### Tecnologías Frontend
- **HTML5** - Marcado semántico
- **CSS3** - Estilo responsivo con CSS Grid y Flexbox
- **JavaScript (ES6+)** - JS Vanilla, sin frameworks
- **WebRTC** - Acceso a cámara vía API `getUserMedia()`

### Librerías Principales
- **Tesseract.js v5** - Motor OCR para reconocimiento de texto
  - Idioma: Español
  - Lista de caracteres permitidos: Dígitos, letras y espacios
  
### Tecnologías PWA
- **Service Worker** - Capacidad sin conexión y estrategia de almacenamiento en caché
- **Manifiesto de Aplicación Web** - Metadatos de PWA y soporte de instalación
- **API de Caché** - Almacenamiento en caché de activos para uso sin conexión

## 📁 Estructura del Proyecto

```
banknote-detector/
├── index.html              # Archivo HTML principal
├── app.js                  # Lógica de aplicación (1000+ líneas)
│   ├── Base de datos de demonetización
│   ├── Funciones de cámara
│   ├── Escaneo y OCR
│   ├── Escuchadores de eventos
│   └── Funciones de interfaz de usuario
├── styles.css              # Estilos de la aplicación
├── sw.js                   # Service Worker
├── manifest.json           # Manifiesto de PWA
├── LICENSE                 # Licencia MIT
└── README.md              # Este archivo
```

## 🔍 Arquitectura del Código

### Estructura de app.js
- **Base de Datos de Demonetización** - Rangos de números de serie para cada denominación
- **Estado de la Aplicación** - Gestión global del estado de la aplicación
- **Elementos del DOM** - Referencias centralizadas de elementos
- **Inicialización** - Configuración de Service Worker, Cámara y Tesseract
- **Funciones de Cámara** - Flujo de video, linterna, cambio de cámara
- **Procesamiento OCR** - Preprocesamiento de imagen y reconocimiento de texto
- **Verificación de Demonetización** - Validación de número de serie contra rangos
- **Funciones de Interfaz de Usuario** - Visualización de resultados, manejo de errores, modales
- **Soporte sin Conexión** - Registro de Service Worker y actualizaciones

## 🎓 Funciones Clave

### Gestión de Cámara
- `initCamera()` - Inicializar flujo de video con restricciones óptimas
- `toggleCamera()` - Cambiar entre cámaras frontal y trasera
- `toggleTorch()` - Controlar la linterna del dispositivo

### Procesamiento OCR
- `processFrame()` - Capturar fotograma de video y ejecutar OCR
- `parseSerialNumber()` - Extraer número de serie del texto OCR (múltiples patrones)
- `parseDenomination()` - Detectar denominación del texto OCR
- `preprocessImage()` - Mejorar imagen para mejor precisión OCR

### Validación
- `isDemonetized()` - Verificar si el número de serie está en rangos demonetizados
- `handleScan()` - Flujo de escaneo central
- `handleManualSubmit()` - Validación de entrada manual

## 🌐 Compatibilidad del Navegador

| Navegador | Soporte | Notas |
|---------|---------|-------|
| Chrome/Android | ✅ Completo | Mejor experiencia, soporte PWA completo |
| Firefox/Mobile | ✅ Completo | Buen soporte |
| Safari/iOS | ⚠️ Limitado | Limitaciones de PWA, funciona cámara |
| Edge | ✅ Completo | Soporte PWA |

**Requisitos:**
- Navegador moderno con soporte ES6+
- Permiso de cámara (para modo escaneo)
- ~10MB de ancho de banda para descarga de Tesseract.js (solo primera carga)

## 📊 Casos de Prueba

Casos de prueba incluidos en la aplicación para verificación:

| Denominación | Número de Serie | Resultado Esperado |
|-------------|--------------|-----------------|
| Bs 20 | 094421535 | 🔴 DEMONETIZADO |
| Bs 10 | 265310149 | 🟢 VÁLIDO |

## 🔒 Privacidad y Seguridad

- **Procesamiento del lado del cliente** - Sin envío de datos a servidores externos
- **Funcionalidad sin conexión** - Funciona sin conexión a internet
- **Sin seguimiento** - Sin analítica ni seguimiento de usuarios
- **Código abierto** - El código es transparente y auditable

## 🐛 Limitaciones Conocidas

1. **Precisión OCR** - Depende de:
   - Calidad de imagen e iluminación
   - Visibilidad del número de serie
   - Capacidad de la cámara del dispositivo
   
2. **Safari en iOS** - Características PWA limitadas en comparación con Android
3. **Soporte de Linterna** - No disponible en todos los dispositivos
4. **Idioma Español** - OCR optimizado para texto en idioma español

## 🚀 Instalación y Desarrollo

### Instalación
```bash
# Clonar el repositorio
git clone https://github.com/tuusuario/banknote-detector.git
cd banknote-detector

# No requiere proceso de compilación - proyecto JS vanilla
# Servir con cualquier servidor HTTP:
python -m http.server 8000
# o
npx http-server
```

### Configuración de Desarrollo
1. Usa un editor de código moderno (VS Code recomendado)
2. Instala una extensión de servidor local (Live Server)
3. Sirve los archivos sobre HTTPS para acceso a cámara
4. Usa DevTools del navegador para depuración

### Actualizaciones de Service Worker
- SW verifica actualizaciones automáticamente cada hora
- Los usuarios son notificados de nuevas versiones
- Actualización manual mediante botón de notificación

## 📋 Base de Datos de Demonetización

La aplicación contiene rangos de demonetización oficiales del Banco Central de Bolivia (BCB):

### Bs 10 (Azul) - 12 Rangos
- Ejemplo: 77100001-77550000

### Bs 20 (Naranja) - 16 Rangos
- Ejemplo: 87280145-91646549

### Bs 50 (Morado) - 10 Rangos
- Ejemplo: 67250001-67700000

*Nota: La base de datos debe actualizarse periódicamente con datos oficiales del BCB*

## 🤝 Contribuir

Para contribuir o reportar problemas:
1. Haz un fork del repositorio
2. Crea una rama de características
3. Confirma tus cambios
4. Empuja a la rama
5. Envía un Pull Request

## 📄 Licencia

Este proyecto está bajo licencia MIT - ver archivo [LICENSE](LICENSE) para más detalles.

**Derechos de Autor © 2026 Kevin Aaron Herrera Claros**

## 📧 Soporte

Para preguntas, problemas o sugerencias:
- Abre un issue en GitHub
- Revisa el modal de ayuda en la aplicación para instrucciones de uso
- Consulta la consola del navegador para registros de depuración

## 🎯 Mejoras Futuras

Mejoras potenciales para futuras versiones:
- [ ] Soporte multiidioma (Inglés, Portugués, Quechua)
- [ ] Validación de número de serie en tiempo real mientras se escribe
- [ ] Modo de escaneo por lotes para múltiples billetes
- [ ] Exportar historial de escaneo (con controles de privacidad)
- [ ] Autenticación biométrica
- [ ] Escaneo de código QR para verificación adicional
- [ ] Integración con API del BCB para actualizaciones de base de datos en tiempo real
- [ ] Mejoras de accesibilidad (WCAG 2.1)

## 🙏 Reconocimientos

- **Tesseract.js** - Motor OCR de código abierto
- **Banco Central de Bolivia** - Datos de demonetización
- La comunidad boliviana por pruebas y retroalimentación

---

**Hecho con ❤️ para Bolivia**

*Última Actualización: Marzo 2026*
