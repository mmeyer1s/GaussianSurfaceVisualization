# Gaussian Surface Visualization

An interactive educational web application for visualizing and understanding Gaussian surfaces, electric flux, and electric fields around charged objects. This tool helps students learn about Gauss's Law through interactive visualizations and real-time calculations.

## 📚 Overview

This project provides an intuitive, visual way to understand how Gaussian surfaces can be used to calculate electric fields around:
- **Charged Spheres**: Demonstrating spherical symmetry and the 1/r² field relationship
- **Charged Cylinders**: Demonstrating cylindrical symmetry and the 1/r field relationship

## 🎯 Features

### Interactive Visualizations
- **Real-time Canvas Rendering**: Smooth animations showing electric field lines
- **Adjustable Parameters**: Interactive sliders to modify charge, radius, and Gaussian surface dimensions
- **Live Calculations**: Automatic calculation and display of electric field strength, flux, and surface area
- **Animated Field Lines**: Visual representation of electric field direction and flow

### Educational Content
- **Conceptual Explanations**: Step-by-step breakdown of Gauss's Law and electric flux
- **Mathematical Formulas**: Clear presentation of relevant equations with descriptions
- **Theory Section**: Comprehensive explanation of symmetries and applications
- **Tooltips**: Hover information on all controls explaining what each parameter represents

### User Experience
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Modern UI**: Clean, professional interface using Bootstrap 5 framework
- **Smooth Animations**: Engaging visual feedback and transitions
- **Accessible**: Clear typography and color-coded elements

## 🛠️ Technology Stack

- **HTML5**: Semantic markup
- **CSS3**: Custom styling with CSS Grid, Flexbox (LearnHW Admin matched)
- **JavaScript (ES6+)**: Interactive logic and calculations
- **Vite**: Modern build tool and dev server
- **Three.js**: 3D visualizations with OrbitControls for camera manipulation
- **Chart.js**: Enhanced 2D charting for E-field vs distance plots with gradient fills

## 📁 File Structure

```
GaussianSurfaceVisualization/
│
├── index.html          # Widget page hosting 3D visualizations, controls, and chart
├── styles.css          # LearnHW Admin matched styles with enhanced chart styling
├── main.js             # Main application logic with Three.js 3D and Chart.js
├── package.json        # npm dependencies (Three.js, Chart.js, Vite)
├── vite.config.js      # Vite configuration
└── README.md           # Project documentation (this file)
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- A modern web browser (Chrome, Firefox, Safari, or Edge)

### Installation & Running

1. **Clone or download this repository**
   ```bash
   git clone <repository-url>
   cd GaussianSurfaceVisualization
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```
   This will start Vite and open the app in your browser at `http://localhost:3000`

4. **Build for production**
   ```bash
   npm run build
   ```
   The built files will be in the `dist/` directory.

5. **Preview production build**
   ```bash
   npm run preview
   ```

### Navigate and interact
- Scroll through the sections to learn about different concepts
- Use sliders to adjust parameters (view stays at your current angle!)
- **3D Navigation**:
  - **Mouse drag**: Rotate the view
  - **Right-click drag**: Pan the view
  - **Scroll wheel**: Zoom in/out
  - **WASD**: Move camera forward/back/left/right
  - **Q/E**: Move camera up/down
  - **Reset button**: Return to default view
- Watch the real-time calculations update

## 📐 Physics Concepts Covered

### Gauss's Law
The fundamental relationship between electric flux through a closed surface and the charge enclosed:

```
Φ = Q_enclosed / ε₀
```

where:
- `Φ` is the electric flux
- `Q_enclosed` is the total charge inside the Gaussian surface
- `ε₀` = 8.854 × 10⁻¹² C²/(N·m²) is the permittivity of free space

### Charged Sphere
For a uniformly charged sphere with total charge Q, the electric field at distance r from the center (outside the sphere):

```
E = Q / (4πε₀r²)
```

This follows an inverse-square law with distance.

### Charged Cylinder
For an infinitely long cylinder with linear charge density λ (charge per unit length), the electric field at distance r from the axis:

```
E = λ / (2πε₀r)
```

This follows an inverse relationship with distance (not inverse-square).

## 🎨 Visualization Details

### Sphere Visualization
- **Red gradient**: Positive charge
- **Blue gradient**: Negative charge
- **Cyan/Green surface**: Gaussian surface (cyan when outside charge, green when inside)
- **Orange E-field vectors**: Electric field vectors originating from the charged sphere surface
- **Green dA vectors**: Area element vectors pointing outward from the Gaussian surface
- **Enhanced graph**: Logarithmic plot with gradient fill showing 1/r² behavior with orange marker for current position

### Cylinder Visualization
- **3D cylindrical view**: Rotated to show radial field pattern
- **Orange E-field vectors**: Electric field vectors radiating from the charged rod surface
- **Green dA vectors**: Area element vectors pointing outward from the Gaussian cylinder surface
- **Color coding**: Same as sphere (red for positive, blue for negative)
- **Enhanced graph**: Logarithmic plot with gradient fill showing 1/r behavior with orange marker for current position

## 🎛️ Interactive Controls

### Sphere Section
| Control | Range | Description |
|---------|-------|-------------|
| Charge (Q) | -10 to 10 nC | Total charge on the sphere |
| Sphere Radius (r) | 1 to 5 cm | Physical radius of the charged sphere |
| Gaussian Surface Radius (R) | 1 to 10 cm | Radius where field is calculated |
| Animation Speed | Paused to Fast | Controls field line animation |

### Cylinder Section
| Control | Range | Description |
|---------|-------|-------------|
| Linear Charge Density (λ) | -20 to 20 nC/m | Charge per unit length |
| Cylinder Radius (r) | 1 to 5 cm | Physical radius of the cylinder |
| Gaussian Surface Radius (R) | 1 to 10 cm | Radius where field is calculated |
| Gaussian Surface Length (L) | 0.5 to 3 m | Length of cylindrical surface |

## 💻 Code Architecture

### JavaScript Structure (`main.js`)

#### Main Module
- **Entry point**: Initializes Plotly.js 3D plots and Chart.js graph
- **Event binding**: Connects sliders to update functions
- **Responsive**: Handles window resize events

#### 3D Visualization (Plotly.js)
- `generateSphereMesh()`: Creates sphere surfaces for charged object and Gaussian surface
- `generateCylinderMesh()`: Creates cylinder surfaces
- `updateSphereViz()`: Updates sphere 3D plot with new parameters
- `updateCylinderViz()`: Updates cylinder 3D plot with new parameters
- Interactive camera controls: drag to rotate, scroll to zoom

#### Physics Calculations
- Sphere outside: `E = kQ/r²` ; inside conductor: `E = 0`
- Cylinder outside: `E = λ/(2π ε₀ r)` ; inside conductor: `E = 0`
- Unit conversions: nC→C, cm→m

#### Chart (Chart.js)
- Logarithmic x and y axes to show behavior across orders of magnitude
- Live markers show current Gaussian surface positions
- Color-coded: sphere (blue), cylinder (cyan), markers (yellow/green)

### CSS Organization

#### Layout System
- **CSS Grid & Flexbox**: Responsive layout for all screen sizes
- **Bootstrap integration**: Uses Bootstrap's grid system and components
- **Custom components**: Concept cards, formula boxes, calculation displays

#### Visual Design
- **Color scheme**: Professional blue/purple gradient theme
- **Typography**: Clear hierarchy with multiple font sizes and weights
- **Spacing**: Consistent padding and margins throughout
- **Shadows**: Layered shadows for depth and hierarchy

#### Animations
- **Keyframe animations**: Fade-in, bounce, and slide effects
- **Transitions**: Smooth hover and interaction feedback
- **Canvas animations**: Continuous animation loops using requestAnimationFrame

## 🔧 Customization

### Adjusting Physics Constants
Edit the constants at the top of `script.js`:
```javascript
const EPSILON_0 = 8.854e-12; // Permittivity of free space
const K = 8.99e9;            // Coulomb's constant
```

### Modifying Visual Appearance
Edit CSS variables in `styles.css`:
```css
:root {
    --primary-color: #2563eb;
    --secondary-color: #7c3aed;
    --success-color: #10b981;
    /* ... more variables ... */
}
```

### Canvas Dimensions
Adjust canvas size in the respective initialization functions:
```javascript
canvas.width = 800;
canvas.height = 600;
```

### Adding New Visualizations
To add a new geometry (e.g., infinite plane):
1. Add HTML section with canvas and controls in `index.html`
2. Create initialization function in `script.js`
3. Implement calculation and rendering functions
4. Add styling in `styles.css`

## 🎓 Educational Use

### Target Audience
- High school physics students (AP Physics C: E&M)
- Undergraduate physics students
- Anyone interested in understanding electromagnetism
- Teachers looking for visual demonstrations

### Learning Objectives
After using this tool, students should be able to:
1. Explain what electric flux represents
2. State and apply Gauss's Law
3. Choose appropriate Gaussian surfaces for different symmetries
4. Calculate electric fields for symmetric charge distributions
5. Understand how field strength varies with distance
6. Visualize the relationship between charge, field, and flux

## 🔌 Integration with LearnHW Admin

- This widget is designed to visually match the LearnHW Admin site exactly.
- Styles are based on the Harvard-Westlake design system with Source Sans Pro font.
- The page structure uses the same header/footer/panel layout as the admin site.

## 🧭 Developer Notes

- **Plotly.js 3D**: Provides CAD-like camera controls (drag to rotate, scroll to zoom, right-drag to pan)
- **Chart.js**: Uses log-scale for both x and y axes to show field behavior across orders of magnitude
- **Physics**: Models assume perfect conductors (E = 0 inside). Can extend for dielectrics or insulators.
- **Vite**: Fast HMR (Hot Module Replacement) during development, optimized builds for production
- All functions include inline comments explaining purpose and parameters

### Teaching Suggestions
- **Before class**: Have students explore the visualizations independently
- **During class**: Use the tool to demonstrate concepts during lecture
- **Practice problems**: Students can verify calculations using the tool
- **Conceptual questions**: Ask students to predict what happens when parameters change

## 🐛 Troubleshooting

### Canvas Not Displaying
- Ensure JavaScript is enabled in your browser
- Check browser console for errors (F12)
- Try refreshing the page

### Calculations Show "NaN" or Incorrect Values
- Verify slider values are within expected ranges
- Check that constants are properly defined
- Ensure unit conversions are applied correctly

### Tooltips Not Working
- Bootstrap JavaScript must be loaded
- Check that Bootstrap 5 CDN is accessible
- Verify tooltip initialization code runs after DOM loads

### Performance Issues
- Reduce animation speed
- Close other browser tabs
- Update graphics drivers
- Use a more modern browser

## 📝 Future Enhancements

Potential additions to consider:
- [ ] Infinite plane charge distribution
- [ ] Point charge at arbitrary locations
- [ ] Multiple charge configurations
- [ ] Electric potential visualization
- [ ] Field line density controls
- [ ] Export visualizations as images
- [ ] Interactive quiz mode
- [ ] 3D visualizations using WebGL
- [ ] Comparison mode (side-by-side geometries)

## 🤝 Contributing

To contribute to this project:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is open source and available for educational use.

## 📧 Contact & Support

For questions, suggestions, or issues:
- Open an issue in the repository
- Contact the development team
- Check documentation for common questions

## 🙏 Acknowledgments

- Physics formulas and concepts based on standard electromagnetism curricula
- Design inspiration from modern educational platforms
- Bootstrap framework for responsive UI components
- Canvas API for rendering visualizations

---

**Made with ❤️ for physics education**

*Last updated: October 2025*
