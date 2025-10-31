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

**Conducting Sphere:**
- **Inside (r < R)**: `E = 0` (all charge resides on surface)
- **Outside (r ≥ R)**: `E = kQ/r² = Q/(4πε₀r²)` (inverse-square law)
- **Discontinuous at surface**: Sharp jump from 0 to `kQ/R²`

**Insulating Sphere (uniformly charged volume):**
- **Inside (r < R)**: `E = kQr/R³ = Qr/(4πε₀R³)` (linear increase from center)
- **Outside (r ≥ R)**: `E = kQ/r² = Q/(4πε₀r²)` (inverse-square law)
- **Continuous at surface**: Both formulas give `E = kQ/R²` at r = R

### Charged Cylinder

**Conducting Cylinder:**
- **Inside (r < a)**: `E = 0` (all charge resides on surface)
- **Outside (r ≥ a)**: `E = λ/(2πε₀r)` (inverse relationship)
- **Discontinuous at surface**: Sharp jump from 0 to `λ/(2πε₀a)`

**Insulating Cylinder (uniformly charged volume):**
- **Inside (r < a)**: `E = λr/(2πε₀a²)` (linear increase from axis)
- **Outside (r ≥ a)**: `E = λ/(2πε₀r)` (inverse relationship)
- **Continuous at surface**: Both formulas give `E = λ/(2πε₀a)` at r = a

**Key Differences:**
- **Conductor**: E = 0 inside, discontinuous jump at surface
- **Insulator**: E increases linearly inside, smooth continuous transition at surface

## 🎨 Visualization Details

### Sphere Visualization
- **Red gradient**: Positive charge
- **Blue gradient**: Negative charge
- **Cyan/Green surface**: Gaussian surface (cyan when outside charge, green when inside)
- **Orange E-field vectors**: Electric field vectors originating from the charged sphere surface
- **Green dA vectors**: Area element vectors pointing outward from the Gaussian surface
- **Enhanced graph**: Logarithmic plot with gradient fill and decimal notation showing:
  - **Conductor mode**: Flat line near zero inside sphere (r < R), then sharp jump to steep 1/r² decrease outside
  - **Insulator mode**: Linear increase from center to surface (r < R), then steep 1/r² decrease outside (appears as straight line on log-log scale)
  - **Orange marker**: Current Gaussian surface position
  - **Axes**: Log scale with decimal notation (e.g., 0.050 m, not 5×10⁻² m) for clarity

### Cylinder Visualization
- **3D cylindrical view**: Rotated to show radial field pattern
- **Orange E-field vectors**: Electric field vectors radiating from the charged rod surface
- **Green dA vectors**: Area element vectors pointing outward from the Gaussian cylinder surface
- **Color coding**: Same as sphere (red for positive, blue for negative)
- **Enhanced graph**: Logarithmic plot with gradient fill and decimal notation showing:
  - **Conductor mode**: Flat line near zero inside cylinder (r < a), then sharp jump to 1/r decrease outside (appears as straight line on log-log scale)
  - **Insulator mode**: Linear increase from axis to surface (r < a), then 1/r decrease outside
  - **Orange marker**: Current Gaussian surface position
  - **Axes**: Log scale with decimal notation (e.g., 0.050 m, not 5×10⁻² m) for clarity

## 🎛️ Interactive Controls

### Sphere Section
| Control | Range | Description |
|---------|-------|-------------|
| Charge (Q) | -10 to 10 nC | Total charge on the sphere |
| Sphere Radius (r) | 1 to 10 cm | Physical radius of the charged sphere |
| Gaussian Surface Radius (R) | 0.5 to 20 cm | Radius where field is calculated |
| Conductor Toggle | Checkbox | Enable/disable conductor mode (E=0 inside) |
| Show E-field | Checkbox | Display electric field vectors from charge |
| Show dA | Checkbox | Display area element vectors on Gaussian surface |

### Cylinder Section
| Control | Range | Description |
|---------|-------|-------------|
| Linear Charge Density (λ) | -20 to 20 nC/m | Charge per unit length |
| Cylinder Radius (r) | 1 to 10 cm | Physical radius of the cylinder |
| Gaussian Surface Radius (R) | 0.5 to 30 cm | Radius where field is calculated |
| Gaussian Surface Length (L) | 0.2 to 3 m | Length of cylindrical surface |
| Conductor Toggle | Checkbox | Enable/disable conductor mode (E=0 inside) |
| Show E-field | Checkbox | Display electric field vectors from charge |
| Show dA | Checkbox | Display area element vectors on Gaussian surface |

## 💻 Code Architecture

### JavaScript Structure (`main.js`)

#### Main Module
- **Entry point**: Initializes Three.js 3D scenes and Chart.js graphs
- **Event binding**: Connects sliders to update functions
- **Responsive**: Handles window resize events

#### 3D Visualization (Three.js)
- `Scene3D`: Main class managing Three.js scenes with OrbitControls
- `createSphere()`: Creates sphere meshes for charged object and Gaussian surface
- `createCylinder()`: Creates cylinder meshes
- `createSphereFieldVectors()`: Generates E-field vectors originating from sphere surface
- `createSphereDAvectors()`: Generates dA vectors on Gaussian sphere surface
- `createCylinderFieldVectors()`: Generates E-field vectors originating from cylinder surface
- `createCylinderDAvectors()`: Generates dA vectors on Gaussian cylinder surface
- `updateSphereViz()`: Updates sphere 3D plot with new parameters
- `updateCylinderViz()`: Updates cylinder 3D plot with new parameters
- Interactive camera controls: WASD/QE keys, drag to rotate, scroll to zoom

#### Physics Calculations
- Sphere outside: `E = kQ/r²` ; inside conductor: `E = 0`
- Sphere insulator: `E = kQr/R³` (inside)
- Cylinder outside: `E = λ/(2π ε₀ r)` ; inside conductor: `E = 0`
- Cylinder insulator: `E = λr/(2π ε₀ a²)` (inside)
- Unit conversions: nC→C, cm→m

#### Chart (Chart.js)
- Logarithmic x and y axes to show behavior across orders of magnitude
- Gradient fill backgrounds for visual appeal
- Live markers (orange circles) show current Gaussian surface positions
- Color-coded: sphere (blue), cylinder (cyan), markers (orange)
- Enhanced tooltips and legends with custom styling

### CSS Organization

#### Layout System
- **CSS Grid**: Responsive 3-column layout for visualization, controls, and charts
- **Harvard-Westlake styling**: Matches LearnHW Admin design system
- **Custom components**: Enhanced chart cards with hover effects

#### Visual Design
- **Color scheme**: Professional Harvard-Westlake color palette
- **Typography**: Source Sans Pro font family
- **Spacing**: Consistent padding and margins throughout
- **Shadows**: Layered shadows for depth and hierarchy

#### Animations
- **Transitions**: Smooth hover and interaction feedback
- **3D animations**: Continuous rendering using requestAnimationFrame
- **Chart animations**: Smooth easing for data updates

## 🔧 Customization

### Adjusting Physics Constants
Edit the constants at the top of `main.js`:
```javascript
const EPSILON_0 = 8.854e-12; // Permittivity of free space
const K = 1 / (4 * Math.PI * EPSILON_0); // Coulomb's constant
```

### Modifying Visual Appearance
Edit CSS variables in `styles.css`:
```css
:root {
    --hw-red: #c8102e;
    --hw-gold: #f0b323;
    /* ... more variables ... */
}
```

### Vector Appearance
Adjust vector creation in the respective functions:
```javascript
// E-field vector color: 0xff6b00 (orange)
// dA vector color: 0x10b981 (green)
```

### Adding New Visualizations
To add a new geometry (e.g., infinite plane):
1. Add HTML section with canvas and controls in `index.html`
2. Create Scene3D instance in `main.js`
3. Implement vector generation and update functions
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
7. Distinguish between E-field vectors (from charge) and dA vectors (on Gaussian surface)

## 🔌 Integration with LearnHW Admin

- This widget is designed to visually match the LearnHW Admin site exactly.
- Styles are based on the Harvard-Westlake design system with Source Sans Pro font.
- The page structure uses the same header/footer/panel layout as the admin site.

## 🧭 Developer Notes

### Recent Updates (Latest)
- **Vector visualization fix**: E-field vectors now correctly originate from the charged object surface (not the Gaussian surface)
- **dA vectors**: Remain on the Gaussian surface as area elements
- **Graph overhaul**: Enhanced charts with:
  - Gradient fill backgrounds
  - Better colors and borders
  - Improved legends and tooltips
  - Professional styling matching Harvard-Westlake design
  - Orange circular markers for Gaussian surface position
  - Smoother animations

### Technical Details
- **Three.js 3D**: Provides CAD-like camera controls (drag to rotate, scroll to zoom, WASD for movement)
- **Chart.js**: Uses log-scale for both x and y axes to show field behavior across orders of magnitude
- **Physics**: Models assume perfect conductors (E = 0 inside). Can extend for dielectrics or insulators.
- **Vite**: Fast HMR (Hot Module Replacement) during development, optimized builds for production
- All functions include inline comments explaining purpose and parameters

### Teaching Suggestions
- **Before class**: Have students explore the visualizations independently
- **During class**: Use the tool to demonstrate concepts during lecture
- **Practice problems**: Students can verify calculations using the tool
- **Conceptual questions**: Ask students to predict what happens when parameters change
- **Vector understanding**: Toggle vectors on/off to help students distinguish E-field vs dA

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
