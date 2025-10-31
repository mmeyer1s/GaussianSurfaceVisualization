// Main application with Three.js for 3D (with WASD controls) and Chart.js for graphs
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import Chart from 'chart.js/auto';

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
    this.animate();
  }

  setupKeyboardControls() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });
  }

  updateCameraFromKeys() {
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
let sphereChart, cylinderChart;

// Initialize sphere chart
function initSphereChart() {
  const ctx = document.getElementById('sphereChart').getContext('2d');
  sphereChart = createChart(ctx, 'Sphere E(r)', '#3b82f6');
}

// Initialize cylinder chart
function initCylinderChart() {
  const ctx = document.getElementById('cylinderChart').getContext('2d');
  cylinderChart = createChart(ctx, 'Line Charge E(r)', '#06b6d4');
}

// Create chart helper with enhanced styling
function createChart(ctx, label, color) {
  // Create gradient for fill
  const canvas = ctx.canvas;
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, color.replace(')', ', 0.3)').replace('rgb', 'rgba'));
  gradient.addColorStop(0.5, color.replace(')', ', 0.15)').replace('rgb', 'rgba'));
  gradient.addColorStop(1, color.replace(')', ', 0.02)').replace('rgb', 'rgba'));
  
  return new Chart(ctx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [
        {
          label: label,
          data: [],
          borderColor: color,
          backgroundColor: gradient,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBorderWidth: 2,
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: color,
          borderWidth: 3.5,
          tension: 0.1,
          fill: true,
          order: 2,
        },
        {
          label: 'Gaussian Surface Position',
          data: [],
          borderColor: '#f59e0b',
          backgroundColor: '#fff',
          pointRadius: 8,
          pointHoverRadius: 10,
          pointBorderWidth: 3,
          pointBorderColor: '#f59e0b',
          pointBackgroundColor: '#fff',
          pointStyle: 'circle',
          showLine: false,
          order: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', axis: 'x', intersect: false },
      animation: {
        duration: 300,
        easing: 'easeInOutQuart'
      },
      scales: {
        x: {
          type: 'logarithmic',
          title: {
            display: true,
            text: 'Distance r (m)',
            color: '#1f2937',
            font: { size: 14, weight: '700', family: 'Source Sans Pro' },
            padding: { top: 10 }
          },
          grid: { 
            color: 'rgba(0,0,0,0.06)', 
            lineWidth: 1.5,
            drawBorder: true,
            borderWidth: 2,
            borderColor: '#d1d5db'
          },
          ticks: { 
            color: '#374151', 
            font: { size: 12, weight: '600', family: 'Source Sans Pro' },
            padding: 8,
            maxRotation: 0
          },
          border: {
            display: true,
            width: 2,
            color: '#9ca3af'
          }
        },
        y: {
          type: 'logarithmic',
          title: {
            display: true,
            text: 'Electric Field E (N/C)',
            color: '#1f2937',
            font: { size: 14, weight: '700', family: 'Source Sans Pro' },
            padding: { bottom: 10 }
          },
          grid: { 
            color: 'rgba(0,0,0,0.06)', 
            lineWidth: 1.5,
            drawBorder: true,
            borderWidth: 2,
            borderColor: '#d1d5db'
          },
          ticks: {
            color: '#374151',
            font: { size: 12, weight: '600', family: 'Source Sans Pro' },
            padding: 8,
            callback: (value) => formatNumber(value)
          },
          border: {
            display: true,
            width: 2,
            color: '#9ca3af'
          }
        },
      },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          align: 'end',
          labels: {
            color: '#1f2937',
            font: { size: 13, weight: '700', family: 'Source Sans Pro' },
            padding: 15,
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 8,
            boxHeight: 8,
            generateLabels: (chart) => {
              const datasets = chart.data.datasets;
              return datasets.map((dataset, i) => ({
                text: dataset.label,
                fillStyle: i === 0 ? dataset.borderColor : dataset.pointBorderColor,
                strokeStyle: i === 0 ? dataset.borderColor : dataset.pointBorderColor,
                lineWidth: 2,
                hidden: !chart.isDatasetVisible(i),
                index: i,
                pointStyle: i === 0 ? 'line' : 'circle'
              }));
            }
          }
        },
        tooltip: {
          enabled: true,
          backgroundColor: 'rgba(31, 41, 55, 0.95)',
          titleColor: '#f3f4f6',
          bodyColor: '#e5e7eb',
          borderColor: '#6b7280',
          borderWidth: 1.5,
          padding: 12,
          boxPadding: 6,
          cornerRadius: 8,
          titleFont: { family: 'Source Sans Pro', size: 13, weight: '700' },
          bodyFont: { family: 'Source Sans Pro', size: 12, weight: '600' },
          displayColors: true,
          usePointStyle: true,
          callbacks: {
            label: (context) => {
              const label = context.dataset.label || '';
              const value = formatNumber(context.parsed.y);
              return `  ${label}: ${value} N/C`;
            },
            title: (context) => `Distance: ${formatNumber(context[0].parsed.x)} m`
          }
        },
      },
    },
  });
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

// Update sphere chart
function updateSphereChart(Q_nC, R_cm, r_cm, isConductor) {
  if (!sphereChart) return;
  
  const Q_C = nanoCoulombToCoulomb(Q_nC);
  const R_m = cmToM(R_cm);
  const r_m = cmToM(r_cm);
  
  const rMin = 1e-3;
  const rMax = Math.max(R_m * 4, r_m * 1.5);
  const points = 100;
  const rVals = Array.from({ length: points }, (_, i) => rMin * Math.pow(rMax / rMin, i / (points - 1)));

  const data = rVals.map((r) => {
    let E;
    if (r < R_m) {
      E = isConductor ? 1e-9 : E_sphere_insulator(Q_C, R_m, r);
    } else {
      E = E_sphere_outside(Q_C, r);
    }
    return { x: r, y: Math.max(E, 1e-9) };
  });

  const marker = [{
    x: r_m,
    y: r_m < R_m 
      ? (isConductor ? 1e-9 : E_sphere_insulator(Q_C, R_m, r_m))
      : E_sphere_outside(Q_C, r_m)
  }];

  sphereChart.data.datasets[0].data = data;
  sphereChart.data.datasets[1].data = marker;
  sphereChart.update('none');
}

// Update cylinder chart
function updateCylinderChart(lambda_nC, a_cm, r_cm, L_m, isConductor) {
  if (!cylinderChart) return;
  
  const lambda_Cm = nanoCoulombToCoulomb(lambda_nC);
  const a_m = cmToM(a_cm);
  const r_m = cmToM(r_cm);
  
  const rMin = 1e-3;
  const rMax = Math.max(a_m * 4, r_m * 1.5);
  const points = 100;
  const rVals = Array.from({ length: points }, (_, i) => rMin * Math.pow(rMax / rMin, i / (points - 1)));

  const data = rVals.map((r) => {
    let E;
    if (r < a_m) {
      E = isConductor ? 1e-9 : E_cylinder_insulator(lambda_Cm, a_m, r);
    } else {
      E = E_cylinder_outside(lambda_Cm, r);
    }
    return { x: r, y: Math.max(E, 1e-9) };
  });

  const marker = [{
    x: r_m,
    y: r_m < a_m 
      ? (isConductor ? 1e-9 : E_cylinder_insulator(lambda_Cm, a_m, r_m))
      : E_cylinder_outside(lambda_Cm, r_m)
  }];

  cylinderChart.data.datasets[0].data = data;
  cylinderChart.data.datasets[1].data = marker;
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
