import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

export function createScene(canvas, opts = {}) {
  const {
    enableControls = true,
    enablePan      = false,
    enableZoom     = true,
    autoRotate     = false,
    minDistance    = 1.5,
    maxDistance    = 12,
    cameraZ        = 5,
    onLoad         = null,
    onProgress     = null
  } = opts;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 1000);
  camera.position.set(0, 0, cameraZ);

  // Product-photography lighting rig
  const key = new THREE.DirectionalLight(0xFFF8F0, 2.8);
  key.position.set(3, 5, 5);

  const fill = new THREE.DirectionalLight(0xEEF4FF, 0.7);
  fill.position.set(-4, -1, 3);

  const rim = new THREE.DirectionalLight(0xFFFFFF, 1.8);
  rim.position.set(0, -4, -4);

  const top = new THREE.DirectionalLight(0xFFFAF5, 1.2);
  top.position.set(0, 8, 0);

  const ambient = new THREE.AmbientLight(0xFFFFFF, 0.5);

  scene.add(key, fill, rim, top, ambient);

  let controls = null;
  if (enableControls) {
    controls = new OrbitControls(camera, canvas);
    controls.enablePan    = enablePan;
    controls.enableZoom   = enableZoom;
    controls.enableDamping   = true;
    controls.dampingFactor   = 0.06;
    controls.minDistance     = minDistance;
    controls.maxDistance     = maxDistance;
    controls.autoRotate      = autoRotate;
    controls.autoRotateSpeed = 0.7;
    controls.target.set(0, 0, 0);
  }

  const loader = new GLTFLoader();
  let model = null;

  function load(url, cb) {
    loader.load(
      url,
      gltf => {
        model = gltf.scene;

        const box  = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const centre = box.getCenter(new THREE.Vector3());

        const maxDim = Math.max(size.x, size.y, size.z);
        model.scale.setScalar(2.2 / maxDim);
        model.position.copy(centre).negate().multiplyScalar(2.2 / maxDim);

        scene.add(model);

        if (cb) cb(model, gltf);
        if (onLoad) onLoad(model, gltf);
      },
      xhr => {
        if (onProgress) onProgress(xhr.loaded / xhr.total);
      }
    );
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function tick(time) {
    if (controls) controls.update();
    renderer.render(scene, camera);
  }

  function dispose() {
    renderer.dispose();
    if (controls) controls.dispose();
  }

  return { renderer, scene, camera, controls, load, resize, tick, dispose, getModel: () => model };
}
