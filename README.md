# 💵 Detector Billetes Demonetizados Bolivia

A Progressive Web App (PWA) designed to detect and verify Bolivian banknotes that have been demonetized using optical character recognition (OCR) and camera scanning.

![Status](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Language](https://img.shields.io/badge/language-Spanish-blue)

## 🎯 Project Overview

This application helps Bolivian citizens verify whether banknotes are demonetized by scanning the serial number using their device's camera or entering it manually. The app works entirely offline after the initial load, making it accessible to anyone with a smartphone.

**Supported Denominations:**
- 🔵 **Bs 10** (Blue) - 12 demonetized ranges
- 🟠 **Bs 20** (Orange) - 16 demonetized ranges  
- 🟣 **Bs 50** (Purple) - 10 demonetized ranges

## ✨ Features

### 📷 Camera Scanning
- Real-time video stream from device camera
- Automatic OCR using Tesseract.js for serial number recognition
- Automatic image preprocessing for improved accuracy
- Support for both front and rear cameras
- Torch/flashlight toggle for low-light conditions
- Corner guides for proper alignment

### ⌨️ Manual Entry Mode
- Manual input for denomination and serial number
- Useful when camera access is unavailable
- Form validation and error handling

### 📡 Progressive Web App (PWA)
- **Works offline** - Full functionality without internet connection
- **Installable** - Can be installed on home screen like a native app
- **Fast** - Cached assets load instantly
- **Reliable** - Service Worker ensures consistent performance

### 🎨 User Interface
- Clean, intuitive dark theme design
- Spanish language support
- Responsive design for all mobile devices
- Real-time feedback and status indicators
- Help modal with installation instructions

### 🔄 Additional Features
- Automatic update detection
- Offline indicator
- Retry logic for OCR processing
- Debug logging system
- Camera controls (flip between front/rear)

## 🚀 Quick Start

### Using the Web App

1. **Online Access**: Visit the application URL in your browser
2. **Offline Installation**: Follow the on-screen prompt or tap "Instalar" to install as an app

### Using the App

#### Scan Mode (Camera)
1. Allow camera access when prompted
2. (Optional) Select the banknote denomination (Bs 10, 20, or 50)
3. Position the serial number in the frame
4. Tap "Escanear" (Scan) button
5. View the result - DEMONETIZED (red) or VALID (green)

#### Manual Mode (Keyboard)
1. Tap the mode toggle button (⌨️) at the top
2. Select the denomination from the dropdown
3. Enter the serial number (9 digits + optional letter)
4. Tap "Verificar" (Verify) to check

## 🛠️ Technical Stack

### Frontend Technologies
- **HTML5** - Semantic markup
- **CSS3** - Responsive styling with CSS Grid and Flexbox
- **JavaScript (ES6+)** - Vanilla JS, no frameworks
- **WebRTC** - Camera access via `getUserMedia()` API

### Key Libraries
- **Tesseract.js v5** - OCR engine for text recognition
  - Language: Spanish
  - Character whitelist: Digits, letters, and spaces
  
### PWA Technologies
- **Service Worker** - Offline capability and caching strategy
- **Web App Manifest** - PWA metadata and installation support
- **Cache API** - Asset caching for offline use

## 📁 Project Structure

```
banknote-detector/
├── index.html              # Main HTML file
├── app.js                  # Application logic (1000+ lines)
│   ├── Demonetization database
│   ├── Camera functions
│   ├── OCR and scanning
│   ├── Event listeners
│   └── UI functions
├── styles.css              # Application styling
├── sw.js                   # Service Worker
├── manifest.json           # PWA manifest
├── LICENSE                 # MIT License
└── README.md              # This file
```

## 🔍 Code Architecture

### app.js Structure
- **Demonetization Database** - Serial number ranges for each denomination
- **App State** - Global application state management
- **DOM Elements** - Centralized element references
- **Initialization** - Service Worker, Camera, and Tesseract setup
- **Camera Functions** - Video stream, torch, camera switching
- **OCR Processing** - Image preprocessing and text recognition
- **Demonetization Check** - Serial number validation against ranges
- **UI Functions** - Result display, error handling, modals
- **Offline Support** - Service Worker registration and updates

## 🎓 Key Functions

### Camera Management
- `initCamera()` - Initialize video stream with optimal constraints
- `toggleCamera()` - Switch between front and rear cameras
- `toggleTorch()` - Control device flashlight

### OCR Processing
- `processFrame()` - Capture video frame and run OCR
- `parseSerialNumber()` - Extract serial from OCR text (multiple patterns)
- `parseDenomination()` - Detect denomination from OCR text
- `preprocessImage()` - Enhance image for better OCR accuracy

### Validation
- `isDemonetized()` - Check if serial number is in demonetized ranges
- `handleScan()` - Core scanning workflow
- `handleManualSubmit()` - Manual entry validation

## 🌐 Browser Compatibility

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome/Android | ✅ Full | Best experience, full PWA support |
| Firefox/Mobile | ✅ Full | Good support |
| Safari/iOS | ⚠️ Limited | PWA limitations, camera works |
| Edge | ✅ Full | PWA support |

**Requirements:**
- Modern browser with ES6+ support
- Camera permission (for scan mode)
- ~10MB bandwidth for Tesseract.js download (first load only)

## 📊 Test Cases

Included test cases in the app for verification:

| Denomination | Serial Number | Expected Result |
|-------------|--------------|-----------------|
| Bs 20 | 094421535 | 🔴 DEMONETIZED |
| Bs 10 | 265310149 | 🟢 VALID |

## 🔒 Privacy & Security

- **Client-side processing** - No data sent to external servers
- **Offline functionality** - Works without internet connection
- **No tracking** - No analytics or user tracking
- **Open source** - Code is transparent and auditable

## 🐛 Known Limitations

1. **OCR Accuracy** - Depends on:
   - Image quality and lighting
   - Serial number visibility
   - Device camera capability
   
2. **iOS Safari** - Limited PWA features compared to Android
3. **Torch Support** - Not available on all devices
4. **Spanish Language** - OCR optimized for Spanish language text

## 🚀 Installation & Development

### Installation
```bash
# Clone the repository
git clone https://github.com/yourusername/banknote-detector.git
cd banknote-detector

# No build process required - vanilla JS project
# Serve with any HTTP server:
python -m http.server 8000
# or
npx http-server
```

### Development Setup
1. Use a modern code editor (VS Code recommended)
2. Install a local server extension (Live Server)
3. Serve the files over HTTPS for camera access
4. Use browser DevTools for debugging

### Service Worker Updates
- SW automatically checks for updates every hour
- Users are notified of new versions
- Manual update via update button in notification

## 📋 Demonetization Database

The application contains official demonetization ranges from the Banco Central de Bolivia (BCB):

### Bs 10 (Blue) - 12 Ranges
- Example: 77100001-77550000

### Bs 20 (Orange) - 16 Ranges
- Example: 87280145-91646549

### Bs 50 (Purple) - 10 Ranges
- Example: 67250001-67700000

*Note: Database should be updated periodically with official BCB data*

## 🤝 Contributing

To contribute or report issues:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Submit a Pull Request

## 📄 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

**Copyright © 2026 Kevin Aaron Herrera Claros**

## 📧 Support

For questions, issues, or suggestions:
- Open an issue on GitHub
- Check the in-app help modal for usage instructions
- Review browser console for debug logs

## 🎯 Future Enhancements

Potential improvements for future versions:
- [ ] Multi-language support (English, Portuguese, Quechua)
- [ ] Real-time serial number validation during typing
- [ ] Batch scanning mode for multiple banknotes
- [ ] Export scan history (with privacy controls)
- [ ] Biometric authentication
- [ ] QR code scanning for additional verification
- [ ] Integration with BCB API for real-time database updates
- [ ] Accessibility improvements (WCAG 2.1)

## 🙏 Acknowledgments

- **Tesseract.js** - Open-source OCR engine
- **Banco Central de Bolivia** - Demonetization data
- The Bolivian community for testing and feedback

---

**Made with ❤️ for Bolivia**

*Last Updated: March 2026*
