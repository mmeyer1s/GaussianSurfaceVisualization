// Main application with Three.js for 3D (with WASD controls) and Plotly for graphs
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import Plotly from 'plotly.js-dist-min';

// Physics constants
const EPSILON_0 = 8.854e-12;
const K = 1 / (4 * Math.PI * EPSILON_0);

// Unit conversions
const nanoCoulombToCoulomb = (nC) => nC * 1e-9;
const cmToM = (cm) => cm * 1e-2;

// Physics calculations
const E_sphere_outside = (Q_C, r_m) => Math.abs(K * Q_C / (r_m * r_m));
const E_sphere_inside = () => 0;
const E_sphere_insulator = (Q_C, R_m, r_m) => Math.abs(K * Q_C * r_m / (R_m * R_m * R_m));
const E_cylinder_outside = (lambda_Cm, r_m) => Math.abs(lambda_Cm / (2 * Math.PI * EPSILON_0 * r_m));
const E_cylinder_inside = () => 0;
const E_cylinder_insulator = (lambda_Cm, a_m, r_m) => Math.abs(lambda_Cm * r_m / (2 * Math.PI * EPSILON_0 * a_m * a_m));

// Format numbers
function formatNumber(v) {
  if (!isFinite(v)) return '—';
  if (v === 0) return '0';
  if (Math.abs(v) >= 1000) return v.toExponential(2);
  if (Math.abs(v) >= 1) return v.toFixed(2);
  if (Math.abs(v) >= 0.001) return v.toFixed(4);
  return v.toExponential(2);
}

// Check which section is most centered in viewport
function getActiveSection() {
  const sphereSection = document.querySelector('.panel:nth-of-type(2)');
  const cylinderSection = document.querySelector('.panel:nth-of-type(3)');
  
  const getCenter = (el) => {
    const rect = el.getBoundingClientRect();
    const viewportCenter = window.innerHeight / 2;
    const elementCenter = rect.top + rect.height / 2;
    return Math.abs(viewportCenter - elementCenter);
  };
  
  const sphereDist = getCenter(sphereSection);
  const cylinderDist = getCenter(cylinderSection);
  
  return sphereDist < cylinderDist ? 'sphere' : 'cylinder';
}

// Three.js Scene Manager
class Scene3D {
  constructor(containerId, onReset) {
    this.containerId = containerId;
    this.container = document.getElementById(containerId);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.01, 1000);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.controls = null;
    this.objects = [];
    this.arrows = []; // E-field and dA vectors
    this.keys = {};
    this.resetCallback = onReset;
    this.defaultCameraPos = null;
    this.defaultTarget = null;
    this.isActive = false; // Track if this scene is currently being controlled
    
    this.init();
  }

  init() {
    // Renderer setup
    const rect = this.container.getBoundingClientRect();
    this.renderer.setSize(rect.width, rect.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0xf4f6f8, 1);
    this.container.appendChild(this.renderer.domElement);

    // Camera - better starting positions
    const isSphere = this.containerId.includes('sphere');
    const cameraDistance = isSphere ? 0.25 : 0.35;
    const camPos = isSphere 
      ? new THREE.Vector3(cameraDistance * 1.3, cameraDistance * 0.7, cameraDistance * 1.1)
      : new THREE.Vector3(0, cameraDistance * 1.2, cameraDistance * 0.4); // Side view for cylinder
    
    this.camera.position.copy(camPos);
    this.camera.lookAt(0, 0, 0);
    this.defaultCameraPos = camPos.clone();
    this.defaultTarget = new THREE.Vector3(0, 0, 0);

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.8);
    this.scene.add(ambient);
    const directional = new THREE.DirectionalLight(0xffffff, 0.6);
    directional.position.set(5, 5, 5);
    this.scene.add(directional);
    const directional2 = new THREE.DirectionalLight(0xffffff, 0.4);
    directional2.position.set(-5, -3, -5);
    this.scene.add(directional2);
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.2);
    fillLight.position.set(0, -5, 0);
    this.scene.add(fillLight);

    // Add 3D grid and axes
    const gridSize = 1;
    const gridDivisions = 10;
    const gridHelper = new THREE.GridHelper(gridSize, gridDivisions, 0xcccccc, 0xe0e0e0);
    gridHelper.position.y = -gridSize / 2;
    this.scene.add(gridHelper);
    
    const axesHelper = new THREE.AxesHelper(gridSize * 0.6);
    this.scene.add(axesHelper);

    // OrbitControls with reduced sensitivity
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = true;
    this.controls.panSpeed = 0.5;
    this.controls.enableZoom = true;
    this.controls.zoomSpeed = 0.6;
    this.controls.rotateSpeed = 0.4;
    this.controls.minDistance = 0.1;
    this.controls.maxDistance = 20;

    // Keyboard controls
    this.setupKeyboardControls();
    this.setupMouseTracking();
    this.animate();
  }

  setupKeyboardControls() {
    window.addEventListener('keydown', (e) => {
      if (this.isActive) {
        this.keys[e.key.toLowerCase()] = true;
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });
  }

  setupMouseTracking() {
    // Track when mouse enters/leaves the canvas
    this.container.addEventListener('mouseenter', () => {
      this.isActive = true;
    });
    this.container.addEventListener('mouseleave', () => {
      this.isActive = false;
      // Clear all keys when leaving
      this.keys = {};
    });
    
    // Disable controls when not active
    this.renderer.domElement.addEventListener('mousedown', (e) => {
      this.isActive = true;
    });
  }

  updateCameraFromKeys() {
    // Only update if this scene is active
    if (!this.isActive) return;
    
    const speed = 0.04; // Further reduced sensitivity
    const direction = new THREE.Vector3();
    const right = new THREE.Vector3();

    this.camera.getWorldDirection(direction);
    right.crossVectors(this.camera.up, direction).normalize();

    // WASD movement (W = forward, S = backward, A = left, D = right)
    if (this.keys['w']) {
      this.camera.position.addScaledVector(direction, speed);
      this.controls.target.addScaledVector(direction, speed);
    }
    if (this.keys['s']) {
      this.camera.position.addScaledVector(direction, -speed);
      this.controls.target.addScaledVector(direction, -speed);
    }
    if (this.keys['a']) {
      this.camera.position.addScaledVector(right, speed);
      this.controls.target.addScaledVector(right, speed);
    }
    if (this.keys['d']) {
      this.camera.position.addScaledVector(right, -speed);
      this.controls.target.addScaledVector(right, -speed);
    }
    if (this.keys['q']) {
      this.camera.position.y += speed;
      this.controls.target.y += speed;
    }
    if (this.keys['e']) {
      this.camera.position.y -= speed;
      this.controls.target.y -= speed;
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.updateCameraFromKeys();
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  clear() {
    this.objects.forEach(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
      this.scene.remove(obj);
    });
    this.objects = [];
    
    this.arrows.forEach(arrow => this.scene.remove(arrow));
    this.arrows = [];
  }

  addObject(mesh) {
    this.scene.add(mesh);
    this.objects.push(mesh);
  }
  
  addArrow(arrow) {
    this.scene.add(arrow);
    this.arrows.push(arrow);
  }

  resetCamera() {
    if (this.defaultCameraPos) {
      this.camera.position.copy(this.defaultCameraPos);
    }
    if (this.defaultTarget) {
      this.controls.target.copy(this.defaultTarget);
    }
    this.controls.update();
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    this.camera.aspect = rect.width / rect.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(rect.width, rect.height);
  }
}

// Create sphere
function createSphere(radius, color, opacity = 0.7) {
  const geometry = new THREE.SphereGeometry(radius, 64, 48);
  const material = new THREE.MeshPhysicalMaterial({
    color,
    transparent: true,
    opacity,
    roughness: 0.3,
    metalness: 0.1,
    clearcoat: 0.3,
    side: THREE.DoubleSide
  });
  return new THREE.Mesh(geometry, material);
}

// Create cylinder
function createCylinder(radius, length, color, opacity = 0.7) {
  const geometry = new THREE.CylinderGeometry(radius, radius, length, 64, 1);
  const material = new THREE.MeshPhysicalMaterial({
    color,
    transparent: true,
    opacity,
    roughness: 0.3,
    metalness: 0.1,
    clearcoat: 0.3,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.z = Math.PI / 2;
  return mesh;
}

// Create E-field vectors for sphere (originating from charge surface, magnitude scaled by field strength)
function createSphereFieldVectors(chargeRadius, gaussianRadius, fieldStrength, numVectors = 12) {
  const vectors = [];
  const baseLength = Math.max(gaussianRadius - chargeRadius, chargeRadius * 0.3);
  const scaleFactor = Math.min(Math.log10(Math.abs(fieldStrength) + 1) / 5, 2);
  const arrowLength = baseLength * (0.5 + scaleFactor * 0.5);
  
  for (let i = 0; i < numVectors; i++) {
    const theta = (i / numVectors) * Math.PI * 2;
    for (let j = 0; j < numVectors / 2; j++) {
      const phi = (j / (numVectors / 2)) * Math.PI;
      // Origin at charged object surface
      const origin = new THREE.Vector3(
        chargeRadius * Math.sin(phi) * Math.cos(theta),
        chargeRadius * Math.sin(phi) * Math.sin(theta),
        chargeRadius * Math.cos(phi)
      );
      const direction = origin.clone().normalize();
      const arrow = new THREE.ArrowHelper(direction, origin, arrowLength, 0xff6b00, arrowLength * 0.2, arrowLength * 0.15);
      vectors.push(arrow);
    }
  }
  return vectors;
}

// Create dA vectors for sphere
function createSphereDAvectors(radius, numVectors = 8) {
  const vectors = [];
  const arrowLength = radius * 0.25;
  
  for (let i = 0; i < numVectors; i++) {
    const theta = (i / numVectors) * Math.PI * 2;
    for (let j = 0; j < numVectors / 2; j++) {
      const phi = (j / (numVectors / 2)) * Math.PI;
      const pos = new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      );
      const normal = pos.clone().normalize();
      const arrow = new THREE.ArrowHelper(normal, pos, arrowLength, 0x10b981, arrowLength * 0.2, arrowLength * 0.15);
      vectors.push(arrow);
    }
  }
  return vectors;
}

// Create E-field vectors for cylinder (originating from charge surface, magnitude scaled)
function createCylinderFieldVectors(chargeRadius, gaussianRadius, length, fieldStrength, numCircles = 6, numPerCircle = 10) {
  const vectors = [];
  const baseLength = Math.max(gaussianRadius - chargeRadius, chargeRadius * 0.3);
  const scaleFactor = Math.min(Math.log10(Math.abs(fieldStrength) + 1) / 5, 2);
  const arrowLength = baseLength * (0.5 + scaleFactor * 0.5);
  
  for (let i = 0; i < numCircles; i++) {
    const x = -length / 2 + (i / (numCircles - 1)) * length; // x because rotated
    for (let j = 0; j < numPerCircle; j++) {
      const theta = (j / numPerCircle) * Math.PI * 2;
      // Cylinder is rotated 90° around Z, so it lies along X-axis
      // Origin at charged object surface
      const y = chargeRadius * Math.cos(theta);
      const z = chargeRadius * Math.sin(theta);
      const origin = new THREE.Vector3(x, y, z);
      const direction = new THREE.Vector3(0, Math.cos(theta), Math.sin(theta)).normalize();
      const arrow = new THREE.ArrowHelper(direction, origin, arrowLength, 0xff6b00, arrowLength * 0.2, arrowLength * 0.15);
      vectors.push(arrow);
    }
  }
  return vectors;
}

// Create dA vectors for cylinder (positioned correctly on rotated cylinder)
function createCylinderDAvectors(radius, length, numCircles = 5, numPerCircle = 8) {
  const vectors = [];
  const arrowLength = radius * 0.22;
  
  for (let i = 0; i < numCircles; i++) {
    const x = -length / 2 + (i / (numCircles - 1)) * length;
    for (let j = 0; j < numPerCircle; j++) {
      const theta = (j / numPerCircle) * Math.PI * 2;
      // Position on cylinder surface (rotated to lie along X-axis)
      const y = radius * Math.cos(theta);
      const z = radius * Math.sin(theta);
      const pos = new THREE.Vector3(x, y, z);
      // Normal points radially outward in YZ plane
      const normal = new THREE.Vector3(0, Math.cos(theta), Math.sin(theta)).normalize();
      const arrow = new THREE.ArrowHelper(normal, pos, arrowLength, 0x10b981, arrowLength * 0.2, arrowLength * 0.15);
      vectors.push(arrow);
    }
  }
  return vectors;
}

let sphereScene, cylinderScene;

// Initialize sphere chart with Plotly
function initSphereChart() {
  const layout = {
    title: 'Sphere: E(r) vs Distance',
    xaxis: {
      title: 'Distance r (m)',
      type: 'log',
      gridcolor: '#e5e7eb',
      tickformat: '.3f',
    },
    yaxis: {
      title: 'Electric Field E (N/C)',
      type: 'log',
      gridcolor: '#e5e7eb',
      tickformat: '.2f',
    },
    font: { family: 'Source Sans Pro', size: 12 },
    plot_bgcolor: '#ffffff',
    paper_bgcolor: '#f8f9fa',
    margin: { l: 60, r: 30, t: 40, b: 50 },
  };
  
  Plotly.newPlot('sphereChart', [], layout, {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['lasso2d', 'select2d']
  });
}

// Initialize cylinder chart with Plotly
function initCylinderChart() {
  const layout = {
    title: 'Cylinder: E(r) vs Distance',
    xaxis: {
      title: 'Distance r (m)',
      type: 'log',
      gridcolor: '#e5e7eb',
      tickformat: '.3f',
    },
    yaxis: {
      title: 'Electric Field E (N/C)',
      type: 'log',
      gridcolor: '#e5e7eb',
      tickformat: '.2f',
    },
    font: { family: 'Source Sans Pro', size: 12 },
    plot_bgcolor: '#ffffff',
    paper_bgcolor: '#f8f9fa',
    margin: { l: 60, r: 30, t: 40, b: 50 },
  };
  
  Plotly.newPlot('cylinderChart', [], layout, {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['lasso2d', 'select2d']
  });
}

// Helper function to format numbers for display
function formatAxisNumber(value) {
  if (value === 0) return '0';
  if (value >= 1000) return value.toFixed(0);
  if (value >= 100) return value.toFixed(1);
  if (value >= 1) return value.toFixed(2);
  if (value >= 0.01) return value.toFixed(3);
  return value.toFixed(4);
}

// Update sphere visualization
function updateSphereViz() {
  const Q_nC = parseFloat(document.getElementById('sphereCharge').value);
  const R_cm = parseFloat(document.getElementById('sphereRadius').value);
  const r_cm = parseFloat(document.getElementById('sphereGaussian').value);
  const isConductor = document.getElementById('sphereConductor').checked;
  const showField = document.getElementById('sphereShowField').checked;
  const showDA = document.getElementById('sphereShowDA').checked;

  const Q_C = nanoCoulombToCoulomb(Q_nC);
  const R_m = cmToM(R_cm);
  const r_m = cmToM(r_cm);
  const isPositive = Q_nC >= 0;
  const solidColor = isPositive ? 0xff6666 : 0x668cff;
  const gaussianColor = r_m < R_m ? 0x22c55e : 0x00ffff;

  // Calculate field at Gaussian surface
  let fieldAtSurface;
  if (r_m < R_m) {
    fieldAtSurface = isConductor ? 0 : E_sphere_insulator(Q_C, R_m, r_m);
  } else {
    fieldAtSurface = E_sphere_outside(Q_C, r_m);
  }

  sphereScene.clear();
  
  const chargedSphere = createSphere(R_m, solidColor, 0.75);
  sphereScene.addObject(chargedSphere);
  
  const gaussianSphere = createSphere(r_m, gaussianColor, 0.35);
  sphereScene.addObject(gaussianSphere);
  
  // E-field vectors originating from charge surface
  if (showField && fieldAtSurface > 0) {
    const vectors = createSphereFieldVectors(R_m, r_m, fieldAtSurface, 10);
    vectors.forEach(v => sphereScene.addArrow(v));
  }
  
  // dA vectors
  if (showDA) {
    const vectors = createSphereDAvectors(r_m, 8);
    vectors.forEach(v => sphereScene.addArrow(v));
  }
  
  // Update chart
  updateSphereChart(Q_nC, R_cm, r_cm, isConductor);
}

// Update cylinder visualization
function updateCylinderViz() {
  const lambda_nC = parseFloat(document.getElementById('cylinderLambda').value);
  const a_cm = parseFloat(document.getElementById('cylinderRadius').value);
  const r_cm = parseFloat(document.getElementById('cylinderGaussian').value);
  const L_m = parseFloat(document.getElementById('cylinderLength').value);
  const isConductor = document.getElementById('cylinderConductor').checked;
  const showField = document.getElementById('cylinderShowField').checked;
  const showDA = document.getElementById('cylinderShowDA').checked;

  const lambda_Cm = nanoCoulombToCoulomb(lambda_nC);
  const a_m = cmToM(a_cm);
  const r_m = cmToM(r_cm);
  const isPositive = lambda_nC >= 0;
  const solidColor = isPositive ? 0xff6666 : 0x668cff;
  const gaussianColor = r_m < a_m ? 0x22c55e : 0x00ffff;

  // Calculate field at Gaussian surface
  let fieldAtSurface;
  if (r_m < a_m) {
    fieldAtSurface = isConductor ? 0 : E_cylinder_insulator(lambda_Cm, a_m, r_m);
  } else {
    fieldAtSurface = E_cylinder_outside(lambda_Cm, r_m);
  }

  cylinderScene.clear();
  
  const rodLength = Math.max(L_m * 2.8, 3);
  const chargedRod = createCylinder(a_m, rodLength, solidColor, 0.75);
  cylinderScene.addObject(chargedRod);
  
  const gaussianCylinder = createCylinder(r_m, L_m, gaussianColor, 0.35);
  cylinderScene.addObject(gaussianCylinder);
  
  // E-field vectors originating from charge surface
  if (showField && fieldAtSurface > 0) {
    const vectors = createCylinderFieldVectors(a_m, r_m, L_m, fieldAtSurface, 6, 10);
    vectors.forEach(v => cylinderScene.addArrow(v));
  }
  
  // dA vectors
  if (showDA) {
    const vectors = createCylinderDAvectors(r_m, L_m, 5, 8);
    vectors.forEach(v => cylinderScene.addArrow(v));
  }
  
  // Update chart
  updateCylinderChart(lambda_nC, a_cm, r_cm, L_m, isConductor);
}

// Update sphere chart with Plotly
function updateSphereChart(Q_nC, R_cm, r_cm, isConductor) {
  const Q_C = nanoCoulombToCoulomb(Q_nC);
  const R_m = cmToM(R_cm);
  const r_m = cmToM(r_cm);
  
  // Fixed axis ranges - logarithmic spacing to show 1/r² clearly
  const rMin = 0.001;  // 1mm (log scale can't start at 0)
  const rMax = 0.2;    // 20cm (covers the slider range)
  const points = 200;
  const rVals = Array.from({ length: points }, (_, i) => rMin * Math.pow(rMax / rMin, i / (points - 1)));

  const xData = [];
  const yData = [];
  
  rVals.forEach((r) => {
    let E;
    if (r < R_m) {
      E = isConductor ? 0.1 : Math.max(E_sphere_insulator(Q_C, R_m, r), 0.1);
    } else {
      E = Math.max(E_sphere_outside(Q_C, r), 0.1);
    }
    xData.push(r);
    yData.push(E);
  });

  // Calculate marker position
  const markerE = r_m < R_m 
    ? (isConductor ? 0.1 : Math.max(E_sphere_insulator(Q_C, R_m, r_m), 0.1))
    : Math.max(E_sphere_outside(Q_C, r_m), 0.1);

  const traces = [
    {
      x: xData,
      y: yData,
      type: 'scatter',
      mode: 'lines',
      name: 'Sphere E(r)',
      line: { color: '#3b82f6', width: 3 },
      hovertemplate: 'r: %{x:.4f} m<br>E: %{y:.2f} N/C<extra></extra>'
    },
    {
      x: [r_m],
      y: [markerE],
      type: 'scatter',
      mode: 'markers',
      name: 'Gaussian Surface',
      marker: { color: '#f59e0b', size: 12, line: { color: '#fff', width: 2 } },
      hovertemplate: 'r: %{x:.4f} m<br>E: %{y:.2f} N/C<extra></extra>'
    }
  ];

  Plotly.react('sphereChart', traces, {
    title: 'Sphere: E(r) vs Distance',
    xaxis: {
      title: 'Distance r (m)',
      type: 'log',
      range: [Math.log10(rMin), Math.log10(rMax)],
      gridcolor: '#e5e7eb',
      tickformat: '.3f',
    },
    yaxis: {
      title: 'Electric Field E (N/C)',
      type: 'log',
      gridcolor: '#e5e7eb',
      tickformat: '.2f',
    },
    font: { family: 'Source Sans Pro', size: 12 },
    plot_bgcolor: '#ffffff',
    paper_bgcolor: '#f8f9fa',
    margin: { l: 60, r: 30, t: 40, b: 50 },
  });
}

// Update cylinder chart
function updateCylinderChart(lambda_nC, a_cm, r_cm, L_m, isConductor) {
  if (!cylinderChart) return;
  
  const lambda_Cm = nanoCoulombToCoulomb(lambda_nC);
  const a_m = cmToM(a_cm);
  const r_m = cmToM(r_cm);
  
  // Fixed axis ranges - logarithmic spacing to show 1/r clearly
  const rMin = 0.001;  // 1mm (log scale can't start at 0)
  const rMax = 0.3;    // 30cm (covers the slider range)
  const points = 200;
  const rVals = Array.from({ length: points }, (_, i) => rMin * Math.pow(rMax / rMin, i / (points - 1)));

  const data = rVals.map((r) => {
    let E;
    if (r < a_m) {
      E = isConductor ? 0.1 : Math.max(E_cylinder_insulator(lambda_Cm, a_m, r), 0.1);
    } else {
      E = Math.max(E_cylinder_outside(lambda_Cm, r), 0.1);
    }
    return { x: r, y: E };
  });

  const marker = [{
    x: r_m,
    y: r_m < a_m 
      ? (isConductor ? 0.1 : Math.max(E_cylinder_insulator(lambda_Cm, a_m, r_m), 0.1))
      : Math.max(E_cylinder_outside(lambda_Cm, r_m), 0.1)
  }];

  cylinderChart.data.datasets[0].data = data;
  cylinderChart.data.datasets[1].data = marker;
  
  // Set fixed axis limits
  cylinderChart.options.scales.x.min = rMin;
  cylinderChart.options.scales.x.max = rMax;
  cylinderChart.options.scales.y.min = 0.1;
  
  cylinderChart.update('none');
}

// Update sphere readouts
function updateSphereReadouts() {
  const Q_nC = parseFloat(document.getElementById('sphereCharge').value);
  const R_cm = parseFloat(document.getElementById('sphereRadius').value);
  const r_cm = parseFloat(document.getElementById('sphereGaussian').value);
  const isConductor = document.getElementById('sphereConductor').checked;
  
  document.getElementById('sphereChargeVal').textContent = Q_nC.toFixed(1);
  document.getElementById('sphereRadiusVal').textContent = R_cm.toFixed(1);
  document.getElementById('sphereGaussianVal').textContent = r_cm.toFixed(1);

  const Q_C = nanoCoulombToCoulomb(Q_nC);
  const R_m = cmToM(R_cm);
  const r_m = cmToM(r_cm);
  
  let sphereE;
  if (r_m < R_m) {
    sphereE = isConductor ? E_sphere_inside() : E_sphere_insulator(Q_C, R_m, r_m);
  } else {
    sphereE = E_sphere_outside(Q_C, r_m);
  }
  document.getElementById('sphereEVal').textContent = `${formatNumber(sphereE)} N/C`;
}

// Update cylinder readouts
function updateCylinderReadouts() {
  const lambda_nC = parseFloat(document.getElementById('cylinderLambda').value);
  const a_cm = parseFloat(document.getElementById('cylinderRadius').value);
  const r_cm = parseFloat(document.getElementById('cylinderGaussian').value);
  const L_m = parseFloat(document.getElementById('cylinderLength').value);
  const isConductor = document.getElementById('cylinderConductor').checked;

  document.getElementById('cylinderLambdaVal').textContent = lambda_nC.toFixed(1);
  document.getElementById('cylinderRadiusVal').textContent = a_cm.toFixed(1);
  document.getElementById('cylinderGaussianVal').textContent = r_cm.toFixed(1);
  document.getElementById('cylinderLengthVal').textContent = L_m.toFixed(1);

  const lambda_Cm = nanoCoulombToCoulomb(lambda_nC);
  const a_m = cmToM(a_cm);
  const r_m = cmToM(r_cm);
  
  let cylinderE;
  if (r_m < a_m) {
    cylinderE = isConductor ? E_cylinder_inside() : E_cylinder_insulator(lambda_Cm, a_m, r_m);
  } else {
    cylinderE = E_cylinder_outside(lambda_Cm, r_m);
  }
  document.getElementById('cylinderEVal').textContent = `${formatNumber(cylinderE)} N/C`;
}

// Initialize
function init() {
  sphereScene = new Scene3D('sphereCanvas');
  cylinderScene = new Scene3D('cylinderCanvas');

  initSphereChart();
  initCylinderChart();

  // Sphere controls - only update sphere
  document.querySelectorAll('.sphere-control').forEach((input) => {
    input.addEventListener('input', () => {
      updateSphereReadouts();
      updateSphereViz();
    });
  });

  // Cylinder controls - only update cylinder
  document.querySelectorAll('.cylinder-control').forEach((input) => {
    input.addEventListener('input', () => {
      updateCylinderReadouts();
      updateCylinderViz();
    });
  });

  // Reset buttons
  document.getElementById('resetSphereView')?.addEventListener('click', () => {
    sphereScene.resetCamera();
  });
  
  document.getElementById('resetCylinderView')?.addEventListener('click', () => {
    cylinderScene.resetCamera();
  });

  // Window resize
  window.addEventListener('resize', () => {
    sphereScene.resize();
    cylinderScene.resize();
  });

  // Initial render
  updateSphereReadouts();
  updateSphereViz();
  updateCylinderReadouts();
  updateCylinderViz();
}

// Start when DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
